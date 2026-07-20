import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function GET() {
  try {
    const clients = mockDb.getClients();
    return NextResponse.json(clients);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch clients" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, companyName, sheetLink } = body;

    if (!email || !companyName) {
      return NextResponse.json({ error: "Email and Company Name are required" }, { status: 400 });
    }

    const newClient = mockDb.createClient(name || companyName, email, companyName, sheetLink);
    return NextResponse.json(newClient);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
