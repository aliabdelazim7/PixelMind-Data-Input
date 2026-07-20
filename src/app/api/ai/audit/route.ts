import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";
import { aiEngine } from "@/lib/aiEngine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientId } = body;

    if (!clientId) {
      return NextResponse.json({ error: "Client ID is required" }, { status: 400 });
    }

    const client = mockDb.getClient(clientId);
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const alerts = aiEngine.auditClient(client);
    return NextResponse.json({ alerts });
  } catch (error) {
    return NextResponse.json({ error: "Failed to audit client" }, { status: 500 });
  }
}
