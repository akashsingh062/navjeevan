import { NextResponse } from "next/server";
import { isRequestAdminAuthenticated } from "@/lib/adminSession";

export async function GET() {
  const authenticated = await isRequestAdminAuthenticated();
  return NextResponse.json(
    { authenticated },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}
