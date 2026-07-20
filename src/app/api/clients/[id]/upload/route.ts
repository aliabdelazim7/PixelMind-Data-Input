import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, fileSize, fileType, folder } = body;
    
    if (!name || !fileSize || !fileType || !folder) {
      return NextResponse.json({ error: "Missing file details" }, { status: 400 });
    }

    const fileUrl = `/uploads/${id}/${folder.toLowerCase()}/${name}`; // Simulated storage path
    const newAsset = mockDb.addAsset(id, {
      name,
      fileUrl,
      fileSize,
      fileType,
      folder
    });

    return NextResponse.json(newAsset);
  } catch (error) {
    return NextResponse.json({ error: "Failed to upload file" }, { status: 500 });
  }
}
