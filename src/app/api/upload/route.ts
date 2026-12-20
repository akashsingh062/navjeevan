import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { requireAdminAuth } from "@/lib/adminSession";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file provided." },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, message: "File exceeds the 10 MB upload limit." },
        { status: 400 },
      );
    }

    const categoryParam = ((formData.get("category") as string) || "general").trim();
    const cleanCategory = categoryParam.replace(/[^a-zA-Z0-9_-]/g, "_") || "general";

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const isCloudinaryConfigured =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_KEY !== "your_api_key" &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_API_SECRET !== "your_api_secret";

    if (!isCloudinaryConfigured) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            success: false,
            message: "File storage (Cloudinary) is not configured on this server.",
          },
          { status: 503 },
        );
      }

      const uploadDir = path.join(process.cwd(), "public", "uploads", cleanCategory);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const originalName = file.name || "upload";
      const ext = path.extname(originalName) || ".jpg";
      const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
      const uniqueName = `${baseName}-${Date.now()}${ext}`;
      const filePath = path.join(uploadDir, uniqueName);

      await fs.promises.writeFile(filePath, buffer);
      return NextResponse.json({
        success: true,
        url: `/uploads/${cleanCategory}/${uniqueName}`,
        isDemo: true,
        message: "Saved locally (development only).",
      });
    }

    const isImage =
      file.type?.startsWith("image/") ||
      /\.(jpg|jpeg|png|webp|gif)$/i.test(file.name || "");
    const resourceType = isImage ? "image" : "raw";

    const originalName = file.name || "upload";
    const ext = path.extname(originalName) || "";
    const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    const uniqueId = `${baseName}-${Date.now()}`;
    const publicId = resourceType === "raw" ? `${uniqueId}${ext}` : uniqueId;

    const uploadResult = await new Promise<{ secure_url?: string } | undefined>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              folder: `navjeevan_${cleanCategory}`,
              resource_type: resourceType,
              public_id: publicId,
              ...(isImage && {
                transformation: [
                  {
                    width: 1200,
                    height: 1200,
                    crop: "limit",
                    quality: "auto",
                    fetch_format: "auto",
                  },
                ],
              }),
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            },
          )
          .end(buffer);
      },
    );

    return NextResponse.json({
      success: true,
      url: uploadResult?.secure_url || "",
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error("Cloudinary/Local Upload API Error:", err);
    return NextResponse.json(
      { success: false, message: err.message || "Failed to process and upload file." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url");

    if (!url) {
      return NextResponse.json(
        { success: false, message: "Missing asset URL parameter." },
        { status: 400 },
      );
    }

    const success = await deleteCloudinaryAsset(url);
    if (success) {
      return NextResponse.json({
        success: true,
        message: "Asset deleted successfully from Cloudinary.",
      });
    }

    if (!url.includes("cloudinary.com")) {
      return NextResponse.json({
        success: true,
        message: "Local asset bypassed Cloudinary deletion.",
      });
    }

    return NextResponse.json(
      { success: false, message: "Failed to delete Cloudinary asset." },
      { status: 500 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to delete asset.",
      },
      { status: 500 },
    );
  }
}
