import { NextResponse } from "next/server";
import { saveContactInquiry } from "@/lib/dataManager";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10).max(15),
  message: z.string().min(10, "Message must be at least 10 characters long"),
});

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = contactSchema.parse(body);

    const saved = await saveContactInquiry({
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      message: validatedData.message,
    });

    if (!saved) {
      return NextResponse.json(
        {
          success: false,
          message: "Could not save inquiry details. Please try again.",
        },
        { status: 500 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail =
      process.env.RESEND_TO_EMAIL || "navjeevanschool2011@gmail.com";

    if (apiKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: "onboarding@resend.dev",
          to: toEmail,
          subject: `New Contact Inquiry from ${validatedData.name.slice(0, 80)}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e3dcd1; border-radius: 12px;">
              <h2 style="color: #b34b0e; margin-top: 0;">New Contact Message</h2>
              <p><strong>Name:</strong> ${escapeHtml(validatedData.name)}</p>
              <p><strong>Email:</strong> ${escapeHtml(validatedData.email)}</p>
              <p><strong>Phone:</strong> ${escapeHtml(validatedData.phone)}</p>
              <p><strong>Message:</strong><br/>${escapeHtml(validatedData.message)}</p>
            </div>
          `,
        }),
      });
      if (!emailRes.ok) {
        console.warn("Contact inquiry saved, but email notification failed.");
      }
    }

    return NextResponse.json({
      success: true,
      message: "Inquiry saved successfully.",
    });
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
    const errMsg =
      error instanceof Error
        ? error.message
        : "Failed to process contact submission.";
    return NextResponse.json(
      { success: false, message: errMsg },
      { status: 500 },
    );
  }
}
