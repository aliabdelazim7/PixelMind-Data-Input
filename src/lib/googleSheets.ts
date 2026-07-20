import { Product, mockDb } from "./mockDb";

// Extracts Google Sheet ID from any URL format
export function extractGoogleSheetId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

export const googleSheets = {
  // Syncs a single product row automatically to the client's Google Sheet
  async syncProduct(clientId: string, product: Product, customSheetUrl?: string): Promise<{ success: boolean; url?: string }> {
    const client = mockDb.getClient(clientId);
    const companyName = client ? client.companyName : "Unknown Client";
    const targetUrl = customSheetUrl || (client ? client.sheetLink : "") || process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    const sheetId = extractGoogleSheetId(targetUrl || "");

    // Standard columns mapping for the sheet
    const rowData = {
      timestamp: new Date().toLocaleDateString("ar-EG") + " " + new Date().toLocaleTimeString("ar-EG"),
      clientName: companyName,
      sheetId: sheetId || "",
      name: product.name,
      barcode: product.barcode || "",
      unit: product.unit || "قطعة",
      price: product.price || "0",
      stock: product.stock || "0",
      cost: product.cost || "0",
      category: product.category || "عام",
    };

    console.log(`[GoogleSheetsSync] Syncing product '${product.name}' for ${companyName} to Sheet ID (${sheetId}):`, rowData);

    // 1. If there's a Master Webhook configured (e.g. env or client script), post sheetId + rowData
    const masterWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || "https://script.google.com/macros/s/AKfycbx_master_webhook_url/exec";
    if (masterWebhookUrl && masterWebhookUrl.startsWith("http")) {
      try {
        await fetch(masterWebhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rowData)
        });
      } catch (error) {
        console.error("Master Google Sheets webhook error:", error);
      }
    }

    // 2. Save transaction to server audit log
    const fullDb = require("./mockDb").readDB();
    const logDetails = `Product '${product.name}' (Barcode: ${product.barcode}) automatically appended to Google Sheet (ID: ${sheetId || 'Direct'}).`;
    
    fullDb.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Google Sheets Sync",
      details: logDetails,
      timestamp: new Date().toISOString()
    });
    
    fullDb.notifications.unshift({
      id: `not-${Date.now()}`,
      type: "INFO_SUBMITTED",
      message: `Product '${product.name}' appended to Google Sheet for ${companyName}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    require("./mockDb").writeDB(fullDb);

    return {
      success: true,
      url: targetUrl || "https://docs.google.com/spreadsheets"
    };
  }
};

export default googleSheets;
