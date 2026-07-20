import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";
import { googleSheets } from "@/lib/googleSheets";

/**
 * Products live in the client's Google Sheet, which is the source of truth.
 *
 * These handlers never report success unless the sheet write actually
 * succeeded — a failed sync returns an error status so the UI can tell the
 * user, rather than showing a product that was never stored.
 */

/** Maps a sheet error to an HTTP status the UI can act on. */
function statusFor(code: string): number {
  switch (code) {
    case "MISSING_FIELDS":
    case "BAD_REQUEST":
      return 400;
    case "BAD_URL":
    case "NO_SHEET_LINK":
      return 422;
    case "NO_ACCESS":
    case "READ_ONLY":
      return 403;
    case "TIMEOUT":
      return 504;
    default:
      return 502; // upstream (Apps Script / Sheets) problem
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const client = mockDb.getClient(id);
    if (!client) {
      return NextResponse.json({ error: "Client not found", code: "CLIENT_NOT_FOUND" }, { status: 404 });
    }

    const result = await googleSheets.listProducts(client.sheetLink || "");
    if (!result.ok) {
      return NextResponse.json({ error: "Failed to load products", code: result.code }, { status: statusFor(result.code) });
    }

    return NextResponse.json({ products: result.products });
  } catch (error) {
    console.error("GET Products Error:", error);
    return NextResponse.json({ error: "Failed to load products", code: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, barcode, unit, price, stock, cost, category, startDate, endDate } = body;

    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: "Product Name is required", code: "MISSING_FIELDS" }, { status: 400 });
    }

    const client = mockDb.getClient(id);
    if (!client) {
      return NextResponse.json({ error: "Client not found", code: "CLIENT_NOT_FOUND" }, { status: 404 });
    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      name: String(name).trim(),
      description: body.description || "",
      price: price || "0",
      category: category || "General",
      images: [],
      barcode: barcode || "",
      unit: unit || "",
      stock: stock || "0",
      cost: cost || "0",
      startDate: startDate || "",
      endDate: endDate || "",
    };

    // The sheet write is the operation. If it fails, nothing was saved, so the
    // request failed — do not return 200 with a product that does not exist.
    const result = await googleSheets.addProduct(
      client.sheetLink || "",
      newProduct,
      client.companyName
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: "Failed to save product", code: result.code },
        { status: statusFor(result.code) }
      );
    }

    return NextResponse.json({ product: result.product });
  } catch (error) {
    console.error("POST Product Error:", error);
    return NextResponse.json({ error: "Failed to add product", code: "SERVER_ERROR" }, { status: 500 });
  }
}
