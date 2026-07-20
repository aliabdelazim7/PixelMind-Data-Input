import { Product } from "./mockDb";

/**
 * Client for the Apps Script Web App in apps-script/backend.gs.
 *
 * Google Sheets is the source of truth for products. This module never
 * reports success it cannot prove: every result carries an explicit `ok`,
 * and callers must branch on it.
 */

const WEBHOOK_URL = process.env.GOOGLE_SHEETS_WEBHOOK_URL || "";
const TIMEOUT_MS = 20000;

export type SheetsErrorCode =
  | "NOT_CONFIGURED"
  | "NO_SHEET_LINK"
  | "BAD_URL"
  | "NO_ACCESS"
  | "READ_ONLY"
  | "MISSING_FIELDS"
  | "BAD_REQUEST"
  | "TIMEOUT"
  | "UNREACHABLE"
  | "SERVER_ERROR";

export type SheetsResult<T> =
  | ({ ok: true } & T)
  | { ok: false; code: SheetsErrorCode };

// Extracts Google Sheet ID from any URL format
export function extractGoogleSheetId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : null;
}

async function callAppsScript<T>(payload: Record<string, unknown>): Promise<SheetsResult<T>> {
  if (!WEBHOOK_URL) {
    // Misconfiguration, not a user error. Surfaced rather than swallowed so
    // this cannot masquerade as a working integration.
    console.error("[googleSheets] GOOGLE_SHEETS_WEBHOOK_URL is not set");
    return { ok: false, code: "NOT_CONFIGURED" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
      redirect: "follow",
    });

    if (!res.ok) {
      console.error(`[googleSheets] Apps Script returned HTTP ${res.status}`);
      return { ok: false, code: "UNREACHABLE" };
    }

    const data = await res.json();

    // Trust only an explicit ok:true. A malformed body is a failure, never an
    // empty success.
    if (!data || data.ok !== true) {
      const code = (data && data.code) || "SERVER_ERROR";
      console.error(`[googleSheets] Apps Script reported failure: ${code}`);
      return { ok: false, code };
    }

    return data as SheetsResult<T>;
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    console.error("[googleSheets] request failed:", error);
    return { ok: false, code: aborted ? "TIMEOUT" : "UNREACHABLE" };
  } finally {
    clearTimeout(timer);
  }
}

export const googleSheets = {
  /** Confirms the sheet exists and is writable by the script account. */
  async validate(sheetUrl: string): Promise<SheetsResult<{ name: string }>> {
    if (!sheetUrl) return { ok: false, code: "NO_SHEET_LINK" };
    return callAppsScript<{ name: string }>({ action: "validate", sheetUrl });
  },

  /** Appends one product row. Returns the stored row on success. */
  async addProduct(
    sheetUrl: string,
    product: Product,
    clientName?: string
  ): Promise<SheetsResult<{ product: Product; duplicate?: boolean }>> {
    if (!sheetUrl) return { ok: false, code: "NO_SHEET_LINK" };
    return callAppsScript<{ product: Product; duplicate?: boolean }>({
      action: "addProduct",
      sheetUrl,
      product,
      clientName,
    });
  },

  /** Reads every product row back from the sheet. */
  async listProducts(sheetUrl: string): Promise<SheetsResult<{ products: Product[] }>> {
    if (!sheetUrl) return { ok: false, code: "NO_SHEET_LINK" };
    return callAppsScript<{ products: Product[] }>({ action: "listProducts", sheetUrl });
  },
};

/** Maps an error code to a message safe to show a non-technical user. */
export function sheetsErrorMessage(code: SheetsErrorCode, language: "ar" | "en" = "ar"): string {
  const ar: Record<SheetsErrorCode, string> = {
    NOT_CONFIGURED: "الربط مع جوجل شيتس غير مهيأ. تواصل مع الدعم.",
    NO_SHEET_LINK: "لا يوجد رابط شيت لهذا العميل. أضف الرابط أولاً.",
    BAD_URL: "رابط الشيت غير صحيح. تأكد من الرابط وحاول مرة أخرى.",
    NO_ACCESS: "تعذر فتح الشيت. تأكد من مشاركته كـ «أي شخص لديه الرابط ← محرر».",
    READ_ONLY: "الشيت للقراءة فقط. غيّر صلاحية المشاركة إلى «محرر» وحاول مرة أخرى.",
    MISSING_FIELDS: "من فضلك أكمل الحقول المطلوبة.",
    BAD_REQUEST: "حدث خطأ أثناء الحفظ، حاول مرة أخرى.",
    TIMEOUT: "استغرق الحفظ وقتاً طويلاً. تحقق من اتصالك وحاول مرة أخرى.",
    UNREACHABLE: "تعذر الوصول إلى جوجل شيتس. حاول مرة أخرى.",
    SERVER_ERROR: "حدث خطأ أثناء الحفظ، حاول مرة أخرى.",
  };

  const en: Record<SheetsErrorCode, string> = {
    NOT_CONFIGURED: "Google Sheets is not configured. Please contact support.",
    NO_SHEET_LINK: "No sheet link for this client. Add the link first.",
    BAD_URL: "That sheet link isn't valid. Please check it and try again.",
    NO_ACCESS: "We can't open that sheet. Make sure it's shared as \"Anyone with the link → Editor\".",
    READ_ONLY: "That sheet is view-only. Change sharing to \"Editor\" and try again.",
    MISSING_FIELDS: "Please fill in the required fields.",
    BAD_REQUEST: "Couldn't save. Please try again.",
    TIMEOUT: "Saving took too long. Check your connection and try again.",
    UNREACHABLE: "Couldn't reach Google Sheets. Please try again.",
    SERVER_ERROR: "Couldn't save. Please try again.",
  };

  return (language === "en" ? en : ar)[code] || (language === "en" ? en.SERVER_ERROR : ar.SERVER_ERROR);
}

export default googleSheets;
