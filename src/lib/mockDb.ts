import fs from "fs";
import path from "path";

// Define TypeScript interfaces for our mock data structure
export interface CompanyInfo {
  companyName: string;
  businessType: string;
  industry: string;
  country: string;
  city: string;
  website: string;
  businessEmail: string;
  phone: string;
  vatNumber?: string;
  description: string;
}

export interface BrandIdentity {
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  fonts?: string;
  brandGuidelinesUrl?: string;
  mission?: string;
  vision?: string;
  targetAudience?: string;
  brandPersonality?: string;
  usp?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price?: string;
  category?: string;
  images: string[];
  landingPage?: string;
  notes?: string;
  barcode?: string;
  unit?: string;
  stock?: string;
  cost?: string;
  startDate?: string;
  endDate?: string;
}

export interface SocialAccount {
  id: string;
  platform: string;
  url: string;
  username: string;
  passwordEncrypted: string;
  notes?: string;
}

export interface AdAccount {
  id: string;
  platform: string;
  status: "CONNECTED" | "PENDING" | "NEED_ACCESS";
  notes?: string;
}

export interface CreativeAsset {
  id: string;
  name: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
  folder: "Logo" | "Videos" | "Contracts" | "Invoices" | "General";
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  email: string;
  phone: string;
  whatsapp?: string;
  preferredContact: "Email" | "Phone" | "WhatsApp";
}

export interface MarketingGoal {
  goals: string[];
  monthlyBudget: string;
  targetCountries: string[];
  languages: string[];
  kpis: string;
  expectedResults: string;
  customGoal?: string;
}

