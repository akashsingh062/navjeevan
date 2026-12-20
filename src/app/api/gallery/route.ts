import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getGallery, createGalleryItem, deleteGalleryItem } from "@/lib/dataManager";
import { requireAdminAuth } from "@/lib/adminSession";
import { z } from "zod";
import { resolveLink } from "@/lib/resolver";
import { GalleryModel } from "@/lib/models";
import { connectToDatabase } from "@/lib/db";

const gallerySchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters long"),
  category: z.string().min(1, "Category is required"),
  imageUrl: z.string().url("Please provide a valid image URL link"),
  sourceUrl: z.string().url().optional().or(z.literal("")),
});

function isUrlExpired(url: string): boolean {
  try {
    const u = new URL(url);
    const oe = u.searchParams.get("oe");
    if (!oe) return false;
    const expTimestamp = parseInt(oe, 16) * 1000;
    return Date.now() > expTimestamp - 3600 * 1000;
  } catch {
    return true;
  }
}

function getFacebookPhotoId(url: string): string | null {
  if (!url.includes("fbcdn.net")) return null;
  try {
    const u = new URL(url);
    const pathname = u.pathname;
    const filename = pathname.substring(pathname.lastIndexOf("/") + 1);
    const nameWithoutExt = filename.substring(0, filename.lastIndexOf("."));
    const parts = nameWithoutExt.split("_");
    if (parts.length >= 3) {
      const photoId = parts[1];
      if (/^\d+$/.test(photoId) && photoId.length > 10) {
        return photoId;
      }
    }
  } catch {}
  return null;
}

export async function GET() {
  try {
    const list = await getGallery();

    for (const item of list) {
      if (item.imageUrl && item.sourceUrl && isUrlExpired(item.imageUrl)) {
        try {
          console.log(`Dynamic resolution triggered for expired link in gallery: ${item.title}`);
          const newUrls = await resolveLink(item.sourceUrl);
          if (newUrls && newUrls.length > 0) {
            let targetIndex = 0;
            try {
              const srcUrl = new URL(item.sourceUrl);
              const indexParam = srcUrl.searchParams.get("idx") || srcUrl.searchParams.get("index");
              if (indexParam) targetIndex = parseInt(indexParam, 10) || 0;
            } catch {}

            const freshUrl = newUrls[targetIndex] || newUrls[0];
            if (freshUrl) {
              item.imageUrl = freshUrl;
              if (item.id && mongoose.Types.ObjectId.isValid(item.id)) {
                const conn = await connectToDatabase();
                if (conn) {
                  await GalleryModel.findByIdAndUpdate(item.id, { imageUrl: freshUrl });
                  console.log(`Successfully updated expired image URL for: ${item.title}`);
                }
              }
            }
          }
        } catch (err) {
          console.error(`Failed to dynamically re-resolve expired URL for ${item.title}:`, err);
        }
      }
    }

    return NextResponse.json({ success: true, gallery: list });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Failed to fetch gallery.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const validatedData = gallerySchema.parse(body);

    let finalSourceUrl = validatedData.sourceUrl || "";
    if (!finalSourceUrl && validatedData.imageUrl.includes("fbcdn.net")) {
      const photoId = getFacebookPhotoId(validatedData.imageUrl);
      if (photoId) {
        finalSourceUrl = `https://www.facebook.com/photo.php?fbid=${photoId}`;
      }
    }

    const newItem = await createGalleryItem({
      title: validatedData.title,
      category: validatedData.category,
      imageUrl: validatedData.imageUrl,
      sourceUrl: finalSourceUrl,
      uploadedAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, item: newItem }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0]?.message || "Invalid input data." },
        { status: 400 },
      );
    }
    const errMsg = error instanceof Error ? error.message : "Failed to create gallery item.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing item ID parameter." },
        { status: 400 },
      );
    }

    const success = await deleteGalleryItem(id);
    if (success) {
      return NextResponse.json({
        success: true,
        message: "Gallery photo deleted successfully.",
      });
    }
    return NextResponse.json(
      { success: false, message: "Gallery item not found or failed to delete." },
      { status: 404 },
    );
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Failed to delete gallery item.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}
