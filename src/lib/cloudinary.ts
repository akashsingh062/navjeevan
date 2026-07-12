import { v2 as cloudinary } from "cloudinary";
import path from "path";
import fs from "fs";

export async function saveExternalImage(imageUrl: string, category: string): Promise<string> {
  const cleanCategory = category.trim().replace(/[^a-zA-Z0-9_-]/g, "_") || "general";

  // Fetch the remote image into a buffer
  const response = await fetch(imageUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch external image: HTTP ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const isCloudinaryConfigured =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== "your_cloud_name" &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY !== "your_api_key" &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_API_SECRET !== "your_api_secret";

  if (!isCloudinaryConfigured) {
    console.warn("Cloudinary keys not set up. Saving file locally to public/uploads.");
    const uploadDir = path.join(process.cwd(), "public", "uploads", cleanCategory);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Guess extension from URL or fallback to .jpg
    let ext = ".jpg";
    try {
      const u = new URL(imageUrl);
      const pathname = u.pathname;
      const parsedExt = path.extname(pathname);
      if (parsedExt && /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(parsedExt)) {
        ext = parsedExt;
      }
    } catch {}

    const uniqueName = `link-${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, uniqueName);

    await fs.promises.writeFile(filePath, buffer);
    return `/uploads/${cleanCategory}/${uniqueName}`;
  }

  // Upload to Cloudinary
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  const uploadResult = await new Promise<{ secure_url?: string } | undefined>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: `navjeevan_${cleanCategory}`,
        resource_type: "image",
        transformation: [
          { width: 1200, height: 1200, crop: "limit", quality: "auto", fetch_format: "auto" }
        ]
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    ).end(buffer);
  });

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

    const match = url.match(/cloudinary\.com\/[^/]+\/([^/]+)\/upload\/(?:v\d+\/)?(.+)/);
    if (!match) {
      return false;
    }

    const resourceType = match[1];
    const publicIdWithExt = match[2];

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
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });

    console.log(`Cloudinary destroy call for ${publicId} (${resourceType}) result:`, result);
    return result.result === "ok";
  } catch (error) {
    console.error(`Error deleting Cloudinary asset ${url}:`, error);
    return false;
  }
}