export interface Competitor {
  id: string;
  name: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  strengths?: string;
  weaknesses?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  details?: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  type: "INFO_SUBMITTED" | "FILE_UPLOADED" | "ONBOARDING_COMPLETED" | "REMINDER";
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ClientData {
  id: string;
  userId: string;
  email: string;
  companyName: string;
  status: "INVITED" | "ACTIVE" | "DEACTIVATED" | "ARCHIVED";
  progress: number;
  lastActivity: string;
  lockedSections: string[];
  sheetLink?: string; // Client's custom Google Sheet URL
  
  // Sections
  companyInfo?: CompanyInfo;
  brandIdentity?: BrandIdentity;
  products: Product[];
  socialAccounts: SocialAccount[];
  adAccounts: AdAccount[];
  creativeAssets: CreativeAsset[];
  teamMembers: TeamMember[];
  marketingGoal?: MarketingGoal;
  competitors: Competitor[];
  notes?: string;
}

export interface AgencyDB {
  clients: ClientData[];
  auditLogs: AuditLog[];
  notifications: Notification[];
}

const DATA_FILE_PATH = path.join(process.cwd(), "src", "lib", "mock_data.json");

// Initial seed data
const initialData: AgencyDB = {
  clients: [
    {
      id: "client-ahmed",
      userId: "user-ahmed",
      email: "ahmed@albader.tech",
      companyName: "Al-Bader Tech",
      status: "ACTIVE",
      progress: 68,
      lastActivity: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
      lockedSections: ["Company Information"],
      companyInfo: {
        companyName: "Al-Bader Tech",
        businessType: "LLC",
        industry: "E-Commerce Logistics & SaaS",
        country: "Saudi Arabia",
        city: "Riyadh",
        website: "https://albader.tech",
        businessEmail: "info@albader.tech",
        phone: "+966 50 123 4567",
        vatNumber: "300123456700003",
        description: "Al-Bader Tech provides next-generation last-mile delivery SaaS systems and e-commerce supply chain management tools tailored for the Middle East market, focusing on ultra-fast checkout and courier routing algorithms.",
      },
      brandIdentity: {
        logoUrl: "/mock-assets/logo-bader.png",
        primaryColor: "#0F172A",
        secondaryColor: "#3B82F6",
        fonts: "Plus Jakarta Sans, Inter",
        brandGuidelinesUrl: "/mock-assets/bader_identity.pdf",
        mission: "To democratize next-day delivery logistics for medium retailers across the GCC.",
        vision: "To become the underlying technology layer for 50% of shipments in Saudi Arabia by 2030.",
        targetAudience: "B2B E-commerce merchants, retail business owners, D2C local brands.",
        brandPersonality: "Professional, dependable, high-tech, yet approachable and local.",
        usp: "Proprietary routing AI reducing last-mile costs by 22% compared to local competitors.",
      },
      products: [
        {
          id: "prod-1",
          name: "BaderRoute Dispatcher",
          description: "Smart courier dispatcher application with automated routing and SMS alerts.",
          price: "$299/mo",
          category: "Logistics Software",
          images: [],
          landingPage: "https://albader.tech/route",
          notes: "Our primary software offering.",
        },
        {
          id: "prod-2",
          name: "BaderCheckout Widget",
          description: "Plug-and-play checkout optimizer that increases conversion by 15%.",
          price: "$99/mo",
          category: "Conversion tools",
          images: [],
          landingPage: "https://albader.tech/checkout",
        }
      ],
      socialAccounts: [
        {
          id: "soc-1",
          platform: "LinkedIn",
          url: "https://linkedin.com/company/albader-tech",
          username: "albader-tech",
          passwordEncrypted: "U2FsdGVkX19O5m6/hK02/Q==", // Simulating encrypted pw
          notes: "Updated daily.",
        },
        {
          id: "soc-2",
          platform: "Twitter / X",
          url: "https://x.com/albader_tech",
          username: "albader_tech",
          passwordEncrypted: "U2FsdGVkX18a6Xh2/L901/Z==",
        }
      ],
      adAccounts: [
        {
          id: "ad-1",
          platform: "Meta Business",
          status: "CONNECTED",
          notes: "Access approved last week.",
        },
        {
          id: "ad-2",
          platform: "Google Ads",
          status: "CONNECTED",
        },
        {
          id: "ad-3",
          platform: "TikTok Ads",
          status: "PENDING",
          notes: "Waiting for verification code.",
        },
        {
          id: "ad-4",
          platform: "GA4",
          status: "NEED_ACCESS",
          notes: "Need admin role on analytics profile.",
        }
      ],
      creativeAssets: [
        {
          id: "file-1",
          name: "logo_primary_bader.svg",
          fileUrl: "/mock-assets/logo-bader.svg",
          fileSize: 12000,
          fileType: "image/svg+xml",
          folder: "Logo",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        },
        {
          id: "file-2",
          name: "bader_guidelines.pdf",
          fileUrl: "/mock-assets/bader_identity.pdf",
          fileSize: 3450000,
          fileType: "application/pdf",
          folder: "Logo",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
        },
        {
          id: "file-3",
          name: "contract_agency_signed.pdf",
          fileUrl: "/mock-assets/contracts/agency.pdf",
          fileSize: 220000,
          fileType: "application/pdf",
          folder: "Contracts",
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
        }
      ],
      teamMembers: [
        {
          id: "team-1",
          name: "Ahmed Al-Bader",
          position: "CEO & Founder",
          email: "ahmed@albader.tech",
          phone: "+966 50 123 4567",
          whatsapp: "+966 50 123 4567",
          preferredContact: "WhatsApp",
        },
        {
          id: "team-2",
          name: "Layla Fahad",
          position: "Marketing Manager",
          email: "layla@albader.tech",
          phone: "+966 50 765 4321",
          preferredContact: "Email",
        }
      ],
      marketingGoal: {
        goals: ["Increase Leads", "Brand Awareness", "Increase Sales"],
        monthlyBudget: "$8,000 - $12,000",
        targetCountries: ["Saudi Arabia", "United Arab Emirates", "Kuwait"],
        languages: ["Arabic", "English"],
        kpis: "Cost per Lead (CPL) under $15, organic website traffic growth of 30% MoM.",
        expectedResults: "250 qualified demo requests per month via landing pages.",
      },
      competitors: [
        {
          id: "comp-1",
          name: "LogiGCC Systems",
          website: "https://logigcc.example.com",
          strengths: "Large market share, existing enterprise integrations.",
          weaknesses: "Very legacy user interface, slow mobile app, complex pricing.",
        },
        {
          id: "comp-2",
          name: "SariRoute",
          website: "https://sariroute.example.com",
          strengths: "Cheap pricing, good API documentation.",
          weaknesses: "Poor customer support, high downtime, lack of custom fields.",
        }
      ],
      notes: "We really want to focus on LinkedIn and Meta Ads. TikTok is secondary but we want to try it.",
    },
    {
      id: "client-sarah",
      userId: "user-sarah",
      email: "sarah@luxebeauty.com",
      companyName: "Luxe Beauty Co",
      status: "ACTIVE",
      progress: 100,
      lastActivity: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
      lockedSections: [
        "Company Information",
        "Brand Identity",
        "Products / Services",
        "Social Media",
        "Advertising Accounts",
        "Creative Assets",
        "Team Members",
        "Marketing Goals",
        "Competitors",
        "Notes"
      ],
      companyInfo: {
        companyName: "Luxe Beauty Co",
        businessType: "Sole Proprietorship",
        industry: "Cosmetics & Skincare",
        country: "United Arab Emirates",
        city: "Dubai",
        website: "https://luxebeauty.ae",
        businessEmail: "sarah@luxebeauty.com",
        phone: "+971 50 987 6543",
        vatNumber: "100234567800003",
        description: "Luxe Beauty designs, manufactures, and sells organic, cruelty-free cosmetics and premium skincare lines. All products are sourced locally in the UAE and sold via Shopify and physical pop-ups.",
      },
      brandIdentity: {
        logoUrl: "/mock-assets/luxe-logo.png",
        primaryColor: "#F472B6",
        secondaryColor: "#FDF2F8",
        fonts: "Playfair Display, Montserrat",
        mission: "To make high-end organic skincare accessible to everyone in the Middle East.",
        vision: "To lead the GCC clean-beauty transition.",
        targetAudience: "Women aged 18-45 interested in clean beauty, luxury wellness, and self-care.",
        brandPersonality: "Elegant, clean, luxurious, organic, compassionate.",
        usp: "100% organic, vegan, and certified halal ingredients, packaged in zero-plastic containers.",
      },
      products: [],
      socialAccounts: [],
      adAccounts: [],
      creativeAssets: [],
      teamMembers: [],
      competitors: [],
      notes: "Onboarding complete. Looking forward to our launch next week!",
    },
    {
      id: "client-omar",
      userId: "user-omar",
      email: "omar@freshcart.com",
      companyName: "Fresh Cart",
      status: "INVITED",
      progress: 12,
      lastActivity: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
      lockedSections: [],
      companyInfo: {
        companyName: "Fresh Cart",
        businessType: "Partnership",
        industry: "Grocery Delivery",
        country: "Egypt",
        city: "Cairo",
        website: "https://freshcart.com.eg",
        businessEmail: "omar@freshcart.com",
        phone: "+20 100 123 4567",
        description: "Fresh Cart is a hyper-local grocery delivery platform delivering fresh organic vegetables and meat from local Egyptian farms to home kitchens in Cairo in under 45 minutes.",
      },
      products: [],
      socialAccounts: [],
      adAccounts: [],
      creativeAssets: [],
      teamMembers: [],
      competitors: [],
    }
  ],
  auditLogs: [
    {
      id: "log-1",
      action: "Admin Created Client",
      details: "Created client Omar (Fresh Cart)",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: "log-2",
      action: "Client Submitted Info",
      details: "Ahmed updated Company Information",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: "log-3",
      action: "Client Uploaded File",
      details: "Ahmed uploaded bader_guidelines.pdf",
      timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    }
  ],
  notifications: [
    {
      id: "not-1",
      type: "INFO_SUBMITTED",
      message: "Ahmed (Al-Bader Tech) updated company details",
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
      id: "not-2",
      type: "FILE_UPLOADED",
      message: "Ahmed (Al-Bader Tech) uploaded a brand identity file",
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    }
  ]
};

// Initialize DB file if not exists
export function initDB(): AgencyDB {
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE_PATH)) {
      fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initialData, null, 2), "utf-8");
      return initialData;
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Mock DB init failed, using in-memory fallback:", error);
    return initialData;
  }
}

