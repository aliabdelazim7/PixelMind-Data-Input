"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/components/LanguageContext";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ProductModal } from "@/components/modals/ProductModal";
import { SocialModal } from "@/components/modals/SocialModal";
import { TeamModal } from "@/components/modals/TeamModal";
import { ClientData, Product, SocialAccount, TeamMember, CreativeAsset } from "@/lib/mockDb";
import {
  ShoppingBag,
  Share2,
  Users,
  Upload,
  Trash2,
  Edit,
  Sparkles,
  CheckCircle,
  FileText,
  Loader2,
  Plus,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { t, language } = useLanguage();
  const isRtl = language === "ar";

  // Data States
  const [client, setClient] = useState<ClientData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{ visible: boolean; text: string }>({ visible: false, text: "" });

  // Setup Session States
  const [setupCompanyName, setSetupCompanyName] = useState("");
  const [setupSheetLink, setSetupSheetLink] = useState("");
  const [setupSubmitting, setSetupSubmitting] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Modal visibility states
  const [isProductOpen, setIsProductOpen] = useState(false);
  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const [isTeamOpen, setIsTeamOpen] = useState(false);

  // Edit item targets
  const [editProduct, setEditProduct] = useState<any>(null);
  const [editSocial, setEditSocial] = useState<any>(null);
  const [editTeam, setEditTeam] = useState<any>(null);

  // File Upload drag states
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Load client data from localStorage if session exists
  useEffect(() => {
    async function loadData() {
      const storedId = localStorage.getItem("pixelmind_client_id");
      if (!storedId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/clients/${storedId}`);
        if (res.ok) {
          const data = await res.json();
          setClient(data);
        } else {
          localStorage.removeItem("pixelmind_client_id");
        }
      } catch (error) {
        console.error("Failed to load client data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupCompanyName || !setupSheetLink) return;

    setSetupSubmitting(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: setupCompanyName,
          sheetLink: setupSheetLink,
          email: `client-${Date.now()}@pixelmind.ai`
        })
      });

      if (res.ok) {
        const newClient = await res.json();
        localStorage.setItem("pixelmind_client_id", newClient.id);
        setClient(newClient);
      }
    } catch (err) {
      console.error("Setup failed:", err);
    } finally {
      setSetupSubmitting(false);
    }
  };

  const handleResetSession = () => {
    localStorage.removeItem("pixelmind_client_id");
    setClient(null);
    setSetupCompanyName("");
    setSetupSheetLink("");
  };

  // Show auto-save toast alert
  const triggerToast = () => {
    const text = isRtl ? "✅ تم الحفظ بنجاح." : "✅ Saved successfully.";
    setToast({ visible: true, text });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 2500);
  };

  // PUT updates to API
  const saveClientData = async (updatedFields: Partial<ClientData>) => {
    if (!client) return;
    try {
      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        const data = await res.json();
        setClient(data);
        triggerToast();
      }
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  // Product Actions
  const handleSaveProduct = async (prodData: any) => {
    if (!client) return;
    let updatedProducts = [...client.products];

    const mappedProduct: Product = {
      id: prodData.id || `prod-${Date.now()}`,
      name: prodData.name,
      description: prodData.description || "",
      price: prodData.price || "0",
      category: prodData.category || "General",
      images: prodData.imageUrl ? [prodData.imageUrl] : [],
      barcode: prodData.code || prodData.barcode || "",
      unit: prodData.unit || "قطعة",
      stock: prodData.stock || "0",
      cost: prodData.cost || "0",
    };

    if (prodData.id) {
      // Edit mode
      updatedProducts = updatedProducts.map(p => p.id === prodData.id ? mappedProduct : p);
    } else {
      // Add mode
      updatedProducts.push(mappedProduct);
    }

    saveClientData({ products: updatedProducts });

    // Sync to Google Sheets
    if (client.sheetLink) {
      try {
        if (client.sheetLink.includes("script.google.com") || client.sheetLink.startsWith("http")) {
          fetch(client.sheetLink, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              timestamp: new Date().toLocaleDateString("ar-EG") + " " + new Date().toLocaleTimeString("ar-EG"),
              clientName: client.companyName,
              name: mappedProduct.name,
              barcode: mappedProduct.barcode || "",
              unit: mappedProduct.unit || "قطعة",
              price: mappedProduct.price || "0",
              stock: mappedProduct.stock || "0",
              cost: mappedProduct.cost || "0",
              category: mappedProduct.category || "عام",
            })
          }).catch(e => console.log("Direct Google Apps Script sync issue:", e));
        }

        fetch(`/api/clients/${client.id}/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(mappedProduct)
        }).catch(e => console.log("Backend products API sync issue:", e));
      } catch (err) {
        console.error("Sheets sync trigger failed:", err);
      }
    }

    setEditProduct(null);
  };

  const handleDeleteProduct = (prodId: string) => {
    if (!client) return;
    const updatedProducts = client.products.filter(p => p.id !== prodId);
    saveClientData({ products: updatedProducts });
  };

  // Social Actions
  const handleSaveSocial = (socialData: any) => {
    if (!client) return;
    let updatedSocials = [...client.socialAccounts];

    if (socialData.id) {
      updatedSocials = updatedSocials.map(s => s.id === socialData.id ? socialData : s);
    } else {
      const newSoc: SocialAccount = {
        ...socialData,
        id: `soc-${Date.now()}`,
        passwordEncrypted: "******"
      };
      updatedSocials.push(newSoc);
    }

    saveClientData({ socialAccounts: updatedSocials });
    setEditSocial(null);
  };

  const handleDeleteSocial = (socId: string) => {
    if (!client) return;
    const updatedSocials = client.socialAccounts.filter(s => s.id !== socId);
    saveClientData({ socialAccounts: updatedSocials });
  };

  // Team Actions
  const handleSaveTeam = (teamData: any) => {
    if (!client) return;
    let updatedTeam = [...client.teamMembers];

    if (teamData.id) {
      updatedTeam = updatedTeam.map(tMember => tMember.id === teamData.id ? teamData : tMember);
    } else {
      const newTeamMember: TeamMember = {
        ...teamData,
        id: `team-${Date.now()}`,
        preferredContact: "Email"
      };
      updatedTeam.push(newTeamMember);
    }

    saveClientData({ teamMembers: updatedTeam });
    setEditTeam(null);
  };

  const handleDeleteTeam = (teamId: string) => {
    if (!client) return;
    const updatedTeam = client.teamMembers.filter(tMember => tMember.id !== teamId);
    saveClientData({ teamMembers: updatedTeam });
  };

  // Drag and Drop Files Actions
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
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    if (!client) return;
    setUploadProgress(15);

    const progressTimer = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 15;
        if (prev >= 90) {
          clearInterval(progressTimer);
          return 90;
        }
        return prev + 25;
      });
    }, 200);

    try {
      const response = await fetch(`/api/clients/${client.id}/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          fileSize: file.size,
          fileType: file.type || "application/octet-stream",
          folder: "General"
        })
      });

      if (response.ok) {
        const newAsset: CreativeAsset = await response.json();
        clearInterval(progressTimer);
        setUploadProgress(100);

        setClient(prev => {
          if (!prev) return null;
          return {
            ...prev,
            creativeAssets: [...prev.creativeAssets, newAsset]
          };
        });

        triggerToast();
        setTimeout(() => setUploadProgress(null), 800);
      }
    } catch (error) {
      console.error("Upload error:", error);
      setUploadProgress(null);
    }
  };

  const handleDeleteFile = (fileId: string) => {
    if (!client) return;
    const updatedAssets = client.creativeAssets.filter(a => a.id !== fileId);
    saveClientData({ creativeAssets: updatedAssets });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#f8fafc]">
        <Loader2 className="h-8 w-8 text-sky-600 animate-spin" />
        <p className="mt-3 text-slate-500 text-xs font-semibold">{isRtl ? "جاري فتح بوابة البيانات..." : "Opening portal..."}</p>
      </div>
    );
  }

  // Render Setup screen if no client session exists
  if (!client) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#f8fafc] px-4 text-right" dir="rtl">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-100 shadow-xl flex flex-col gap-6"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <img src="/logo.png" alt="PixelMind Logo" className="h-14 w-14 object-contain rounded-xl" />
            <h1 className="text-xl font-black text-slate-900 mt-2">PixelMind Data-Input</h1>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              مرحبًا بك 👋 يرجى إدخال اسم الشركة ورابط Google Sheet الخاص بك لبدء إدخال البيانات ومزامنتها تلقائيًا.
            </p>
          </div>

          <form onSubmit={handleSetupSubmit} className="space-y-4 text-right">
            {/* Company Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">اسم الشركة / العميل *</label>
              <input
                type="text"
                required
                value={setupCompanyName}
                onChange={e => setSetupCompanyName(e.target.value)}
                placeholder="مثال: شركة النور للتجارة"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right"
              />
            </div>

            {/* Google Sheets Link */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 block">رابط Google Sheet الخاص بك *</label>
                <button
                  type="button"
                  onClick={() => setIsHelpOpen(true)}
                  className="text-[10px] font-bold text-sky-600 hover:underline flex items-center gap-1"
                >
                  <span>⚡ كود الربط التلقائي في 30 ثانية</span>
                </button>
              </div>
              <input
                type="url"
                required
                value={setupSheetLink}
                onChange={e => setSetupSheetLink(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/... أو رابط Web App"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={setupSubmitting || !setupCompanyName || !setupSheetLink}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 mt-2"
            >
              {setupSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>ابدأ تعبئة البيانات 🚀</span>
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#f8fafc] text-slate-800" dir={isRtl ? "rtl" : "ltr"}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="PixelMind Logo"
            className="h-8 w-8 object-contain rounded-lg select-none"
          />
          <span className="font-extrabold tracking-tight text-slate-900 text-sm">
            PixelMind
          </span>
          <span className="h-4 w-[1px] bg-slate-200 mx-1.5" />
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700">
            {client.companyName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {client.sheetLink && (
            <a
              href={client.sheetLink}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 hover:text-emerald-500 bg-emerald-50 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <span>🔗</span>
              <span>{isRtl ? "جدول Google Sheet النشط" : "Active Sheet"}</span>
            </a>
          )}
          <button
            onClick={handleResetSession}
            className="text-[10px] font-bold text-rose-500 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-100 transition-colors"
          >
            {isRtl ? "تغيير الشيت" : "Change Sheet"}
          </button>
          <div className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 font-semibold uppercase tracking-widest pl-2">
            <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <LanguageToggle />
        </div>
      </header>

      {/* Main Form Body */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 sm:px-6 space-y-12">
        
        {/* Welcome Greeting Banner */}
        <section className="text-center space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-sky-600 text-xl shadow-sm border border-sky-100 select-none">
            👋
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800">
            {isRtl ? "مرحبًا بك" : "Welcome"}
          </h1>
          <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-sm mx-auto">
            {isRtl
              ? "من فضلك أدخل البيانات المطلوبة، ولن يستغرق ذلك أكثر من عدة دقائق."
              : "Please enter the requested onboarding details. This will only take a couple of minutes."}
          </p>
        </section>

        {/* SECTION 1: PRODUCTS */}
        <section className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <span>📦</span>
              <span>{isRtl ? "المنتجات" : "Products"}</span>
            </h3>
            
            <button
              onClick={() => {
                setEditProduct(null);
                setIsProductOpen(true);
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isRtl ? "إضافة منتج" : "Add Product"}</span>
            </button>
          </div>

          {/* Cards Grid */}
          {client.products.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 italic">
              {isRtl ? "لم يتم إضافة أي منتجات بعد." : "No products listed yet."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {client.products.map(prod => (
                  <motion.div
                    key={prod.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-4 border border-slate-100 bg-[#f8fafc]/50 rounded-xl flex flex-col justify-between space-y-3 relative group hover:border-slate-200 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-sky-50 text-sky-700 uppercase tracking-widest">
                          {prod.category || "General"}
                        </span>
                        
                        {/* Edit / Delete overlay buttons */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditProduct({
                                id: prod.id,
                                name: prod.name,
                                code: prod.barcode || "",
                                category: prod.category || "ألبان وأجبان",
                                price: prod.price || "0",
                                description: prod.description || "",
                                unit: prod.unit || "قطعة",
                                stock: prod.stock || "0",
                                cost: prod.cost || "0",
                                imageUrl: prod.images?.[0] || ""
                              });
                              setIsProductOpen(true);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-655 hover:bg-slate-100 rounded transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-55 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-bold text-sm tracking-tight text-slate-800">{prod.name}</h4>
                      
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-500 font-semibold pt-1">
                        {prod.barcode && (
                          <span className="col-span-2">{isRtl ? "الباركود:" : "Barcode:"} <strong className="font-mono text-slate-700">{prod.barcode}</strong></span>
                        )}
                        {prod.unit && (
                          <span>{isRtl ? "الوحدة:" : "Unit:"} <strong className="text-slate-700">{prod.unit}</strong></span>
                        )}
                        {prod.stock && (
                          <span>{isRtl ? "المخزون:" : "Stock:"} <strong className="text-slate-700">{prod.stock} {prod.unit || "قطعة"}</strong></span>
                        )}
                        {prod.cost && prod.cost !== "0" && (
                          <span className="col-span-2">{isRtl ? "تكلفة الشراء:" : "Cost:"} <strong className="text-slate-700">{prod.cost}</strong></span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-400">{isRtl ? "سعر البيع:" : "Price:"}</span>
                      <span className="text-emerald-600 font-extrabold">{prod.price || "-"}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* SECTION 2: SOCIAL MEDIA */}
        <section className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <span>🔗</span>
              <span>{isRtl ? "وسائل التواصل" : "Social Media"}</span>
            </h3>
            
            <button
              onClick={() => {
                setEditSocial(null);
                setIsSocialOpen(true);
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isRtl ? "إضافة حساب" : "Add Account"}</span>
            </button>
          </div>

          {client.socialAccounts.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 italic">
              {isRtl ? "لم يتم إضافة أي حسابات بعد." : "No social accounts listed yet."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {client.socialAccounts.map(soc => (
                  <motion.div
                    key={soc.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-4 border border-slate-100 bg-[#f8fafc]/50 rounded-xl flex items-center justify-between relative group hover:border-slate-200 transition-colors"
                  >
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-bold text-sky-600 tracking-wider">{soc.platform}</span>
                      <h4 className="font-bold text-sm text-slate-700">{soc.username}</h4>
                      <a
                        href={soc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-slate-400 hover:underline block truncate max-w-[150px]"
                      >
                        {soc.url}
                      </a>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditSocial({
                            id: soc.id,
                            platform: soc.platform,
                            url: soc.url,
                            username: soc.username
                          });
                          setIsSocialOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded transition-colors"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSocial(soc.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* SECTION 3: TEAM MEMBERS */}
        <section className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-50 pb-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <span>👥</span>
              <span>{isRtl ? "أعضاء الفريق" : "Team Members"}</span>
            </h3>
            
            <button
              onClick={() => {
                setEditTeam(null);
                setIsTeamOpen(true);
              }}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isRtl ? "إضافة شخص" : "Add Person"}</span>
            </button>
          </div>

          {client.teamMembers.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 italic">
              {isRtl ? "لم يتم إضافة أي أشخاص بعد." : "No team members listed yet."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {client.teamMembers.map(tMember => (
                  <motion.div
                    key={tMember.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-4 border border-slate-100 bg-[#f8fafc]/50 rounded-xl flex flex-col justify-between space-y-3 relative group hover:border-slate-200 transition-colors text-right"
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="px-2 py-0.5 rounded text-[8px] font-bold bg-slate-100 text-slate-550 uppercase">
                          {tMember.position}
                        </span>
                        
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditTeam({
                                id: tMember.id,
                                name: tMember.name,
                                position: tMember.position,
                                phone: tMember.phone,
                                email: tMember.email
                              });
                              setIsTeamOpen(true);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded transition-colors"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteTeam(tMember.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-colors"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-bold text-sm text-slate-700">{tMember.name}</h4>
                      <p className="text-[10px] text-slate-400">{tMember.email}</p>
                      {tMember.phone && <p className="text-[10px] text-slate-400">{tMember.phone}</p>}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>

        {/* SECTION 4: FILE UPLOAD */}
        <section className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-6">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <span>📁</span>
              <span>{isRtl ? "رفع الملفات" : "Files Upload"}</span>
            </h3>
          </div>

          {/* Uploader container */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-upload-explorer")?.click()}
            className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[140px] ${
              dragActive ? "border-sky-500 bg-sky-50/30" : "border-slate-350 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300"
            }`}
          >
            <input
              type="file"
              id="file-upload-explorer"
              onChange={handleFileInput}
              className="hidden"
            />
            <Upload className="h-7 w-7 text-slate-400 mb-2.5" />
            <p className="text-xs font-bold text-slate-700">{isRtl ? "اسحب الملف وأفلته هنا" : "Drag & drop files here"}</p>
            <p className="text-[10px] text-slate-400 mt-1">{isRtl ? "أو اضغط لاختيار ملف من جهازك" : "or click to select file"}</p>

            {/* Uploading progress bar */}
            {uploadProgress !== null && (
              <div className="w-full max-w-xs mt-4">
                <div className="flex items-center justify-between text-[10px] font-bold mb-1 text-sky-600">
                  <span>{isRtl ? "جاري الرفع..." : "Uploading..."}</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-sky-500 h-1.5 transition-all duration-200 rounded-full"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Files List */}
          {client.creativeAssets.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">
                {isRtl ? "الملفات المرفوعة" : "Uploaded Files"}
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-[#f8fafc]/30">
                {client.creativeAssets.map(file => (
                  <div key={file.id} className="p-3 flex items-center justify-between bg-white/50 text-xs">
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4.5 w-4.5 text-sky-550 shrink-0" />
                      <div className="text-right">
                        <span className="font-semibold text-slate-750 block truncate max-w-[180px] sm:max-w-[300px]">
                          {file.name}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="p-1 text-slate-450 hover:text-rose-500 hover:bg-rose-50 rounded transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

      </main>

      {/* Popups & Modals */}
      <ProductModal
        isOpen={isProductOpen}
        onClose={() => {
          setIsProductOpen(false);
          setEditProduct(null);
        }}
        onSave={handleSaveProduct}
        initialData={editProduct}
      />

      <SocialModal
        isOpen={isSocialOpen}
        onClose={() => {
          setIsSocialOpen(false);
          setEditSocial(null);
        }}
        onSave={handleSaveSocial}
        initialData={editSocial}
      />

      <TeamModal
        isOpen={isTeamOpen}
        onClose={() => {
          setIsTeamOpen(false);
          setEditTeam(null);
        }}
        onSave={handleSaveTeam}
        initialData={editTeam}
      />

      {/* Floating Success Toast Alert */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="fixed bottom-6 left-6 z-50 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 border border-slate-800"
            dir={isRtl ? "rtl" : "ltr"}
          >
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Google Apps Script Integration Help Modal */}
      <AnimatePresence>
        {isHelpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHelpOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl z-10 border border-slate-100 flex flex-col gap-4 text-right"
              dir="rtl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>⚡</span>
                  <span>ربط التغذية المباشرة مع Google Sheets</span>
                </h3>
                <button onClick={() => setIsHelpOpen(false)} className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <p className="font-semibold text-slate-800">
                  لكي يظهر كل منتج تحفظه داخل شيت جوجل الخاص بك في نفس اللحظة تلقائياً:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 font-medium">
                  <li>افتح جدول Google Sheet الخاص بك.</li>
                  <li>من القائمة العلوية: اختر <strong className="text-slate-800">إضافات (Extensions)</strong> ➔ <strong className="text-slate-800">Apps Script</strong>.</li>
                  <li>امسح أي كود هناك، والصق الكود التالي:</li>
                </ol>

                <div className="relative bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto text-left" dir="ltr">
                  <pre>{`function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    data.timestamp,
    data.clientName,
    data.name,
    data.barcode,
    data.unit,
    data.price,
    data.stock,
    data.cost,
    data.category
  ]);
  return ContentService.createTextOutput("Success");
}`}</pre>
                </div>

                <ol start={4} className="list-decimal list-inside space-y-1.5 font-medium">
                  <li>اضغط <strong className="text-slate-800">نشر (Deploy)</strong> ➔ <strong className="text-slate-800">تطبيق ويب جديد (New deployment)</strong>.</li>
                  <li>اجعل الصلاحيات (Who has access): <strong className="text-emerald-600 font-bold">أي شخص (Anyone)</strong>.</li>
                  <li>انسخ رابط الـ Web App الناتج، وضعه في حقل "رابط Google Sheet" في هذا الموقع!</li>
                </ol>
              </div>

              <button
                onClick={() => setIsHelpOpen(false)}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs mt-2 transition-all shadow-md"
              >
                فهمت ذلك 👌
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
