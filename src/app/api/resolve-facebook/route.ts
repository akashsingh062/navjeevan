import { NextResponse } from "next/server";
import { resolveLink } from "@/lib/resolver";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ success: false, message: "Missing URL parameter." }, { status: 400 });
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
