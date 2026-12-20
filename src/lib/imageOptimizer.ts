/**
 * Utility to optimize Cloudinary image URLs with f_auto, q_auto, and dimensions.
 * Leaves non-Cloudinary URLs, local assets, videos, and raw documents unchanged.
 */
const CLOUDINARY_TRANSFORM_TOKEN =
  /^(?:[a-z]{1,3}_[^,/]+)(?:,[a-z]{1,3}_[^,/]+)*$/;

export function getOptimizedImageUrl(
  url: string | undefined | null,
  width?: number,
  height?: number,
): string {
  if (!url) return "";

  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return url;
  }

  if (!url.includes("cloudinary.com")) {
    return url;
  }

  const lowerUrl = url.toLowerCase();
  if (
    lowerUrl.includes(".mp4") ||
    lowerUrl.includes(".webm") ||
    lowerUrl.includes(".ogg") ||
    lowerUrl.includes(".pdf") ||
    lowerUrl.includes("/video/upload/") ||
    lowerUrl.includes("/raw/upload/")
  ) {
    return url;
  }

  try {
    const uploadIndex = url.indexOf("/upload/");
    if (uploadIndex === -1) return url;

    const prefix = url.substring(0, uploadIndex + 8);
    const suffix = url.substring(uploadIndex + 8);

    const transforms: string[] = ["f_auto", "q_auto"];
    if (width) transforms.push(`w_${width}`);
    if (height) transforms.push(`h_${height}`);
    if (width && height) {
      transforms.push("c_fill");
    } else if (width || height) {
      transforms.push("c_limit");
    }
    const transformString = transforms.join(",");

    const parts = suffix.split("/");
    const firstPart = parts[0] || "";

    // Only replace an actual Cloudinary transform segment (e.g. "w_400,q_auto"),
    // never a folder name containing underscores (e.g. "navjeevan_gallery").
    const isRealTransform = CLOUDINARY_TRANSFORM_TOKEN.test(firstPart);
    if (isRealTransform) {
      parts[0] = transformString;
      return prefix + parts.join("/");
    }

    return `${prefix}${transformString}/${suffix}`;
  } catch (error) {
    console.error("Error optimizing Cloudinary URL:", error);
    return url;
  }
}
