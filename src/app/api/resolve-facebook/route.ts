import { NextResponse } from "next/server";
import { resolveLink } from "@/lib/resolver";
import { requireAdminSession } from "@/lib/adminSession";

export async function POST(request: Request) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { url } = await request.json();
    if (!url || typeof url !== "string") {
      return NextResponse.json({ success: false, message: "Missing URL parameter." }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return NextResponse.json({ success: false, message: "Invalid URL." }, { status: 400 });
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return NextResponse.json({ success: false, message: "Only HTTP(S) URLs are allowed." }, { status: 400 });
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "::1" ||
      hostname.endsWith(".local") ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(hostname)
    ) {
      return NextResponse.json({ success: false, message: "Disallowed host." }, { status: 400 });
    }

    const uniqueImages = await resolveLink(url);

    if (uniqueImages.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No public media found in this link. Please ensure it is a public post, album, or webpage."
      });
    }

    return NextResponse.json({
      success: true,
      images: uniqueImages
    });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Failed to resolve link.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}
