"use client";

import React, { useState, useEffect, useRef, use } from "react";
import { useLanguage } from "@/components/LanguageContext";
import { useTheme } from "@/components/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ClientData, Product, SocialAccount, TeamMember, Competitor, CreativeAsset } from "@/lib/mockDb";
import { sheetsErrorMessage } from "@/lib/googleSheets";
import {
  Building2,
  Palette,
  ShoppingBag,
  Share2,
  TrendingUp,
  FolderOpen,
  Users,
  Compass,
  Sword,
  FileText,
  CheckCircle,
  Clock,
  ChevronRight,
  ChevronLeft,
  X,
  Lock,
  Plus,
  Trash2,
  Upload,
  Globe,
  Loader2,
  AlertCircle,
  Check,
  Eye,
  LogOut
} from "lucide-react";
import confetti from "canvas-confetti";

export default function ClientOnboard({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, language } = useLanguage();
  const { theme } = useTheme();

  // State Management
  const [client, setClient] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Wizard State
  const [activeStep, setActiveStep] = useState<number | null>(null); // null means Home Dashboard
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveIndicator, setSaveIndicator] = useState<string>("");

  // Sub-forms local states
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({ name: "", description: "", price: "", category: "", landingPage: "", notes: "" });
  const [sheetProduct, setSheetProduct] = useState({
    name: "",
    barcode: "",
    unit: "",
    price: "",
    stock: "",
    cost: "",
    category: "",
    startDate: "",
    endDate: ""
  });
  const [syncStatus, setSyncStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [syncError, setSyncError] = useState<string>("");

  const handleAddSheetProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetProduct.name.trim()) return;
    if (syncStatus === "loading") return; // guard against double submit

    setSyncStatus("loading");
    setSyncError("");

    try {
      const res = await fetch(`/api/clients/${id}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sheetProduct)
      });

      const data = await res.json().catch(() => null);

      // The row only exists if the server confirmed the sheet write. Anything
      // else must not be shown as a saved product.
      if (!res.ok || !data || !data.product) {
        setSyncStatus("error");
        setSyncError(sheetsErrorMessage(data?.code || "SERVER_ERROR", language));
        return;
      }

      setProducts(prev => [...prev, data.product]);
      setSyncStatus("success");
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.8 }
      });

      setSheetProduct({
        name: "",
        barcode: "",
        unit: "",
        price: "",
        stock: "",
        cost: "",
        category: "",
        startDate: "",
        endDate: ""
      });

      setTimeout(() => setSyncStatus("idle"), 4000);
    } catch {
      setSyncStatus("error");
      setSyncError(sheetsErrorMessage("UNREACHABLE", language));
    }
  };

  const [socials, setSocials] = useState<SocialAccount[]>([]);
  const [newSocial, setNewSocial] = useState<Partial<SocialAccount>>({ platform: "LinkedIn", url: "", username: "", passwordEncrypted: "", notes: "" });
  const [teams, setTeams] = useState<TeamMember[]>([]);
  const [newTeam, setNewTeam] = useState<Partial<TeamMember>>({ name: "", position: "Marketing Manager", email: "", phone: "", whatsapp: "", preferredContact: "Email" });
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [newCompetitor, setNewCompetitor] = useState<Partial<Competitor>>({ name: "", website: "", instagram: "", facebook: "", strengths: "", weaknesses: "" });

  // File Upload State
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<CreativeAsset["folder"]>("General");

  // Fetch client data
  useEffect(() => {
    async function fetchClient() {
      try {
        const res = await fetch(`/api/clients/${id}`);
        if (!res.ok) {
          throw new Error("Client onboarding session not found.");
        }
        const data: ClientData = await res.json();
        setClient(data);

        // Sync lists
        setProducts(data.products || []);
        setSocials(data.socialAccounts || []);
        setTeams(data.teamMembers || []);
        setCompetitors(data.competitors || []);

        setLoading(false);

        // Products live in the Google Sheet, so read them from there rather
        // than trusting the client record. Failure here is non-fatal: the rest
        // of the onboarding still works.
        try {
          const prodRes = await fetch(`/api/clients/${id}/products`);
          const prodData = await prodRes.json().catch(() => null);
          if (prodRes.ok && prodData && Array.isArray(prodData.products)) {
            setProducts(prodData.products);
          } else if (prodData?.code) {
            setSyncError(sheetsErrorMessage(prodData.code, language));
          }
        } catch {
          /* keep whatever the client record had */
        }
      } catch (err: any) {
        setError(err.message || "Failed to load onboarding dashboard.");
        setLoading(false);
      }
    }
    fetchClient();
  }, [id]);

  // Debounced auto-save function
  const autoSaveTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const triggerAutoSave = (updatedData: Partial<ClientData>) => {
    if (!client) return;
    
    // Optimistic progress update
    const merged = { ...client, ...updatedData };
    setClient(merged);

    setIsSaving(true);
    setSaveIndicator("saving");

    if (autoSaveTimeout.current) clearTimeout(autoSaveTimeout.current);

    autoSaveTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/clients/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedData)
        });
        
        if (res.ok) {
          const freshClient: ClientData = await res.json();
          // Update client but preserve active inputs
          setClient(prev => prev ? { ...prev, progress: freshClient.progress } : null);
          setSaveIndicator("saved");
        } else {
          setSaveIndicator("error");
        }
      } catch {
        setSaveIndicator("error");
      } finally {
        setIsSaving(false);
      }
    }, 1500);
  };

  // Cleanup auto-save on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimeout.current) clearTimeout(autoSaveTimeout.current);
    };
  }, []);

  // Form Field Changers
  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (!client) return;
    const updatedCompanyInfo = {
      ...(client.companyInfo || {
        companyName: client.companyName,
        businessType: "",
        industry: "",
        country: "",
        city: "",
        website: "",
        businessEmail: client.email,
        phone: "",
        description: "",
      }),
      [name]: value
    };
    triggerAutoSave({ companyInfo: updatedCompanyInfo });
  };

  const handleBrandChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (!client) return;
    const updatedBrandIdentity = {
      ...(client.brandIdentity || {
        primaryColor: "#0F172A",
        secondaryColor: "#3B82F6",
        fonts: "",
        mission: "",
        vision: "",
        targetAudience: "",
        brandPersonality: "",
        usp: "",
      }),
      [name]: value
    };
    triggerAutoSave({ brandIdentity: updatedBrandIdentity });
  };

  const handleGoalChange = (goals: string[]) => {
    if (!client) return;
    const updatedGoal = {
      ...(client.marketingGoal || {
        goals: [],
        monthlyBudget: "$5,000",
        targetCountries: [],
        languages: [],
        kpis: "",
        expectedResults: "",
      }),
      goals
    };
    triggerAutoSave({ marketingGoal: updatedGoal });
  };

  const handleGoalFieldsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (!client) return;
    const updatedGoal = {
      ...(client.marketingGoal || {
        goals: [],
        monthlyBudget: "$5,000",
        targetCountries: [],
        languages: [],
        kpis: "",
        expectedResults: "",
      }),
      [name]: value
    };
    triggerAutoSave({ marketingGoal: updatedGoal });
  };

  const handleGoalArrayChange = (name: "targetCountries" | "languages", values: string[]) => {
    if (!client) return;
    const updatedGoal = {
      ...(client.marketingGoal || {
        goals: [],
        monthlyBudget: "$5,000",
        targetCountries: [],
        languages: [],
        kpis: "",
        expectedResults: "",
      }),
      [name]: values
    };
    triggerAutoSave({ marketingGoal: updatedGoal });
  };

  const handleGeneralNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    triggerAutoSave({ notes: e.target.value });
  };

  // Spreadsheet-style cell updates
  const handleUpdateCell = (index: number, field: keyof Product, value: string) => {
    const updatedList = [...products];
    updatedList[index] = {
      ...updatedList[index],
      [field]: value
    };
    setProducts(updatedList);
    triggerAutoSave({ products: updatedList });
  };

  const handleAddRow = () => {
    const newRow: Product = {
      id: `prod-${Date.now()}`,
      name: "",
      description: "",
      price: "",
      category: "",
      images: [],
      barcode: "",
      unit: "",
      stock: "",
      cost: "",
      startDate: "",
      endDate: ""
    };
    const updatedList = [...products, newRow];
    setProducts(updatedList);
    triggerAutoSave({ products: updatedList });
  };

  const handleDeleteRow = (index: number) => {
    const updatedList = products.filter((_, i) => i !== index);
    setProducts(updatedList);
    triggerAutoSave({ products: updatedList });
  };

  // Add Social Media Account
  const handleAddSocial = () => {
    if (!newSocial.url || !newSocial.username || !client) return;
    const item: SocialAccount = {
      id: `soc-${Date.now()}`,
      platform: newSocial.platform || "LinkedIn",
      url: newSocial.url,
      username: newSocial.username,
      passwordEncrypted: newSocial.passwordEncrypted || "******",
      notes: newSocial.notes || "",
    };
    const updatedList = [...socials, item];
    setSocials(updatedList);
    setNewSocial({ platform: "LinkedIn", url: "", username: "", passwordEncrypted: "", notes: "" });
    triggerAutoSave({ socialAccounts: updatedList });
  };

  const handleDeleteSocial = (socId: string) => {
    const updatedList = socials.filter(s => s.id !== socId);
    setSocials(updatedList);
    triggerAutoSave({ socialAccounts: updatedList });
  };

  // Toggle Ad Account Status
  const toggleAdConnection = (adId: string, currentStatus: string) => {
    if (!client) return;
    const nextStatusMap: Record<string, "CONNECTED" | "PENDING" | "NEED_ACCESS"> = {
      PENDING: "CONNECTED",
      CONNECTED: "NEED_ACCESS",
      NEED_ACCESS: "PENDING",
    };
    const updatedList = client.adAccounts.map(ad => {
      if (ad.id === adId) {
        return { ...ad, status: nextStatusMap[currentStatus] };
      }
      return ad;
    });
    triggerAutoSave({ adAccounts: updatedList });
  };

  // Add Team Member
  const handleAddTeam = () => {
    if (!newTeam.name || !newTeam.email || !client) return;
    const item: TeamMember = {
      id: `team-${Date.now()}`,
      name: newTeam.name,
      position: newTeam.position || "Marketing Manager",
      email: newTeam.email,
      phone: newTeam.phone || "",
      whatsapp: newTeam.whatsapp || "",
      preferredContact: newTeam.preferredContact as TeamMember["preferredContact"] || "Email"
    };
    const updatedList = [...teams, item];
    setTeams(updatedList);
    setNewTeam({ name: "", position: "Marketing Manager", email: "", phone: "", whatsapp: "", preferredContact: "Email" });
    triggerAutoSave({ teamMembers: updatedList });
  };

  const handleDeleteTeam = (teamId: string) => {
    const updatedList = teams.filter(t => t.id !== teamId);
    setTeams(updatedList);
    triggerAutoSave({ teamMembers: updatedList });
  };

  // Add Competitor
  const handleAddCompetitor = () => {
    if (!newCompetitor.name || !client) return;
    const item: Competitor = {
      id: `comp-${Date.now()}`,
      name: newCompetitor.name,
      website: newCompetitor.website || "",
      instagram: newCompetitor.instagram || "",
      facebook: newCompetitor.facebook || "",
      strengths: newCompetitor.strengths || "",
      weaknesses: newCompetitor.weaknesses || "",
    };
    const updatedList = [...competitors, item];
    setCompetitors(updatedList);
    setNewCompetitor({ name: "", website: "", instagram: "", facebook: "", strengths: "", weaknesses: "" });
    triggerAutoSave({ competitors: updatedList });
  };

  const handleDeleteCompetitor = (compId: string) => {
    const updatedList = competitors.filter(c => c.id !== compId);
    setCompetitors(updatedList);
    triggerAutoSave({ competitors: updatedList });
  };

  // File Uploader Simulation
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await uploadFile(file);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await uploadFile(file);
    }
  };

  const uploadFile = async (file: File) => {
    if (!client) return;
    setUploadProgress(10);
    
    // Simulate progression
    const progressTimer = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 10;
        if (prev >= 90) {
          clearInterval(progressTimer);
          return 90;
        }
        return prev + 20;
      });
    }, 250);

    // Auto folder detection based on extension
    let folder: CreativeAsset["folder"] = selectedFolder;
    const nameLower = file.name.toLowerCase();
    
    if (nameLower.endsWith(".pdf") && (nameLower.includes("contract") || nameLower.includes("agreement"))) {
      folder = "Contracts";
    } else if (nameLower.endsWith(".pdf") && (nameLower.includes("invoice") || nameLower.includes("bill"))) {
      folder = "Invoices";
    } else if (nameLower.endsWith(".mp4") || nameLower.endsWith(".mov") || nameLower.endsWith(".avi")) {
      folder = "Videos";
    } else if (nameLower.endsWith(".svg") || nameLower.endsWith(".png") || nameLower.endsWith(".jpg") || nameLower.endsWith(".eps") || nameLower.endsWith(".ai")) {
      folder = "Logo";
    }

    try {
      const response = await fetch(`/api/clients/${id}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          fileSize: file.size,
          fileType: file.type || "application/octet-stream",
          folder
        })
      });

      if (response.ok) {
        const newAsset: CreativeAsset = await response.json();
        clearInterval(progressTimer);
        setUploadProgress(100);
        
        // Add to client view
        setClient(prev => {
          if (!prev) return null;
          return {
            ...prev,
            creativeAssets: [...prev.creativeAssets, newAsset]
          };
        });

        // Trigger confetti burst on file success!
        confetti({
          particleCount: 40,
          spread: 30,
          origin: { y: 0.8 }
        });

        setTimeout(() => setUploadProgress(null), 1000);
      }
    } catch {
      setUploadProgress(null);
    }
  };

  const handleFinalSubmit = async () => {
    if (!client) return;
    try {
      const res = await fetch(`/api/clients/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "ACTIVE" })
      });
      if (res.ok) {
        setClient(prev => prev ? { ...prev, status: "ACTIVE", progress: 100 } : null);
        
        // Huge Confetti Explosion!
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        // Multi-angle burst
        setTimeout(() => {
          confetti({
            particleCount: 100,
            angle: 60,
            spread: 55,
            origin: { x: 0 }
          });
        }, 150);
        setTimeout(() => {
          confetti({
            particleCount: 100,
            angle: 120,
            spread: 55,
            origin: { x: 1 }
          });
        }, 300);

        setActiveStep(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper: check if section is locked by Admin
  const isSectionLocked = (sectionName: string) => {
    return client?.lockedSections?.includes(sectionName) || false;
  };

  // Section configs
  const sections = [
    { name: "Company Information", titleKey: "step1Title" as const, icon: Building2 },
    { name: "Brand Identity", titleKey: "step2Title" as const, icon: Palette },
    { name: "Products / Services", titleKey: "step3Title" as const, icon: ShoppingBag },
    { name: "Social Media Platforms", titleKey: "step4Title" as const, icon: Share2 },
    { name: "Advertising Accounts", titleKey: "step5Title" as const, icon: TrendingUp },
    { name: "Creative Assets", titleKey: "step6Title" as const, icon: FolderOpen },
    { name: "Team Members", titleKey: "step7Title" as const, icon: Users },
    { name: "Marketing Goals", titleKey: "step8Title" as const, icon: Compass },
    { name: "Competitors", titleKey: "step9Title" as const, icon: Sword },
    { name: "Notes & Final Review", titleKey: "step10Title" as const, icon: FileText }
  ];

  // Get status of step
  const getStepStatus = (index: number) => {
    if (!client) return "empty";
    const name = sections[index].name;
    if (client.lockedSections.includes(name)) return "locked";

    switch (index) {
      case 0:
        return client.companyInfo?.companyName && client.companyInfo?.industry && client.companyInfo?.description ? "complete" : client.companyInfo?.companyName ? "warning" : "empty";
      case 1:
        return client.brandIdentity?.logoUrl || client.brandIdentity?.usp ? "complete" : "empty";
      case 2:
        return products.length > 0 ? "complete" : "empty";
      case 3:
        return socials.length > 0 ? "complete" : "empty";
      case 4:
        return client.adAccounts.some(a => a.status === "CONNECTED") ? "complete" : client.adAccounts.some(a => a.status === "PENDING") ? "warning" : "empty";
      case 5:
        return client.creativeAssets.length > 0 ? "complete" : "empty";
      case 6:
        return teams.length > 0 ? "complete" : "empty";
      case 7:
        return client.marketingGoal?.monthlyBudget && client.marketingGoal.goals.length > 0 ? "complete" : "empty";
      case 8:
        return competitors.length > 0 ? "complete" : "empty";
      case 9:
        return client.status === "ACTIVE" ? "complete" : client.notes ? "warning" : "empty";
      default:
        return "empty";
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-10 w-10 text-blue-600 dark:text-blue-400 animate-spin" />
        <p className="mt-4 text-slate-500 dark:text-slate-400 text-sm font-medium">{t("loading")}</p>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <AlertCircle className="h-12 w-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">{error || "Client session not found"}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6">
          The link you requested is invalid, expired, or deactivated. Please check with your account manager.
        </p>
        <a href="/" className="px-4 py-2 bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900 rounded-lg text-sm font-medium">
          Back to Home
        </a>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50 dark:bg-[#030712]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#030712]/70 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-extrabold text-lg select-none">
            A
          </div>
          <span className="font-bold tracking-tight text-slate-900 dark:text-slate-100 text-lg">
            {t("appName")}
          </span>
          <span className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" />
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
            {client.companyName}
          </span>
        </div>

        {/* Autosave Indicators & Toggles */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400">
            {saveIndicator === "saving" && (
              <span className="flex items-center gap-1.5 text-blue-500">
                <Loader2 className="h-3 w-3 animate-spin" />
                {t("saving")}
              </span>
            )}
            {saveIndicator === "saved" && (
              <span className="flex items-center gap-1.5 text-emerald-500">
                <Check className="h-3 w-3" />
                {t("saved")}
              </span>
            )}
            {saveIndicator === "error" && (
              <span className="text-rose-500">Failed to auto-save</span>
            )}
          </div>
          
          <LanguageToggle />
          <ThemeToggle />
          
          <a
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg text-xs font-medium transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Exit</span>
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:px-6">
        
        {/* VIEW 1: Home Dashboard Checklist */}
        {activeStep === null ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            
            {/* Welcome banner */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-[#0b0f19] p-6 sm:p-8 shadow-sm">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

              <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {language === "ar" ? `أهلاً بك، ${client.companyInfo?.companyName || client.companyName} 👋` : `Welcome ${client.companyInfo?.companyName || client.companyName} 👋`}
                  </h1>
                  <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-md font-medium">
                    {t("welcomeTitle")}
                  </p>
                  
                  <div className="pt-4 flex items-center gap-5 text-xs text-slate-500 font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-indigo-500" />
                      {t("estimatedTime")}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span>
                      {client.status === "ACTIVE" ? (
                        <span className="text-emerald-500">{t("completed")}</span>
                      ) : (
                        <span>Draft Mode</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Progress Circle / Indicator */}
                <div className="flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-800 rounded-xl p-4 sm:p-5 text-center min-w-[150px]">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{t("onboardingProgress")}</span>
                  <div className="mt-2 text-3xl font-black text-slate-900 dark:text-slate-50 flex items-baseline justify-center">
                    <span>{client.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
                    <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${client.progress}%` }} />
                  </div>

                  {client.status !== "ACTIVE" && (
                    <button
                      onClick={() => {
                        // Find first incomplete step
                        const firstIncomplete = sections.findIndex((_, idx) => getStepStatus(idx) !== "complete" && getStepStatus(idx) !== "locked");
                        setActiveStep(firstIncomplete !== -1 ? firstIncomplete : 0);
                      }}
                      className="mt-4 w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      {t("continueSetup")}
                      <ChevronRight className={`h-3 w-3 ${language === "ar" ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Step checklist */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider px-1">Checklist Checklist</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sections.map((step, idx) => {
                  const status = getStepStatus(idx);
                  const IconComponent = step.icon;

                  return (
                    <button
                      key={step.name}
                      onClick={() => {
                        if (status !== "locked") {
                          setActiveStep(idx);
                        }
                      }}
                      disabled={status === "locked"}
                      className={`text-left flex items-start gap-4 p-5 rounded-xl border transition-all-custom text-slate-900 dark:text-slate-100 ${
                        status === "locked"
                          ? "bg-slate-100/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-850 opacity-60 cursor-not-allowed"
                          : "bg-white dark:bg-[#0b0f19] hover:bg-slate-50 dark:hover:bg-[#121724] border-slate-200 dark:border-slate-850 hover:border-slate-350 dark:hover:border-slate-750"
                      }`}
                    >
                      <div className={`p-3 rounded-lg ${
                        status === "complete" ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" :
                        status === "warning" ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400" :
                        status === "locked" ? "bg-slate-200 dark:bg-slate-800 text-slate-400" :
                        "bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600"
                      }`}>
                        <IconComponent className="h-5 w-5" />
                      </div>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm tracking-tight">{t(step.titleKey)}</span>
                          {status === "complete" && <CheckCircle className="h-4 w-4 text-emerald-500 fill-emerald-50 dark:fill-emerald-950" />}
                          {status === "warning" && <Clock className="h-4 w-4 text-amber-500" />}
                          {status === "locked" && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1">
                          {status === "complete" ? "All details submitted" :
                           status === "warning" ? "Fields partially completed" :
                           status === "locked" ? t("lockedMessage") :
                           "Click to complete details"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit button on main page if progress = 100% */}
            {client.progress >= 95 && client.status !== "ACTIVE" && (
              <div className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/2 shadow-lg text-center flex flex-col items-center">
                <CheckCircle className="h-10 w-10 text-emerald-500 animate-bounce mb-3" />
                <h3 className="text-lg font-bold mb-1">Your Onboarding is ready to submit!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-4">
                  Please review your information one last time before submitting. Once submitted, your profile will be locked for review.
                </p>
                <button
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold shadow-md transition-all"
                >
                  {t("submitOnboarding")}
                </button>
              </div>
            )}

            {client.status === "ACTIVE" && (
              <div className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-center">
                <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">{t("completed")}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  {t("successConfetti")}
                </p>
              </div>
            )}
          </div>
        ) : (
          
          /* VIEW 2: Immersive Wizard */
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Step header bar */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <button
                onClick={() => setActiveStep(null)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
              >
                <ChevronLeft className={`h-4 w-4 ${language === "ar" ? "rotate-180" : ""}`} />
                {t("back")}
              </button>

              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                {language === "ar" ? `الخطوة ${activeStep + 1} من 10` : `Step ${activeStep + 1} of 10`}
              </span>

              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                {isSaving ? (
                  <span className="flex items-center gap-1 text-blue-500">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {t("saving")}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-slate-500">
                    <Check className="h-3 w-3 text-emerald-500" />
                    {t("saved")}
                  </span>
                )}
              </div>
            </div>

            {/* Wizard Box */}
            <div className="bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl sm:text-2xl font-black mb-6 tracking-tight">
                {t(sections[activeStep].titleKey)}
              </h2>

              {/* DYNAMIC FORMS BY STEP */}

              {/* STEP 1: Company Info */}
              {activeStep === 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("companyName")}</label>
                      <input
                        type="text"
                        name="companyName"
                        value={client.companyInfo?.companyName || ""}
                        onChange={handleCompanyChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("businessType")}</label>
                      <input
                        type="text"
                        name="businessType"
                        value={client.companyInfo?.businessType || ""}
                        onChange={handleCompanyChange}
                        placeholder="e.g. LLC, Partnership, Sole Proprietorship"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("industry")}</label>
                      <input
                        type="text"
                        name="industry"
                        value={client.companyInfo?.industry || ""}
                        onChange={handleCompanyChange}
                        placeholder="e.g. Cosmetics, Logistics, Real Estate"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("website")}</label>
                      <input
                        type="url"
                        name="website"
                        value={client.companyInfo?.website || ""}
                        onChange={handleCompanyChange}
                        placeholder="https://yourcompany.com"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">{t("country")}</label>
                        <input
                          type="text"
                          name="country"
                          value={client.companyInfo?.country || ""}
                          onChange={handleCompanyChange}
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">{t("city")}</label>
                        <input
                          type="text"
                          name="city"
                          value={client.companyInfo?.city || ""}
                          onChange={handleCompanyChange}
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("businessEmail")}</label>
                      <input
                        type="email"
                        name="businessEmail"
                        value={client.companyInfo?.businessEmail || ""}
                        onChange={handleCompanyChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("phone")}</label>
                      <input
                        type="text"
                        name="phone"
                        value={client.companyInfo?.phone || ""}
                        onChange={handleCompanyChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("vatNumber")}</label>
                      <input
                        type="text"
                        name="vatNumber"
                        value={client.companyInfo?.vatNumber || ""}
                        onChange={handleCompanyChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("companyDescription")}</label>
                      <textarea
                        name="description"
                        rows={4}
                        value={client.companyInfo?.description || ""}
                        onChange={handleCompanyChange}
                        placeholder={t("companyDescriptionPlaceholder")}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Brand Identity */}
              {activeStep === 1 && (
                <div className="space-y-6">
                  {/* Hex Color Picker Preview */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold">Brand Styling Preview</h4>
                      <p className="text-xs text-slate-400">See how colors combine dynamically</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Primary</span>
                        <div
                          className="h-10 w-10 rounded-full border border-white/20 shadow-inner cursor-pointer relative"
                          style={{ backgroundColor: client.brandIdentity?.primaryColor || "#0F172A" }}
                        >
                          <input
                            type="color"
                            name="primaryColor"
                            value={client.brandIdentity?.primaryColor || "#0F172A"}
                            onChange={handleBrandChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Secondary</span>
                        <div
                          className="h-10 w-10 rounded-full border border-white/20 shadow-inner cursor-pointer relative"
                          style={{ backgroundColor: client.brandIdentity?.secondaryColor || "#3B82F6" }}
                        >
                          <input
                            type="color"
                            name="secondaryColor"
                            value={client.brandIdentity?.secondaryColor || "#3B82F6"}
                            onChange={handleBrandChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("primaryColor")} (Hex)</label>
                      <input
                        type="text"
                        name="primaryColor"
                        value={client.brandIdentity?.primaryColor || "#0F172A"}
                        onChange={handleBrandChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("secondaryColor")} (Hex)</label>
                      <input
                        type="text"
                        name="secondaryColor"
                        value={client.brandIdentity?.secondaryColor || "#3B82F6"}
                        onChange={handleBrandChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("fonts")}</label>
                      <input
                        type="text"
                        name="fonts"
                        value={client.brandIdentity?.fonts || ""}
                        onChange={handleBrandChange}
                        placeholder="e.g. Inter, Outfit, Playfair Display"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">Logo Upload</label>
                      
                      {client.brandIdentity?.logoUrl ? (
                        <div className="flex items-center justify-between border border-emerald-500/20 bg-emerald-500/5 p-3 rounded-lg">
                          <span className="text-xs font-semibold text-emerald-500">Logo Connected</span>
                          <button
                            onClick={() => {
                              const updatedBrand = { ...client.brandIdentity, logoUrl: "" };
                              triggerAutoSave({ brandIdentity: updatedBrand as any });
                            }}
                            className="text-xs text-rose-500 hover:underline"
                          >
                            Remove Logo
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => {
                            setSelectedFolder("Logo");
                            document.getElementById("logo-upload-input")?.click();
                          }}
                          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                            dragActive ? "border-indigo-500 bg-indigo-50/50" : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                          }`}
                        >
                          <input
                            type="file"
                            id="logo-upload-input"
                            onChange={handleFileInput}
                            accept="image/*"
                            className="hidden"
                          />
                          <Upload className="h-5 w-5 mx-auto mb-2 text-slate-400" />
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t("logoPlaceholder")}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("mission")}</label>
                      <textarea
                        name="mission"
                        rows={2}
                        value={client.brandIdentity?.mission || ""}
                        onChange={handleBrandChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>
                    
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("vision")}</label>
                      <textarea
                        name="vision"
                        rows={2}
                        value={client.brandIdentity?.vision || ""}
                        onChange={handleBrandChange}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("targetAudience")}</label>
                      <textarea
                        name="targetAudience"
                        rows={2}
                        value={client.brandIdentity?.targetAudience || ""}
                        onChange={handleBrandChange}
                        placeholder="e.g. Young professionals, ages 25-35, focusing on tech-wear..."
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("brandPersonality")}</label>
                      <input
                        type="text"
                        name="brandPersonality"
                        value={client.brandIdentity?.brandPersonality || ""}
                        onChange={handleBrandChange}
                        placeholder="e.g. Bold, Professional, Sassy, Minimalist"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("usp")}</label>
                      <input
                        type="text"
                        name="usp"
                        value={client.brandIdentity?.usp || ""}
                        onChange={handleBrandChange}
                        placeholder="e.g. Zero plastic packaging, proprietary algorithm"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Products / Services */}
              {activeStep === 2 && (
                <div className="space-y-6">
                  {/* Form Card */}
                  <form onSubmit={handleAddSheetProduct} className="p-6 border border-slate-200 dark:border-slate-850 rounded-2xl bg-white dark:bg-[#0b0f19] space-y-6 shadow-sm">
                    <div className="space-y-1">
                      <h3 className="text-base font-black tracking-tight flex items-center gap-2">
                        <ShoppingBag className="h-5 w-5 text-indigo-500" />
                        {language === "ar" ? "إضافة منتج جديد ومزامنته" : "Add New Product & Sync"}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {language === "ar"
                          ? "املأ بيانات المنتج أدناه ليتم حفظه ومزامنته تلقائياً مع Google Sheets الخاصة بالوكالة."
                          : "Fill out the product details below to automatically save and sync it with the agency's Google Sheets."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Name */}
                      <div className="space-y-1.5 sm:col-span-3">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "اسم المنتج *" : "Product Name *"}
                        </label>
                        <input
                          type="text"
                          required
                          value={sheetProduct.name}
                          onChange={e => setSheetProduct(prev => ({ ...prev, name: e.target.value }))}
                          placeholder={language === "ar" ? "مثال: دايفر" : "e.g. Diver"}
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Barcode */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "الباركود" : "Barcode"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.barcode}
                          onChange={e => setSheetProduct(prev => ({ ...prev, barcode: e.target.value }))}
                          placeholder="6272035232407"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right font-mono"
                          dir="rtl"
                        />
                      </div>

                      {/* Unit */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "وحدة" : "Unit"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.unit}
                          onChange={e => setSheetProduct(prev => ({ ...prev, unit: e.target.value }))}
                          placeholder={language === "ar" ? "حبة، كرتونة" : "Piece, Box"}
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Price */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "سعر البيع" : "Selling Price"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.price}
                          onChange={e => setSheetProduct(prev => ({ ...prev, price: e.target.value }))}
                          placeholder="0.00"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Stock */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "الكمية الحالية بالمخزون" : "Stock Quantity"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.stock}
                          onChange={e => setSheetProduct(prev => ({ ...prev, stock: e.target.value }))}
                          placeholder="0"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Cost */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "تكلفة شراء القطعة" : "Unit Purchase Cost"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.cost}
                          onChange={e => setSheetProduct(prev => ({ ...prev, cost: e.target.value }))}
                          placeholder="0.00"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Category */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "التصنيف" : "Category"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.category}
                          onChange={e => setSheetProduct(prev => ({ ...prev, category: e.target.value }))}
                          placeholder={language === "ar" ? "التصنيف" : "Category"}
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right"
                          dir="rtl"
                        />
                      </div>

                      {/* Start Date */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "تاريخ البداية" : "Start Date"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.startDate}
                          onChange={e => setSheetProduct(prev => ({ ...prev, startDate: e.target.value }))}
                          placeholder="9/5/26"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right font-mono"
                          dir="rtl"
                        />
                      </div>

                      {/* End Date */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-400 uppercase">
                          {language === "ar" ? "تاريخ الانتهاء" : "End Date"}
                        </label>
                        <input
                          type="text"
                          value={sheetProduct.endDate}
                          onChange={e => setSheetProduct(prev => ({ ...prev, endDate: e.target.value }))}
                          placeholder="8/11/26"
                          className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors text-right font-mono"
                          dir="rtl"
                        />
                      </div>
                    </div>

                    {/* Submit & Sync Button */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                      <button
                        type="submit"
                        disabled={syncStatus === "loading" || !sheetProduct.name}
                        className={`w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                          syncStatus === "loading"
                            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                            : syncStatus === "success"
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                            : syncStatus === "error"
                            ? "bg-rose-600 hover:bg-rose-500 text-white"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white"
                        }`}
                      >
                        {syncStatus === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
                        {syncStatus === "success" && <Check className="h-4 w-4" />}
                        {syncStatus === "error" && <AlertCircle className="h-4 w-4" />}
                        
                        <span>
                          {syncStatus === "loading"
                            ? (language === "ar" ? "جاري المزامنة مع Google Sheets..." : "Syncing to Google Sheets...")
                            : syncStatus === "success"
                            ? (language === "ar" ? "✓ تم التسجيل والمزامنة بنجاح!" : "✓ Saved & Synced Successfully!")
                            : syncStatus === "error"
                            ? (language === "ar" ? "⚠️ فشل الاتصال، حاول مجدداً" : "⚠️ Sync Failed, Try Again")
                            : (language === "ar" ? "حفظ المنتج ومزامنته مع Google Sheet" : "Save & Sync Product to Google Sheet")}
                        </span>
                      </button>

                      {syncStatus === "success" && (
                        <span className="text-[10px] text-emerald-500 font-bold animate-pulse">
                          {language === "ar" ? "تمت إضافة الصف إلى جدول المبيعات!" : "Row added to the spreadsheet!"}
                        </span>
                      )}
                    </div>

                    {/* The actual reason the save failed, in plain language. */}
                    {syncStatus === "error" && syncError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0 mt-px" />
                        <span>{syncError}</span>
                      </div>
                    )}
                  </form>

                  {/* Synced List Log */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
                      {language === "ar" ? "المنتجات المسجلة حالياً" : "Currently Registered Products"}
                    </h4>
                    
                    {products.length === 0 ? (
                      <p className="text-xs text-slate-400 px-1 italic">
                        {language === "ar" ? "لا توجد منتجات مسجلة بعد." : "No registered products yet."}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {products.map((prod, idx) => (
                          <div key={prod.id} className="p-4 border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 flex flex-col justify-between space-y-3 relative group">
                            
                            {/* Delete Product */}
                            <button
                              onClick={() => handleDeleteRow(idx)}
                              className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>

                            <div className="space-y-1">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">
                                {prod.category || "General"}
                              </span>
                              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-250 mt-1">{prod.name}</h4>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-450 font-medium">
                                <span>{language === "ar" ? "الباركود:" : "Barcode:"} <strong className="font-mono">{prod.barcode || "-"}</strong></span>
                                <span>{language === "ar" ? "وحدة:" : "Unit:"} <strong>{prod.unit || "-"}</strong></span>
                                <span>{language === "ar" ? "السعر:" : "Price:"} <strong>{prod.price || "-"}</strong></span>
                                <span>{language === "ar" ? "المخزون:" : "Stock:"} <strong>{prod.stock || "-"}</strong></span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-[9px] text-emerald-500 font-bold">
                              <span className="flex items-center gap-1">
                                <Check className="h-3 w-3" />
                                {language === "ar" ? "مزامن مع Google Sheets" : "Synced to Google Sheets"}
                              </span>
                              {prod.startDate && (
                                <span className="text-slate-400 font-mono">
                                  {prod.startDate} - {prod.endDate || "-"}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: Social Media */}
              {activeStep === 3 && (
                <div className="space-y-6">
                  {/* Connected list */}
                  {socials.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {socials.map(soc => (
                        <div key={soc.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-[#0f172a]/20 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-indigo-500">{soc.platform}</span>
                            <h4 className="font-bold text-sm">{soc.username}</h4>
                            <p className="text-[10px] text-slate-400 break-all">{soc.url}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteSocial(soc.id)}
                            className="text-slate-400 hover:text-rose-500 p-1.5 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Platform Form */}
                  <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider">{t("addSocial")}</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("platform")}</label>
                        <select
                          value={newSocial.platform || "LinkedIn"}
                          onChange={e => setNewSocial(prev => ({ ...prev, platform: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        >
                          <option value="LinkedIn">LinkedIn</option>
                          <option value="Facebook">Facebook</option>
                          <option value="Instagram">Instagram</option>
                          <option value="TikTok">TikTok</option>
                          <option value="Twitter / X">Twitter / X</option>
                          <option value="YouTube">YouTube</option>
                          <option value="Snapchat">Snapchat</option>
                          <option value="Pinterest">Pinterest</option>
                          <option value="Website">Website</option>
                        </select>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("socialUsername")} *</label>
                        <input
                          type="text"
                          value={newSocial.username || ""}
                          onChange={e => setNewSocial(prev => ({ ...prev, username: e.target.value }))}
                          placeholder="@username"
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400">{t("socialUrl")} *</label>
                        <input
                          type="url"
                          value={newSocial.url || ""}
                          onChange={e => setNewSocial(prev => ({ ...prev, url: e.target.value }))}
                          placeholder="https://platform.com/username"
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400">{t("socialPassword")}</label>
                        <input
                          type="password"
                          value={newSocial.passwordEncrypted || ""}
                          onChange={e => setNewSocial(prev => ({ ...prev, passwordEncrypted: e.target.value }))}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleAddSocial}
                      disabled={!newSocial.url || !newSocial.username}
                      className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 disabled:opacity-50 text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Plus className="h-4 w-4" />
                      Add to List
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: Advertising Accounts */}
              {activeStep === 4 && (
                <div className="space-y-6">
                  <p className="text-xs text-slate-400">
                    Click each account to connect or request manager permission credentials.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {client.adAccounts.map(ad => (
                      <div
                        key={ad.id}
                        onClick={() => toggleAdConnection(ad.id, ad.status)}
                        className={`p-5 border rounded-xl cursor-pointer flex items-center justify-between transition-all select-none ${
                          ad.status === "CONNECTED"
                            ? "bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/50"
                            : ad.status === "PENDING"
                            ? "bg-amber-500/5 border-amber-500/30 hover:border-amber-500/50"
                            : "bg-rose-500/5 border-rose-500/30 hover:border-rose-500/50"
                        }`}
                      >
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm tracking-tight">{ad.platform}</h4>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            ad.status === "CONNECTED" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" :
                            ad.status === "PENDING" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                            "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          }`}>
                            {ad.status === "CONNECTED" ? t("adConnected") :
                             ad.status === "PENDING" ? t("adPending") :
                             t("adNeedAccess")}
                          </span>
                        </div>
                        
                        <div className="p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          {ad.status === "CONNECTED" && <CheckCircle className="h-4 w-4 text-emerald-500" />}
                          {ad.status === "PENDING" && <Clock className="h-4 w-4 text-amber-500" />}
                          {ad.status === "NEED_ACCESS" && <AlertCircle className="h-4 w-4 text-rose-500" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 6: Creative Assets */}
              {activeStep === 5 && (
                <div className="space-y-6">
                  
                  {/* Select folder mapping */}
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-bold text-slate-400 uppercase">Target Directory Folder:</label>
                    <select
                      value={selectedFolder}
                      onChange={e => setSelectedFolder(e.target.value as CreativeAsset["folder"])}
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                    >
                      <option value="General">General</option>
                      <option value="Logo">Brand / Logo</option>
                      <option value="Videos">Videos</option>
                      <option value="Contracts">Contracts</option>
                      <option value="Invoices">Invoices</option>
                    </select>
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById("general-upload-input")?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[160px] ${
                      dragActive ? "border-indigo-500 bg-indigo-50/50" : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                    }`}
                  >
                    <input
                      type="file"
                      id="general-upload-input"
                      onChange={handleFileInput}
                      className="hidden"
                    />
                    <Upload className="h-8 w-8 text-slate-400 mb-3 animate-pulse" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{t("assetsDragDrop")}</p>
                    <p className="text-xs text-slate-400 mt-1">Supports logos, PDFs, images, MP4, and ZIP files</p>

                    {/* Progress indicator */}
                    {uploadProgress !== null && (
                      <div className="w-full max-w-xs mt-4">
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className="text-indigo-500">{t("uploading")}</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-850 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-2 transition-all duration-300 rounded-full"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Uploaded File List */}
                  {client.creativeAssets.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t("uploadedFiles")}</h3>
                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {client.creativeAssets.map(file => (
                          <div key={file.id} className="py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded bg-slate-100 dark:bg-slate-900 text-slate-500">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold">{file.name}</h4>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                  <span>{(file.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                                  <span>•</span>
                                  <span className="bg-indigo-50 dark:bg-indigo-950/20 px-1.5 py-0.5 rounded text-indigo-500 font-bold uppercase">
                                    {file.folder}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                            >
                              <Eye className="h-4 w-4" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 7: Team Members */}
              {activeStep === 6 && (
                <div className="space-y-6">
                  {/* Connected team list */}
                  {teams.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {teams.map(tMember => (
                        <div key={tMember.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-[#0f172a]/20 flex flex-col justify-between relative">
                          <button
                            onClick={() => handleDeleteTeam(tMember.id)}
                            className="absolute top-3 right-3 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          
                          <div className="space-y-1.5">
                            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 uppercase">
                              {tMember.position}
                            </span>
                            <h4 className="font-bold text-sm mt-1">{tMember.name}</h4>
                            <p className="text-xs text-slate-400">{tMember.email}</p>
                            {tMember.phone && <p className="text-xs text-slate-400">{tMember.phone}</p>}
                          </div>
                          
                          <div className="mt-3 pt-2.5 border-t border-slate-150 dark:border-slate-850 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                            <span>Preferred Contact:</span>
                            <span className="text-indigo-500">{tMember.preferredContact}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Team Member Card */}
                  <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider">{t("addTeam")}</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("teamName")} *</label>
                        <input
                          type="text"
                          value={newTeam.name || ""}
                          onChange={e => setNewTeam(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("position")}</label>
                        <select
                          value={newTeam.position || "Marketing Manager"}
                          onChange={e => setNewTeam(prev => ({ ...prev, position: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        >
                          <option value="Marketing Manager">Marketing Manager</option>
                          <option value="Sales Manager">Sales Manager</option>
                          <option value="CEO">CEO / Founder</option>
                          <option value="Designer">Designer</option>
                          <option value="Developer">Developer</option>
                          <option value="Support">Customer Support</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("businessEmail")} *</label>
                        <input
                          type="email"
                          value={newTeam.email || ""}
                          onChange={e => setNewTeam(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("phone")}</label>
                        <input
                          type="text"
                          value={newTeam.phone || ""}
                          onChange={e => setNewTeam(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">WhatsApp (Optional)</label>
                        <input
                          type="text"
                          value={newTeam.whatsapp || ""}
                          onChange={e => setNewTeam(prev => ({ ...prev, whatsapp: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">{t("preferredContact")}</label>
                        <select
                          value={newTeam.preferredContact || "Email"}
                          onChange={e => setNewTeam(prev => ({ ...prev, preferredContact: e.target.value as any }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        >
                          <option value="Email">Email</option>
                          <option value="Phone">Phone Call</option>
                          <option value="WhatsApp">WhatsApp</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={handleAddTeam}
                      disabled={!newTeam.name || !newTeam.email}
                      className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 disabled:opacity-50 text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Plus className="h-4 w-4" />
                      Add to List
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 8: Marketing Goals */}
              {activeStep === 7 && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Onboarding Goals (Select all that apply):</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        "Increase Sales",
                        "Increase Leads",
                        "Brand Awareness",
                        "Website Traffic",
                        "App Downloads",
                        "Store Visits"
                      ].map(goalOption => {
                        const currentGoals = client.marketingGoal?.goals || [];
                        const isChecked = currentGoals.includes(goalOption);
                        return (
                          <label
                            key={goalOption}
                            className={`p-3 border rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-2.5 transition-colors select-none ${
                              isChecked
                                ? "bg-indigo-500/10 border-indigo-500/35 text-indigo-600 dark:text-indigo-400"
                                : "bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const nextGoals = isChecked
                                  ? currentGoals.filter(g => g !== goalOption)
                                  : [...currentGoals, goalOption];
                                handleGoalChange(nextGoals);
                              }}
                              className="hidden"
                            />
                            <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center transition-all ${
                              isChecked ? "bg-indigo-500 border-indigo-500 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                            }`}>
                              {isChecked && <Check className="h-3 w-3" />}
                            </div>
                            {goalOption}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("monthlyBudget")}</label>
                      <input
                        type="text"
                        name="monthlyBudget"
                        value={client.marketingGoal?.monthlyBudget || ""}
                        onChange={handleGoalFieldsChange}
                        placeholder="e.g. $5,000 - $10,000"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("targetCountries")}</label>
                      <input
                        type="text"
                        placeholder="Saudi Arabia, UAE (comma separated)"
                        value={client.marketingGoal?.targetCountries?.join(", ") || ""}
                        onChange={e => {
                          const countriesArr = e.target.value.split(",").map(c => c.trim()).filter(Boolean);
                          handleGoalArrayChange("targetCountries", countriesArr);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("languages")}</label>
                      <input
                        type="text"
                        placeholder="Arabic, English (comma separated)"
                        value={client.marketingGoal?.languages?.join(", ") || ""}
                        onChange={e => {
                          const langArr = e.target.value.split(",").map(l => l.trim()).filter(Boolean);
                          handleGoalArrayChange("languages", langArr);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("kpis")}</label>
                      <textarea
                        name="kpis"
                        rows={2}
                        value={client.marketingGoal?.kpis || ""}
                        onChange={handleGoalFieldsChange}
                        placeholder="e.g. Cost per Conversion under $10, Reach 500k customers"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">{t("expectedResults")}</label>
                      <textarea
                        name="expectedResults"
                        rows={2}
                        value={client.marketingGoal?.expectedResults || ""}
                        onChange={handleGoalFieldsChange}
                        placeholder="e.g. 500 new monthly sales orders"
                        className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 9: Competitors */}
              {activeStep === 8 && (
                <div className="space-y-6">
                  {/* Connected lists */}
                  {competitors.length > 0 && (
                    <div className="space-y-3">
                      {competitors.map(comp => (
                        <div key={comp.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-[#0f172a]/20 relative">
                          <button
                            onClick={() => handleDeleteCompetitor(comp.id)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          
                          <div className="space-y-1.5">
                            <h4 className="font-bold text-base tracking-tight">{comp.name}</h4>
                            {comp.website && <p className="text-xs text-slate-400">{comp.website}</p>}
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-2.5 border-t border-slate-150 dark:border-slate-850 text-xs">
                              <div>
                                <span className="font-bold text-emerald-500 uppercase tracking-widest text-[9px]">Strengths:</span>
                                <p className="text-slate-600 dark:text-slate-450 mt-0.5">{comp.strengths || "Not specified"}</p>
                              </div>
                              <div>
                                <span className="font-bold text-rose-500 uppercase tracking-widest text-[9px]">Weaknesses:</span>
                                <p className="text-slate-600 dark:text-slate-450 mt-0.5">{comp.weaknesses || "Not specified"}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add competitor card */}
                  <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider">{t("addCompetitor")}</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">Competitor Name *</label>
                        <input
                          type="text"
                          value={newCompetitor.name || ""}
                          onChange={e => setNewCompetitor(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">Website URL</label>
                        <input
                          type="url"
                          value={newCompetitor.website || ""}
                          onChange={e => setNewCompetitor(prev => ({ ...prev, website: e.target.value }))}
                          placeholder="https://competitor.com"
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400">{t("competitorStrengths")}</label>
                        <textarea
                          rows={2}
                          value={newCompetitor.strengths || ""}
                          onChange={e => setNewCompetitor(prev => ({ ...prev, strengths: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400">{t("competitorWeaknesses")}</label>
                        <textarea
                          rows={2}
                          value={newCompetitor.weaknesses || ""}
                          onChange={e => setNewCompetitor(prev => ({ ...prev, weaknesses: e.target.value }))}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleAddCompetitor}
                      disabled={!newCompetitor.name}
                      className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 disabled:opacity-50 text-xs font-bold rounded-lg flex items-center gap-1 transition-all"
                    >
                      <Plus className="h-4 w-4" />
                      Add to List
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 10: Notes & Final Review */}
              {activeStep === 9 && (
                <div className="space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">{t("anythingElse")}</label>
                    <textarea
                      rows={5}
                      value={client.notes || ""}
                      onChange={handleGeneralNotesChange}
                      placeholder="Add any specific details, campaign start timelines, expectations, or billing questions..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm transition-colors focus:outline-none focus:ring-1 focus:ring-slate-400 resize-y"
                    />
                  </div>

                  {/* Summary List Review */}
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Onboarding Checklist Summary</h3>
                    
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                      {sections.map((sec, idx) => {
                        const stepStatus = getStepStatus(idx);
                        return (
                          <div key={sec.name} className="flex items-center justify-between text-xs py-1.5">
                            <span className="font-semibold text-slate-500">{t(sec.titleKey)}</span>
                            {stepStatus === "complete" ? (
                              <span className="text-emerald-500 font-bold flex items-center gap-1">
                                <Check className="h-3.5 w-3.5" /> Checked
                              </span>
                            ) : (
                              <span className="text-slate-400 flex items-center gap-1">
                                Missing Information
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Footer Navigation Bar */}
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => {
                  if (activeStep > 0) setActiveStep(activeStep - 1);
                }}
                disabled={activeStep === 0}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-900 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <ChevronLeft className={`h-4.5 w-4.5 ${language === "ar" ? "rotate-180" : ""}`} />
                {t("back")}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveStep(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  Dashboard Checklist
                </button>

                {activeStep < 9 ? (
                  <button
                    onClick={() => setActiveStep(activeStep + 1)}
                    className="px-5 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-950 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                  >
                    {t("continue")}
                    <ChevronRight className={`h-4.5 w-4.5 ${language === "ar" ? "rotate-180" : ""}`} />
                  </button>
                ) : (
                  client.status !== "ACTIVE" && (
                    <button
                      onClick={handleFinalSubmit}
                      className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-500 shadow-md transition-all"
                    >
                      {t("submitOnboarding")}
                    </button>
                  )
                )}
              </div>
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
