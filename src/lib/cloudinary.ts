import { v2 as cloudinary } from "cloudinary";
import path from "path";
import fs from "fs";

const MAX_EXTERNAL_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0" ||
      host.endsWith(".local") ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^169\.254\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function saveExternalImage(
  imageUrl: string,
  category: string,
): Promise<string> {
  if (!isSafeExternalUrl(imageUrl)) {
    throw new Error("Disallowed external image URL.");
  }

  const cleanCategory =
    category.trim().replace(/[^a-zA-Z0-9_-]/g, "_") || "general";

  const response = await fetch(imageUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch external image: HTTP ${response.status}`);
  }

  const contentLength = Number(response.headers.get("content-length") || "0");
  if (contentLength > MAX_EXTERNAL_IMAGE_BYTES) {
    throw new Error("External image exceeds the 10 MB size limit.");
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength > MAX_EXTERNAL_IMAGE_BYTES) {
    throw new Error("External image exceeds the 10 MB size limit.");
  }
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
      throw new Error("Cloudinary storage is not configured on this server.");
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", cleanCategory);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    let ext = ".jpg";
    try {
      const u = new URL(imageUrl);
      const parsedExt = path.extname(u.pathname);
      if (parsedExt && /\.(jpg|jpeg|png|webp|gif)$/i.test(parsedExt)) {
        ext = parsedExt;
      }
    } catch {}

    const uniqueName = `link-${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, uniqueName);
    await fs.promises.writeFile(filePath, buffer);
    return `/uploads/${cleanCategory}/${uniqueName}`;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const uploadResult = await new Promise<{ secure_url?: string } | undefined>(
    (resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: `navjeevan_${cleanCategory}`,
            resource_type: "image",
            transformation: [
              {
                width: 1200,
                height: 1200,
                crop: "limit",
                quality: "auto",
                fetch_format: "auto",
              },
            ],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(buffer);
    },
  );

  if (!uploadResult?.secure_url) {
    throw new Error("Cloudinary upload failed to return secure URL");
  }

  return uploadResult.secure_url;
}

export async function deleteCloudinaryAsset(url: string): Promise<boolean> {
  if (!url || !url.includes("cloudinary.com")) {
    return false;
  }

  try {
    // Handles both plain URLs and transformed URLs (e.g. /upload/f_auto,q_auto/v123/folder/id.jpg)
    const match = url.match(
      /cloudinary\.com\/[^/]+\/([^/]+)\/upload\/(?:[^/]*,[^/]*\/)*(?:v\d+\/)?(.+)/,
    );
    if (!match) return false;

    const resourceType = match[1];
    const publicIdWithExt = match[2].split("?")[0];

    let publicId = publicIdWithExt;
    if (resourceType === "image") {
      const ext = path.extname(publicIdWithExt);
      if (ext) {
        publicId = publicIdWithExt.substring(0, publicIdWithExt.length - ext.length);
      }
    }

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return result.result === "ok";
  } catch (error) {
    console.error(`Error deleting Cloudinary asset ${url}:`, error);
    return false;
  }
}
