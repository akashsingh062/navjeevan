import { NextResponse } from "next/server";
import { resolveLink } from "@/lib/resolver";
import { requireAdminAuth } from "@/lib/adminSession";

function isAllowedExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
    const host = parsed.hostname.toLowerCase();
    // Block localhost and private/link-local IP ranges to prevent SSRF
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

export async function POST(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { success: false, message: "Missing URL parameter." },
        { status: 400 },
      );
    }

    if (!isAllowedExternalUrl(url)) {
      return NextResponse.json(
        { success: false, message: "Invalid or disallowed URL." },
        { status: 400 },
      );
    }

    const uniqueImages = await resolveLink(url);

    if (uniqueImages.length === 0) {
      return NextResponse.json({
        success: false,
        message:
          "No public media found in this link. Please ensure it is a public post, album, or webpage.",
      });
    }

    return NextResponse.json({
      success: true,
      images: uniqueImages,
    });
  } catch (error: unknown) {
    const errMsg =
      error instanceof Error ? error.message : "Failed to resolve link.";
    return NextResponse.json(
      { success: false, message: errMsg },
      { status: 500 },
    );
  }
}
