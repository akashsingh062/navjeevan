import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionValue,
  getAdminSessionCookieOptions,
  safeCompare,
} from "@/lib/adminSession";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const envUsername = process.env.ADMIN_USERNAME;
    const envPassword = process.env.ADMIN_PASSWORD;
    const sessionSecret = process.env.ADMIN_SESSION_SECRET;

    if (!envUsername || !envPassword || !sessionSecret || sessionSecret.trim().length < 16) {
      console.error(
        "Admin authentication misconfigured: ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET (min 16 chars) are required.",
      );
      return NextResponse.json(
        { success: false, message: "Server authentication is not configured." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    const usernameMatch = safeCompare(validatedData.username, envUsername);
    const passwordMatch = safeCompare(validatedData.password, envPassword);

    if (!usernameMatch || !passwordMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password" },
        { status: 401 },
      );
    }

    const sessionToken = createAdminSessionValue(envUsername);
    const response = NextResponse.json({ success: true });
    response.cookies.set(
      ADMIN_SESSION_COOKIE,
      sessionToken,
      getAdminSessionCookieOptions(),
    );
    return response;
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0]?.message || "Invalid input data." },
        { status: 400 },
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to process login.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
