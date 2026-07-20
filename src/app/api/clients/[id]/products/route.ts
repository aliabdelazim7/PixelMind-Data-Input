import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";
import { googleSheets } from "@/lib/googleSheets";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, barcode, unit, price, stock, cost, category, startDate, endDate } = body;

    if (!name) {
      return NextResponse.json({ error: "Product Name is required" }, { status: 400 });
    }

    const client = mockDb.getClient(id);
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Create product item
    const newProduct = {
      id: `prod-${Date.now()}`,
      name,
      description: `Barcode: ${barcode || "N/A"}`,
      price: price || "0",
      category: category || "General",
      images: [],
      barcode: barcode || "",
      unit: unit || "",
      stock: stock || "0",
      cost: cost || "0",
      startDate: startDate || "",
      endDate: endDate || ""
    };

    // Update client products list
    const updatedList = [...(client.products || []), newProduct];
    mockDb.updateClient(id, { products: updatedList });

    // Sync to Google Sheets
    const syncResult = await googleSheets.syncProduct(id, newProduct);

    return NextResponse.json({
      product: newProduct,
      sync: syncResult
    });
  } catch (error) {
    console.error("POST Product Error:", error);
    return NextResponse.json({ error: "Failed to add product" }, { status: 500 });
  }
}
