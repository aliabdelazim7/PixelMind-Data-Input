import { Product, mockDb } from "./mockDb";

export const googleSheets = {
  // Syncs a single product row to Google Sheets
  async syncProduct(clientId: string, product: Product): Promise<{ success: boolean; url?: string }> {
    const client = mockDb.getClient(clientId);
    const companyName = client ? client.companyName : "Unknown Client";

    // Standard columns mapping for the sheet
    const rowData = {
      timestamp: new Date().toISOString(),
      clientName: companyName,
      productName: product.name,
      barcode: product.barcode || "",
      unit: product.unit || "",
      price: product.price || "",
      stock: product.stock || "",
      cost: product.cost || "",
      category: product.category || "",
      startDate: product.startDate || "",
      endDate: product.endDate || "",
    };

    console.log(`Syncing product to Google Sheets for ${companyName}:`, rowData);

    // Save to server audit log
    const db = mockDb.getAuditLogs();
    
    // We append a log for this sync
    const logDetails = `Product '${product.name}' (Barcode: ${product.barcode}) automatically synced to Google Sheets.`;
    
    // Retrieve mockDb instance to push log
    const fullDb = require("./mockDb").readDB();
    fullDb.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Google Sheets Sync",
      details: logDetails,
      timestamp: new Date().toISOString()
    });
    
    // Push notification to Admin dashboard
    fullDb.notifications.unshift({
      id: `not-${Date.now()}`,
      type: "INFO_SUBMITTED",
      message: `Product '${product.name}' synced to Google Sheets for ${companyName}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    require("./mockDb").writeDB(fullDb);

    // If there's a webhook URL configured (e.g. from Google Apps Script), send real POST request
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (webhookUrl && webhookUrl.startsWith("http")) {
      try {
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rowData)
        });
        if (response.ok) {
          return { success: true, url: "https://docs.google.com/spreadsheets" };
        }
      } catch (error) {
        console.error("Failed to post to Google Sheets webhook:", error);
      }
    }

    // Default simulated success link
    return {
      success: true,
      url: "https://docs.google.com/spreadsheets/d/1_mock_sheet_id_for_onboarding/edit"
    };
  }
};
export default googleSheets;
