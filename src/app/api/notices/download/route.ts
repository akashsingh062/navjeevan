import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import path from "path";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function isSafeRelativePath(urlParam: string): boolean {
  return urlParam.startsWith("/") && !urlParam.startsWith("//");
}

function isAllowedCloudinaryUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase() === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const urlParam = searchParams.get("url");

    if (!urlParam) {
      return NextResponse.json(
        { success: false, message: "Missing URL parameter." },
        { status: 400 },
      );
    }

    // Only allow safe local relative paths
    if (isSafeRelativePath(urlParam)) {
      return NextResponse.redirect(new URL(urlParam, request.url));
    }

    // Block open redirects to arbitrary external hosts
    if (!isAllowedCloudinaryUrl(urlParam)) {
      return NextResponse.json(
        { success: false, message: "Disallowed attachment URL." },
        { status: 400 },
      );
    }

    const match = urlParam.match(
      /res\.cloudinary\.com\/[^/]+\/([^/]+)\/upload\/(?:v\d+\/)?(.+)/,
    );
    if (!match) {
      return NextResponse.redirect(urlParam);
    }

    const resourceType = match[1];
    const publicId = match[2].split("?")[0];
    const ext = path.extname(publicId) || "";
    const format = ext.replace(".", "");

    const downloadUrl = cloudinary.utils.private_download_url(publicId, format, {
      resource_type: resourceType,
      type: "upload",
      expires_at: Math.floor(Date.now() / 1000) + 600,
    });

    const cloudinaryResponse = await fetch(downloadUrl);
    if (!cloudinaryResponse.ok) {
      return NextResponse.redirect(urlParam);
    }

    const buffer = await cloudinaryResponse.arrayBuffer();
    const contentType =
      cloudinaryResponse.headers.get("content-type") || "application/pdf";
    const filename = path.basename(publicId);

    return new NextResponse(Buffer.from(buffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("PDF download proxy error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process and serve download link." },
      { status: 500 },
    );
  }
}