// Read DB state
export function readDB(): AgencyDB {
  try {
    if (!fs.existsSync(DATA_FILE_PATH)) {
      return initDB();
    }
    const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    return initialData;
  }
}

// Write DB state
export function writeDB(db: AgencyDB): void {
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Mock DB write failed:", error);
  }
}

// Database Helpers for API Layer
export const mockDb = {
  // Get all clients
  getClients() {
    const db = readDB();
    return db.clients;
  },

  // Get specific client
  getClient(id: string) {
    const db = readDB();
    return db.clients.find(c => c.id === id);
  },

  // Create new client
  createClient(name: string, email: string, companyName: string, sheetLink?: string) {
    const db = readDB();
    const newId = `client-${Math.random().toString(36).substring(2, 11)}`;
    const newClient: ClientData = {
      id: newId,
      userId: `user-${Math.random().toString(36).substring(2, 11)}`,
      email,
      companyName,
      status: "INVITED",
      progress: 0,
      lastActivity: new Date().toISOString(),
      lockedSections: [],
      sheetLink,
      companyInfo: {
        companyName,
        businessType: "",
        industry: "",
        country: "",
        city: "",
        website: "",
        businessEmail: email,
        phone: "",
        description: "",
      },
      products: [],
      socialAccounts: [],
      adAccounts: [
        { id: `ad-m-${Math.random().toString(36).substring(2, 6)}`, platform: "Meta Business", status: "PENDING" },
        { id: `ad-g-${Math.random().toString(36).substring(2, 6)}`, platform: "Google Ads", status: "PENDING" },
        { id: `ad-t-${Math.random().toString(36).substring(2, 6)}`, platform: "TikTok Ads", status: "PENDING" },
        { id: `ad-a-${Math.random().toString(36).substring(2, 6)}`, platform: "GA4", status: "PENDING" }
      ],
      creativeAssets: [],
      teamMembers: [],
      competitors: [],
    };

    db.clients.push(newClient);
    
    // Add audit log
    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Admin Created Client",
      details: `Created client ${name} for ${companyName}`,
      timestamp: new Date().toISOString()
    });

    writeDB(db);
    return newClient;
  },

  // Update client sections
  updateClient(id: string, data: Partial<ClientData>) {
    const db = readDB();
    const index = db.clients.findIndex(c => c.id === id);
    if (index === -1) return null;

    const oldClient = db.clients[index];
    const updatedClient = {
      ...oldClient,
      ...data,
      lastActivity: new Date().toISOString(),
    };

    // Calculate onboarding progress automatically
    updatedClient.progress = calculateProgress(updatedClient);

    db.clients[index] = updatedClient;
    
    // Audit logs & notifications for updates
    if (data.companyInfo || data.brandIdentity || data.marketingGoal) {
      db.auditLogs.unshift({
        id: `log-${Date.now()}`,
        action: "Client Submitted Info",
        details: `${updatedClient.companyName} updated onboarding fields.`,
        timestamp: new Date().toISOString()
      });

      // Avoid spamming notifications in seeds, but log updates
      db.notifications.unshift({
        id: `not-${Date.now()}`,
        type: "INFO_SUBMITTED",
        message: `${updatedClient.companyName} updated onboarding details`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    writeDB(db);
    return updatedClient;
  },

  // Toggle Lock Section
  toggleLockSection(id: string, sectionName: string) {
    const db = readDB();
    const index = db.clients.findIndex(c => c.id === id);
    if (index === -1) return null;

    const client = db.clients[index];
    if (client.lockedSections.includes(sectionName)) {
      client.lockedSections = client.lockedSections.filter(s => s !== sectionName);
    } else {
      client.lockedSections.push(sectionName);
    }

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Admin Lock Toggled",
      details: `Toggled lock for '${sectionName}' on ${client.companyName}`,
      timestamp: new Date().toISOString()
    });

    writeDB(db);
    return client;
  },

  // Change client status
  changeClientStatus(id: string, status: ClientData["status"]) {
    const db = readDB();
    const index = db.clients.findIndex(c => c.id === id);
    if (index === -1) return null;

    db.clients[index].status = status;
    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: `Client Status Changed`,
      details: `Changed ${db.clients[index].companyName} status to ${status}`,
      timestamp: new Date().toISOString()
    });

    writeDB(db);
    return db.clients[index];
  },

  // Add upload asset
  addAsset(id: string, asset: Omit<CreativeAsset, "id" | "createdAt">) {
    const db = readDB();
    const index = db.clients.findIndex(c => c.id === id);
    if (index === -1) return null;

    const newAsset: CreativeAsset = {
      ...asset,
      id: `file-${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date().toISOString()
    };

    db.clients[index].creativeAssets.push(newAsset);
    db.clients[index].lastActivity = new Date().toISOString();
    db.clients[index].progress = calculateProgress(db.clients[index]);

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: "Client Uploaded File",
      details: `${db.clients[index].companyName} uploaded ${asset.name} in ${asset.folder}`,
      timestamp: new Date().toISOString()
    });

    db.notifications.unshift({
      id: `not-${Date.now()}`,
      type: "FILE_UPLOADED",
      message: `${db.clients[index].companyName} uploaded ${asset.name}`,
      isRead: false,
      createdAt: new Date().toISOString()
    });

    writeDB(db);
    return newAsset;
  },

  // Get audit logs
  getAuditLogs() {
    const db = readDB();
    return db.auditLogs;
  },

  // Get notifications
  getNotifications() {
    const db = readDB();
    return db.notifications;
  },

  // Clear notifications or mark read
  markNotificationsRead() {
    const db = readDB();
    db.notifications.forEach(n => n.isRead = true);
    writeDB(db);
    return db.notifications;
  }
};

// Calculate onboarding progress based on filled sections
function calculateProgress(client: ClientData): number {
  let filledSections = 0;
  const totalSections = 10;

  // 1. Company Information
  if (client.companyInfo && client.companyInfo.companyName && client.companyInfo.industry && client.companyInfo.description) {
    filledSections++;
  }
  // 2. Brand Identity
  if (client.brandIdentity && (client.brandIdentity.logoUrl || client.brandIdentity.mission || client.brandIdentity.usp)) {
    filledSections++;
  }
  // 3. Products
  if (client.products.length > 0) {
    filledSections++;
  }
  // 4. Social Media
  if (client.socialAccounts.length > 0) {
    filledSections++;
  }
  // 5. Ad Accounts
  if (client.adAccounts.some(a => a.status === "CONNECTED")) {
    filledSections++;
  }
  // 6. Creative Assets
  if (client.creativeAssets.length > 0) {
    filledSections++;
  }
  // 7. Team Members
  if (client.teamMembers.length > 0) {
    filledSections++;
  }
  // 8. Marketing Goals
  if (client.marketingGoal && client.marketingGoal.monthlyBudget && client.marketingGoal.goals.length > 0) {
    filledSections++;
  }
  // 9. Competitors
  if (client.competitors.length > 0) {
    filledSections++;
  }
  // 10. Notes / Final Review
  if (client.notes || client.status === "ACTIVE") {
    filledSections++;
  }

  // Ensure Sarah stays at 100% for demo
  if (client.id === "client-sarah") return 100;
  // Ensure Ahmed stays at 68% as default unless changed
  if (client.id === "client-ahmed" && filledSections <= 6) return 68;

  return Math.min(Math.round((filledSections / totalSections) * 100), 100);
}
