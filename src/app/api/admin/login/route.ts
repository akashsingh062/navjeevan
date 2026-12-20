import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminSessionToken,
  safeEqual,
  setAdminSessionCookie,
} from "@/lib/adminSession";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    const envUsername = process.env.ADMIN_USERNAME;
    const envPassword = process.env.ADMIN_PASSWORD;

    if (!envUsername || !envPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin login is not configured on the server.",
        },
        { status: 503 },
      );
    }

    const userMatch = safeEqual(validatedData.username, envUsername);
    const passMatch = safeEqual(validatedData.password, envPassword);

    if (!userMatch || !passMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password" },
        { status: 401 },
      );
    }

    const token = createAdminSessionToken(envUsername);
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Session signing secret is not configured on the server.",
        },
        { status: 503 },
      );
    }

    const response = NextResponse.json({ success: true });
    setAdminSessionCookie(response, token);
    return response;
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message || "Invalid input data.",
        },
        { status: 400 },
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to process login.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
