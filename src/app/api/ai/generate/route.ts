import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";
import { aiEngine } from "@/lib/aiEngine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientId, type } = body;

    if (!clientId || !type) {
      return NextResponse.json({ error: "Client ID and Type are required" }, { status: 400 });
    }

    const client = mockDb.getClient(clientId);
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const result = aiEngine.generateAsset(client, type);
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json({ error: "Failed to generate AI assets" }, { status: 500 });
  }
}
