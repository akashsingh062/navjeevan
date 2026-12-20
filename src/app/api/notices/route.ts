import { NextResponse } from "next/server";
import { getNotices, createNotice, deleteNotice, updateNotice } from "@/lib/dataManager";
import { requireAdminAuth } from "@/lib/adminSession";
import { z } from "zod";

const noticeSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters long"),
  description: z.string().min(10, "Description must be at least 10 characters long"),
  category: z.string().min(1, "Category is required"),
  isImportant: z.boolean().optional(),
  importanceColor: z.enum(["red", "amber", "green", "blue", "purple"]).optional(),
  attachmentUrl: z.string().optional().or(z.literal("")),
});

export async function GET() {
  try {
    const list = await getNotices();
    return NextResponse.json({ success: true, notices: list });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Failed to fetch notices.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const validatedData = noticeSchema.parse(body);

    const newNotice = await createNotice({
      title: validatedData.title,
      description: validatedData.description,
      category: validatedData.category,
      isImportant: !!validatedData.isImportant,
      importanceColor: validatedData.importanceColor || "blue",
      attachmentUrl: validatedData.attachmentUrl || "",
      date: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, notice: newNotice }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0]?.message || "Invalid input data." },
        { status: 400 },
      );
    }
    const errMsg = error instanceof Error ? error.message : "Failed to create notice.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing notice ID parameter." },
        { status: 400 },
      );
    }

    const success = await deleteNotice(id);
    if (success) {
      return NextResponse.json({ success: true, message: "Notice deleted successfully." });
    }
    return NextResponse.json(
      { success: false, message: "Notice item not found or failed to delete." },
      { status: 404 },
    );
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Failed to delete notice.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdminAuth();
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing notice ID parameter." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedData = noticeSchema.parse(body);

    const existingNotices = await getNotices();
    const existing = existingNotices.find((n) => (n.id || n._id) === id);

    const updatedNotice = await updateNotice(id, {
      title: validatedData.title,
      description: validatedData.description,
      category: validatedData.category,
      isImportant: !!validatedData.isImportant,
      importanceColor: validatedData.importanceColor || "blue",
      attachmentUrl: validatedData.attachmentUrl || "",
      date: existing?.date || new Date().toISOString(),
    });

    if (updatedNotice) {
      return NextResponse.json({ success: true, notice: updatedNotice });
    }
    return NextResponse.json(
      { success: false, message: "Notice item not found or failed to update." },
      { status: 404 },
    );
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0]?.message || "Invalid input data." },
        { status: 400 },
      );
    }
    const errMsg = error instanceof Error ? error.message : "Failed to update notice.";
    return NextResponse.json({ success: false, message: errMsg }, { status: 500 });
  }
}
