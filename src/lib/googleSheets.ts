import { Product, mockDb } from "./mockDb";

export const googleSheets = {
  // Syncs a single product row to Google Sheets
  async syncProduct(clientId: string, product: Product, customSheetUrl?: string): Promise<{ success: boolean; url?: string }> {
    const client = mockDb.getClient(clientId);
    const companyName = client ? client.companyName : "Unknown Client";
    const targetUrl = customSheetUrl || (client ? client.sheetLink : "") || process.env.GOOGLE_SHEETS_WEBHOOK_URL;

    // Standard columns mapping for the sheet
    const rowData = {
      timestamp: new Date().toLocaleDateString("ar-EG") + " " + new Date().toLocaleTimeString("ar-EG"),
      clientName: companyName,
      name: product.name,
      barcode: product.barcode || "",
      unit: product.unit || "قطعة",
      price: product.price || "0",
      stock: product.stock || "0",
      cost: product.cost || "0",
      category: product.category || "عام",
    };

    console.log(`Syncing product to Google Sheets for ${companyName}:`, rowData);

    // If targetUrl is a Google Apps Script Webhook URL (script.google.com) or custom webhook
    if (targetUrl && (targetUrl.includes("script.google.com") || targetUrl.startsWith("http"))) {
      try {
        await fetch(targetUrl, {
          method: "POST",
          mode: "no-cors", // Google Apps Script requires no-cors for cross-origin browser POSTs
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rowData)
        });
      } catch (error) {
        console.error("Failed to post to Google Sheets webhook:", error);
      }
    }

    // Save transaction to server audit log
    const fullDb = require("./mockDb").readDB();
    const logDetails = `Product '${product.name}' (Barcode: ${product.barcode}) synced to Google Sheet.`;
    
    fullDb.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Google Sheets Sync",
      details: logDetails,
      timestamp: new Date().toISOString()
    });
    
    fullDb.notifications.unshift({
      id: `not-${Date.now()}`,
      type: "INFO_SUBMITTED",
      message: `Product '${product.name}' synced to Google Sheets for ${companyName}`,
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
