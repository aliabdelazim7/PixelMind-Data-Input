import { ClientData } from "./mockDb";

export interface AuditAlert {
  type: "error" | "warning" | "info";
  field: string;
  message: string;
}

export const aiEngine = {
  // Audits the client onboarding data for inconsistencies, missing data, and quality checks
  auditClient(client: ClientData): AuditAlert[] {
    const alerts: AuditAlert[] = [];

    // 1. Missing Company Info
    if (!client.companyInfo) {
      alerts.push({ type: "error", field: "Company Info", message: "Company information is completely missing." });
      return alerts;
    }

    const info = client.companyInfo;
    if (!info.companyName) alerts.push({ type: "error", field: "Company Name", message: "Company Name is required." });
    if (!info.industry) alerts.push({ type: "error", field: "Industry", message: "Industry field is blank." });
    if (!info.description || info.description.length < 20) {
      alerts.push({ type: "warning", field: "Description", message: "Business description is too short or generic." });
    }

    // 2. Broken or Unrealistic URLs
    if (info.website && (info.website.includes("example.com") || !info.website.startsWith("http"))) {
      alerts.push({ type: "warning", field: "Website", message: "Website URL seems to be a placeholder or has a broken link structure." });
    }

    // 3. Brand Identity Audits
    if (client.brandIdentity) {
      const brand = client.brandIdentity;
      if (!brand.logoUrl) {
        alerts.push({ type: "error", field: "Logo", message: "No logo has been uploaded yet." });
      }
      
      // Simulate low-quality logo warning (e.g. if the logo file size is very small, or random check)
      const logoAsset = client.creativeAssets.find(a => a.folder === "Logo");
      if (logoAsset && logoAsset.fileSize < 15000 && logoAsset.name.endsWith(".png")) {
        alerts.push({ type: "warning", field: "Logo Quality", message: "Logo file size is small (under 15KB). It may be blurry on high-resolution screens." });
      }

      if (!brand.primaryColor || brand.primaryColor === "#000000" && brand.secondaryColor === "#ffffff") {
        alerts.push({ type: "info", field: "Brand Colors", message: "Default black & white colors are selected. Consider adding your custom brand hex codes." });
      }

      if (!brand.usp || brand.usp.length < 10) {
        alerts.push({ type: "warning", field: "USP", message: "Unique Selling Proposition is blank. Tell us what makes you different." });
      }
    } else {
      alerts.push({ type: "warning", field: "Brand Identity", message: "Brand identity details are uncompleted." });
    }

    // 4. Products / Services check
    if (client.products.length === 0) {
      alerts.push({ type: "warning", field: "Products", message: "No products or services listed. Please add at least one offering." });
    }

    // 5. Social accounts URL check
    client.socialAccounts.forEach(soc => {
      if (soc.url && !soc.url.includes(soc.platform.toLowerCase().replace(" / x", ""))) {
        alerts.push({
          type: "warning",
          field: `${soc.platform} Account`,
          message: `URL doesn't match standard ${soc.platform} link structure.`
        });
      }
    });

    // 6. Advertising accounts checks
    const pendingAd = client.adAccounts.filter(a => a.status === "PENDING");
    if (pendingAd.length > 0) {
      alerts.push({
        type: "info",
        field: "Ad Connections",
        message: `${pendingAd.length} advertising account connections are pending client confirmation.`
      });
    }

    const needAccess = client.adAccounts.filter(a => a.status === "NEED_ACCESS");
    if (needAccess.length > 0) {
      alerts.push({
        type: "error",
        field: "Ad Connections",
        message: `${needAccess.length} accounts require admin-level access credentials (e.g. GA4, Google Ads).`
      });
    }

    // 7. Team Members
    if (client.teamMembers.length === 0) {
      alerts.push({ type: "info", field: "Team Members", message: "No company contact persons have been listed." });
    }

    // 8. Marketing Goals
    if (!client.marketingGoal) {
      alerts.push({ type: "warning", field: "Marketing Goals", message: "Marketing goals, budgets, and target countries are not set." });
    }

    // 9. Competitors
    if (client.competitors.length === 0) {
      alerts.push({ type: "info", field: "Competitors", message: "No competitors added yet. Providing competitors helps us run search audits." });
    }

    return alerts;
  },

  // Generates rich strategy text based on the client profile
  generateAsset(client: ClientData, type: "profile" | "persona" | "strategy" | "pillars" | "competitors"): string {
    const compName = client.companyName || "Your Company";
    const desc = client.companyInfo?.description || "a high-growth business";
    const industry = client.companyInfo?.industry || "Retail / Services";
    const usp = client.brandIdentity?.usp || "our quality, speed, and customer-focused approach";
    const budget = client.marketingGoal?.monthlyBudget || "$5,000";
    const countries = client.marketingGoal?.targetCountries.join(", ") || "our local markets";
    const targetAudience = client.brandIdentity?.targetAudience || "General demographic interested in value and service";

    switch (type) {
      case "profile":
        return `## 📋 Company Brief: ${compName}

### 🏢 Overview
**${compName}** operates in the **${industry}** industry. The company describes its core business as:
> "${desc}"

### 💡 Unique Value Proposition (USP)
Our primary advantage is **${usp}**. This allows ${compName} to stand out from local and international competitors by delivering unique benefits.

### 📍 Market Scope
* **Headquarters**: ${client.companyInfo?.city || "Local City"}, ${client.companyInfo?.country || "Local Country"}
* **Target Geographies**: ${countries}
* **Industry Vertical**: ${industry}
* **Company Status**: Onboarding complete, ready for campaigns.

---
### 🛠️ Suggested Actions for the Agency Account Manager:
1. Schedule a kickoff call focusing on the unique differentiation of **${usp}**.
2. Establish UTM tracking systems targeting search channels in **${client.companyInfo?.country || "Local Country"}**.
3. Align brand styles to match primary color: \`${client.brandIdentity?.primaryColor || "#000"}\` and secondary color: \`${client.brandIdentity?.secondaryColor || "#fff"}\`.`;

      case "persona":
        return `## 👤 Target Buyer Personas for ${compName}

Based on the target audience (**${targetAudience}**) and business industry, we have synthesized two core buyer personas:

### 1. "The Efficiency Seeker" (Primary B2B/B2C Customer)
* **Demographics**: 28-45 years old, professional, lives in metropolitan areas of **${client.marketingGoal?.targetCountries[0] || "GCC"}**.
* **Core Needs**: High convenience, prompt communication, transparent pricing, and reliability.
* **Pain Points**: Frustrated by slow feedback, outdated systems, and unfulfilled service promises in **${industry}**.
* **Value Alignment**: Attracted by **${compName}**'s USP: *"${usp}"*.
* **Preferred Channels**: LinkedIn (professional), Email newsletters, Google Search.

### 2. "The Smart Retailer/Consumer" (Secondary Customer)
* **Demographics**: 24-38 years old, tech-savvy, values modern aesthetic design and sustainability.
* **Core Needs**: Clean visual interface, mobile-first purchase pathways, premium packaging, or digital dashboard tracking.
* **Pain Points**: Too much friction in set-ups, complex jargon, lack of modern customer tools.
* **Value Alignment**: Matches the modern branding colors (\`${client.brandIdentity?.primaryColor || "#000"}\`) and digital services.
* **Preferred Channels**: Instagram, TikTok, WhatsApp.

---
### 💡 Marketing Focus:
* Focus ad messaging on **speed, ease of checkout**, and **modern setup**.`;

      case "strategy":
        return `## 📈 Digital Advertising & Marketing Strategy

### 🎯 Strategic Objectives
* Establish brand equity in **${countries}**.
* Drive conversions for core offerings.
* Maintain monthly budget efficiency at **${budget}**.

### 💼 Campaign Plan by Channel

#### 1. Meta Ads (Instagram & Facebook) - 50% Allocation (\`${budget}\` equivalent)
* **Objective**: Lead Generation & Conversion.
* **Creative Angle**: Visual demonstrations showing how ${compName} works in under 30 seconds. Highlight USP: *"${usp}"*.
* **Audience Targeting**: Interest groups in **${industry}** combined with lookalikes of existing leads.
* **Ad Formats**: Reels, Carousel showing product prices, single image with glassmorphic accents.

#### 2. Google Ads (Search & Performance Max) - 30% Allocation
* **Objective**: Capture High-Intent Demand.
* **Keywords**: High-volume searches related to "${industry} in Riyadh/Dubai" and competitor keywords.
* **Ad Copy Hook**: "Modern ${industry} | ${usp} | Try us today"

#### 3. Social Media Organic Content - 20% Allocation
* **Objective**: Trust Building & Authority.
* **LinkedIn**: B2B networking, founder's journey snippets from **${client.teamMembers[0]?.name || "management"}**, product launch notes.
* **Instagram**: Modern aesthetic grids using colors \`${client.brandIdentity?.primaryColor || "#000"}\` and \`${client.brandIdentity?.secondaryColor || "#fff"}\`.

---
### 📊 Key Performance Indicators (KPIs)
* **Target Lead Cost (CPL)**: 15% lower than GCC industry averages.
* **Target RoAS (Return on Ad Spend)**: 3.2x overall.`;

      case "pillars":
        return `## ✍️ Content Pillars & Social Media Themes

To build a consistent brand voice for **${compName}** that fits its personality (*"${client.brandIdentity?.brandPersonality || "Professional"}"*), we suggest these four core content pillars:

| Pillar | Focus | Target Platforms | Example Topic |
| :--- | :--- | :--- | :--- |
| **1. The Solution** | Showcasing products/services, pricing models, and how the tech operates. | Instagram, LinkedIn | "How we solve the logistics bottleneck for Middle East retailers." |
| **2. Social Proof** | Customer testimonials, success metrics, and comparison against alternatives. | Meta Ads, YouTube | "Why retail businesses switched from spreadsheets to our platform." |
| **3. Thought Leadership** | Industry insights, GCC market trends, and founder opinions. | LinkedIn, X/Twitter | "The future of last-mile delivery and localized checkout algorithms." |
| **4. Behind the Scenes** | Highlighting team members (like **${client.teamMembers[0]?.name || "CEO"}**), brand values, and culture. | TikTok, Instagram Stories | "A day in the life of our development team at ${compName}." |

### 🎨 Typography & Visual Directives:
* **Primary Fonts**: Use \`${client.brandIdentity?.fonts || "Inter"}\`.
* **Layout Rule**: High whitespace, minimalist borders, dark mode templates to matches the modern palette.`;

      case "competitors":
        const comps = client.competitors.map(c => `* **${c.name}** (${c.website || "No site"})
  * *Strengths*: ${c.strengths || "N/A"}
  * *Weaknesses*: ${c.weaknesses || "N/A"}`).join("\n");

        return `## ⚔️ Competitor Analysis & Benchmarking

### 🏁 Listed Competitors
${comps || "*No competitors listed yet by the client.*"}

### 🛡️ Positioning Strategy for ${compName}
Based on competitor weaknesses (e.g. slow user interface, legacy dashboards, complex contracts) and **${compName}**'s USP:

1. **The Modern Alternative**: Position ${compName} as the fast, tech-first option. Emphasize that clients "never see spreadsheets."
2. **Speed & Efficiency Focus**: Focus ad copy on fast onboarding and immediate setups.
3. **Transparent Pricing**: Capitalize on competitor complex pricing by promoting simple monthly subscriptions.`;
    }
  }
};
export default aiEngine;
