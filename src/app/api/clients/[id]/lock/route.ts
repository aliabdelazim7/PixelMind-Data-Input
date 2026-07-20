import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { sectionName } = body;
    
    if (!sectionName) {
      return NextResponse.json({ error: "Section Name is required" }, { status: 400 });
    }

    const updatedClient = mockDb.toggleLockSection(id, sectionName);
    return NextResponse.json(updatedClient);
  } catch (error) {
    return NextResponse.json({ error: "Failed to toggle lock" }, { status: 500 });
  }
}
