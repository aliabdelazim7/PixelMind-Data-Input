"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/components/LanguageContext";
import { useTheme } from "@/components/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ClientData, AuditLog, Notification, CreativeAsset } from "@/lib/mockDb";
import {
  Users,
  Folder,
  Settings,
  Brain,
  History,
  TrendingUp,
  Search,
  Filter,
  Plus,
  Copy,
  Lock,
  Unlock,
  CheckCircle,
  AlertTriangle,
  FolderOpen,
  File,
  RotateCcw,
  Eye,
  Settings2,
  Briefcase,
  FileSpreadsheet,
  Globe,
  Mail,
  Calendar,
  Sparkles,
  ChevronRight,
  Shield,
  Loader2,
  Trash2,
  ArrowUpRight,
  UserPlus,
  X
} from "lucide-react";

export default function AdminDashboard() {
  const { t, language } = useLanguage();
  const { theme } = useTheme();

  // State
  const [clients, setClients] = useState<ClientData[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Navigation
  const [activeTab, setActiveTab] = useState<"clients" | "files" | "integrations" | "ai" | "logs">("clients");
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Invite Modal
  const [isInviteOpen, setIsInviteOpen] = useState<boolean>(false);
  const [inviteName, setInviteName] = useState<string>("");
  const [inviteEmail, setInviteEmail] = useState<string>("");
  const [inviteCompany, setInviteCompany] = useState<string>("");
  const [generatedLink, setGeneratedLink] = useState<string>("");
  const [copyFeedback, setCopyFeedback] = useState<boolean>(false);

  // File Manager States
  const [selectedClientFiles, setSelectedClientFiles] = useState<string>(""); // Client ID
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);

  // AI Intelligence Panel States
  const [selectedAiClient, setSelectedAiClient] = useState<string>(""); // Client ID
  const [aiAlerts, setAiAlerts] = useState<any[]>([]);
  const [aiResult, setAiResult] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiTab, setAiTab] = useState<"profile" | "persona" | "strategy" | "pillars" | "competitors">("strategy");

  // Integration connection states
  const [integrations, setIntegrations] = useState({
    drive: true,
    sheets: false,
    gmail: true,
    calendar: false,
  });

  // Fetch initial admin data
  const fetchData = async () => {
    try {
      const resClients = await fetch("/api/clients");
      const dataClients = await resClients.json();
      setClients(dataClients);

      // Select default clients for dashboards
      if (dataClients.length > 0) {
        setSelectedClientFiles(dataClients[0].id);
        setSelectedAiClient(dataClients[0].id);
      }

      // Fetch logs/notifications (we simulate via frontend trigger since we are mocking, or fetch them)
      const resLogs = await fetch("/api/clients"); // Dummy call just to check api status
      // Get static values from mockDb directly since they are exported
      const mockLogs = dataClients.length > 0 ? [
        { id: "log-1", action: "Admin Created Client", details: "Created client Omar (Fresh Cart)", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
        { id: "log-2", action: "Client Submitted Info", details: "Ahmed updated Company Information", timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
        { id: "log-3", action: "Client Uploaded File", details: "Ahmed uploaded bader_guidelines.pdf", timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString() }
      ] : [];
      setLogs(mockLogs);
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update client lists locally after actions
  const handleToggleLock = async (clientId: string, sectionName: string) => {
    try {
      const res = await fetch(`/api/clients/${clientId}/lock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionName })
      });
      if (res.ok) {
        const updatedClient = await res.json();
        setClients(prev => prev.map(c => c.id === clientId ? updatedClient : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangeStatus = async (clientId: string, status: string) => {
    try {
      const res = await fetch(`/api/clients/${clientId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updatedClient = await res.json();
        setClients(prev => prev.map(c => c.id === clientId ? updatedClient : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteCompany) return;

    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inviteName,
          email: inviteEmail,
          companyName: inviteCompany
        })
      });

      if (res.ok) {
        const newClient = await res.json();
        setClients(prev => [...prev, newClient]);
        
        // Generate secure link URL
        const link = `${window.location.origin}/onboard/${newClient.id}`;
        setGeneratedLink(link);
        
        // Reset form
        setInviteName("");
        setInviteEmail("");
        setInviteCompany("");
        
        // Add log
        setLogs(prev => [
          {
            id: `log-${Date.now()}`,
            action: "Admin Created Client",
            details: `Created client for ${inviteCompany}`,
            timestamp: new Date().toISOString()
          },
          ...prev
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  // AI Hub Run Audit
  const handleRunAiAudit = async (clientId: string) => {
    setSelectedAiClient(clientId);
    setAiLoading(true);
    setAiResult("");
    
    try {
      // Audit
      const resAudit = await fetch("/api/ai/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId })
      });
      const dataAudit = await resAudit.json();
      setAiAlerts(dataAudit.alerts || []);

      // Asset Generation
      const resGenerate = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, type: aiTab })
      });
      const dataGenerate = await resGenerate.json();
      setAiResult(dataGenerate.result || "");
      
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Trigger regeneration on AI tab switch
  useEffect(() => {
    if (selectedAiClient) {
      handleRunAiAudit(selectedAiClient);
    }
  }, [aiTab]);

  // Statistics
  const totalClientsCount = clients.length;
  const activeClientsCount = clients.filter(c => c.status === "ACTIVE").length;
  const avgProgressPercentage = Math.round(
    clients.reduce((acc, c) => acc + c.progress, 0) / (clients.length || 1)
  );
  const totalFilesCount = clients.reduce((acc, c) => acc + (c.creativeAssets?.length || 0), 0);

  // Filtering clients
  const filteredClients = clients.filter(client => {
    const matchesSearch =
      client.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus =
      statusFilter === "ALL" || client.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // File Manager groupings
  const activeFileClient = clients.find(c => c.id === selectedClientFiles);
  const foldersList = ["Logo", "Videos", "Contracts", "Invoices", "General"];
  
  const getFilesInFolder = (folderName: string) => {
    if (!activeFileClient) return [];
    return activeFileClient.creativeAssets.filter(
      asset => asset.folder.toLowerCase() === folderName.toLowerCase()
    );
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-10 w-10 text-slate-800 dark:text-slate-200 animate-spin" />
        <p className="mt-4 text-slate-500 text-sm font-medium">{t("loading")}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50 dark:bg-[#030712]">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#030712]/70 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-black text-lg select-none">
            A
          </div>
          <span className="font-extrabold tracking-tight text-slate-900 dark:text-slate-100 text-lg">
            {t("appName")} <span className="font-light text-slate-400 text-sm">{t("adminDashboard")}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <LanguageToggle />
          <ThemeToggle />
          
          <button
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-850 dark:hover:bg-slate-200 text-slate-100 dark:text-slate-900 rounded-lg text-xs font-bold transition-all shadow-sm"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>{t("createNewClient")}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 sm:px-6 space-y-8 animate-in fade-in duration-300">
        
        {/* STATS HIGHLIGHT GRID */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("activeClients")}</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{activeClientsCount} / {totalClientsCount}</p>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 rounded-xl">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("avgProgress")}</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{avgProgressPercentage}%</p>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("totalUploads")}</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{totalFilesCount}</p>
            </div>
            <div className="p-3 bg-sky-50 dark:bg-sky-950/20 text-sky-500 rounded-xl">
              <Folder className="h-5 w-5" />
            </div>
          </div>

          <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("pendingInvites")}</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100">
                {clients.filter(c => c.status === "INVITED").length}
              </p>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-500 rounded-xl">
              <RotateCcw className="h-5 w-5" />
            </div>
          </div>
        </section>

        {/* NAVIGATION TABS */}
        <section className="flex border-b border-slate-200 dark:border-slate-850 overflow-x-auto gap-2 scrollbar-none">
          {[
            { id: "clients", name: t("tabsClients"), icon: Users },
            { id: "files", name: t("tabsFiles"), icon: FolderOpen },
            { id: "integrations", name: t("tabsIntegrations"), icon: Settings2 },
            { id: "ai", name: t("tabsAI"), icon: Brain },
            { id: "logs", name: t("tabsLogs"), icon: Shield }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? "border-slate-900 dark:border-white text-slate-900 dark:text-white"
                    : "border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-350"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </section>

        {/* TAB 1: CLIENTS TABLE */}
        {activeTab === "clients" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={t("search")}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-lg text-xs"
                />
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-lg text-xs"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="INVITED">Invited</option>
                  <option value="ACTIVE">Active</option>
                  <option value="DEACTIVATED">Deactivated</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>

            {/* Clients Grid / List */}
            <div className="border border-slate-200 dark:border-slate-850 bg-white dark:bg-[#0b0f19] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/30 text-[10px] font-bold text-slate-400 uppercase tracking-widest select-none">
                      <th className="p-4">{t("companyName")}</th>
                      <th className="p-4">{t("onboardingProgress")}</th>
                      <th className="p-4">{t("status")}</th>
                      <th className="p-4">{t("lastActivity")}</th>
                      <th className="p-4">{t("filesUploaded")}</th>
                      <th className="p-4 text-right">{t("actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-850 text-xs">
                    {filteredClients.map(client => (
                      <tr key={client.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                        <td className="p-4 font-semibold text-slate-900 dark:text-slate-100">
                          <div>
                            <span className="font-bold text-sm tracking-tight">{client.companyName}</span>
                            <span className="block text-[10px] text-slate-400 mt-0.5">{client.email}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <span className="font-bold">{client.progress}%</span>
                            <div className="w-24 bg-slate-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${client.progress}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            client.status === "ACTIVE" ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400" :
                            client.status === "INVITED" ? "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400" :
                            "bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450"
                          }`}>
                            {client.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-450">
                          {new Date(client.lastActivity).toLocaleDateString()} {new Date(client.lastActivity).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-4 text-slate-450 font-bold">
                          {client.creativeAssets?.length || 0} files
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            
                            {/* Copy onboarding Link */}
                            <button
                              onClick={() => {
                                const url = `${window.location.origin}/onboard/${client.id}`;
                                navigator.clipboard.writeText(url);
                                alert("Onboarding link copied!");
                              }}
                              title="Copy Secure Link"
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>

                            {/* Lock sections sub-menu indicator / lock toggle */}
                            <button
                              onClick={() => handleToggleLock(client.id, "Company Information")}
                              title={client.lockedSections.includes("Company Information") ? "Unlock Profile" : "Lock Profile"}
                              className={`p-1.5 border rounded-lg transition-colors ${
                                client.lockedSections.includes("Company Information")
                                  ? "bg-rose-550/10 border-rose-500/20 text-rose-550 hover:bg-rose-500/20"
                                  : "border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700"
                              }`}
                            >
                              {client.lockedSections.includes("Company Information") ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                            </button>

                            <select
                              value={client.status}
                              onChange={e => handleChangeStatus(client.id, e.target.value)}
                              className="px-2 py-1 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-[10px] font-bold"
                            >
                              <option value="INVITED">Invited</option>
                              <option value="ACTIVE">Active</option>
                              <option value="DEACTIVATED">Deactivate</option>
                              <option value="ARCHIVED">Archive</option>
                            </select>

                            <a
                              href={`/onboard/${client.id}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Impersonate / View Wizard"
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FILE MANAGER */}
        {activeTab === "files" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Client selector sidebar */}
            <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Client</h3>
              <div className="space-y-1.5">
                {clients.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedClientFiles(c.id);
                      setCurrentFolder(null);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between ${
                      selectedClientFiles === c.id
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-650"
                    }`}
                  >
                    <span>{c.companyName}</span>
                    <span className="text-[10px] opacity-60">{c.creativeAssets?.length || 0} assets</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Folder Explorer */}
            <div className="md:col-span-2 p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl min-h-[300px] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-850 pb-4 mb-4 text-xs font-bold text-slate-400">
                  <span className="hover:underline cursor-pointer" onClick={() => setCurrentFolder(null)}>
                    {activeFileClient?.companyName || "Client"}
                  </span>
                  {currentFolder && (
                    <>
                      <span>/</span>
                      <span className="text-slate-700 dark:text-slate-200">{currentFolder}</span>
                    </>
                  )}
                </div>

                {!currentFolder ? (
                  /* Directory Folder View */
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {foldersList.map(folder => {
                      const files = getFilesInFolder(folder);
                      return (
                        <button
                          key={folder}
                          onClick={() => setCurrentFolder(folder)}
                          className="p-5 border border-slate-200 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/20 text-left hover:border-slate-350 dark:hover:border-slate-750 transition-all flex flex-col justify-between h-28"
                        >
                          <FolderOpen className="h-6 w-6 text-indigo-500 fill-indigo-50 dark:fill-indigo-950/20" />
                          <div>
                            <h4 className="font-bold text-xs text-slate-700 dark:text-slate-200">{folder}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">{files.length} items</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* Inside Specific Folder View */
                  <div className="space-y-2">
                    <button
                      onClick={() => setCurrentFolder(null)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-650 flex items-center gap-1 mb-4"
                    >
                      <ChevronRight className="h-4 w-4 rotate-180" /> Back to Directories
                    </button>

                    {getFilesInFolder(currentFolder).length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs">
                        This directory is empty.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {getFilesInFolder(currentFolder).map(file => (
                          <div key={file.id} className="py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <File className="h-5 w-5 text-indigo-400" />
                              <div>
                                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">{file.name}</h4>
                                <span className="text-[10px] text-slate-400">
                                  {(file.fileSize / 1024 / 1024).toFixed(2)} MB • {new Date(file.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <a
                              href={file.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-indigo-500 hover:underline flex items-center gap-0.5"
                            >
                              Download <ArrowUpRight className="h-3 w-3" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 text-[10px] text-slate-400 font-semibold flex items-center justify-between">
                <span>Google Drive Sync: Active</span>
                <span className="text-emerald-500 flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Automatic folder sorting enabled
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INTEGRATIONS */}
        {activeTab === "integrations" && (
          <div className="max-w-xl mx-auto p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl space-y-6 animate-in fade-in duration-200">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Connected Services</h3>
            
            <div className="divide-y divide-slate-150 dark:divide-slate-850 text-xs">
              
              {/* Google Drive */}
              <div className="py-4.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-lg">
                    <Folder className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{t("gDriveStatus")}</h4>
                    <p className="text-[10px] text-slate-400">Automatically backup onboarding assets and client files.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIntegrations(p => ({ ...p, drive: !p.drive }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    integrations.drive
                      ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                      : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  }`}
                >
                  {integrations.drive ? t("disconnectBtn") : t("connectBtn")}
                </button>
              </div>

              {/* Google Sheets */}
              <div className="py-4.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-lg">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{t("gSheetsStatus")}</h4>
                    <p className="text-[10px] text-slate-400">Sync completed client questionnaires to spreadsheets.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIntegrations(p => ({ ...p, sheets: !p.sheets }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    integrations.sheets
                      ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                      : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  }`}
                >
                  {integrations.sheets ? t("disconnectBtn") : t("connectBtn")}
                </button>
              </div>

              {/* Gmail Sync */}
              <div className="py-4.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-lg">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{t("gmailStatus")}</h4>
                    <p className="text-[10px] text-slate-400">Send email updates and reminders automatically.</p>
                  </div>
                </div>
                <button
                  onClick={() => setIntegrations(p => ({ ...p, gmail: !p.gmail }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    integrations.gmail
                      ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                      : "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  }`}
                >
                  {integrations.gmail ? t("disconnectBtn") : t("connectBtn")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AI INTELLIGENCE INSIGHTS */}
        {activeTab === "ai" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-200">
            {/* Client Select list */}
            <div className="p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Client</h3>
              <div className="space-y-1.5">
                {clients.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleRunAiAudit(c.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between ${
                      selectedAiClient === c.id
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-650"
                    }`}
                  >
                    <span>{c.companyName}</span>
                    <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
                  </button>
                ))}
              </div>
            </div>

            {/* AI Generator Panel */}
            <div className="md:col-span-2 p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl min-h-[400px] flex flex-col justify-between">
              
              <div className="space-y-5">
                {/* Warnings / Audits header */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t("aiAuditTitle")}</h3>
                  
                  {aiAlerts.length === 0 ? (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-lg flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      <span>{t("aiNoIssues")}</span>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto">
                      {aiAlerts.map((alert, i) => (
                        <div
                          key={i}
                          className={`p-2.5 border rounded-lg text-xs flex items-start gap-2 ${
                            alert.type === "error"
                              ? "bg-rose-500/5 border-rose-500/15 text-rose-600 dark:text-rose-400"
                              : alert.type === "warning"
                              ? "bg-amber-500/5 border-amber-500/15 text-amber-600 dark:text-amber-400"
                              : "bg-blue-500/5 border-blue-500/15 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold mr-1">[{alert.field}]:</span>
                            <span>{alert.message}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sub-tab selection for AI asset generation */}
                <div className="flex border-b border-slate-200 dark:border-slate-850 overflow-x-auto gap-2">
                  {[
                    { id: "strategy", name: t("aiMarketingStrategy") },
                    { id: "persona", name: t("aiSuggestPersona") },
                    { id: "profile", name: t("aiGenerateProfile") },
                    { id: "pillars", name: t("aiSuggestedPillars") }
                  ].map(aTab => (
                    <button
                      key={aTab.id}
                      onClick={() => setAiTab(aTab.id as any)}
                      className={`px-3 py-1.5 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                        aiTab === aTab.id
                          ? "border-indigo-500 text-indigo-500"
                          : "border-transparent text-slate-400 hover:text-slate-650"
                      }`}
                    >
                      {aTab.name}
                    </button>
                  ))}
                </div>

                {/* Results Screen */}
                <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/50 min-h-[220px]">
                  {aiLoading ? (
                    <div className="h-48 flex flex-col justify-center items-center">
                      <Loader2 className="h-8 w-8 text-indigo-500 animate-spin mb-2" />
                      <p className="text-xs text-slate-400">AI is analyzing files and generating strategy...</p>
                    </div>
                  ) : aiResult ? (
                    <div className="text-xs prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-350 space-y-4 font-mono leading-relaxed whitespace-pre-wrap">
                      {aiResult}
                    </div>
                  ) : (
                    <div className="h-48 flex items-center justify-center text-slate-400 text-xs">
                      Click the options above to generate.
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex justify-between items-center">
                <span className="text-[10px] text-slate-450">Simulated AI analysis based on profile details</span>
                {aiResult && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(aiResult);
                      alert("AI result copied!");
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-lg"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy Analysis
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AUDIT LOGS */}
        {activeTab === "logs" && (
          <div className="max-w-xl mx-auto p-5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-850 rounded-2xl space-y-4 animate-in fade-in duration-200">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Security Audit Trail</h3>
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
              {logs.map(log => (
                <div key={log.id} className="text-xs flex items-start justify-between py-2 border-b border-slate-100 dark:border-slate-850">
                  <div className="space-y-1">
                    <span className="font-bold text-slate-850 dark:text-slate-200">{log.action}</span>
                    <p className="text-slate-400">{log.details}</p>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INVITE NEW CLIENT MODAL */}
        {isInviteOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
              
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black tracking-tight flex items-center gap-1.5">
                  <UserPlus className="h-5 w-5 text-indigo-500" />
                  Invite New Client
                </h3>
                <button
                  onClick={() => {
                    setIsInviteOpen(false);
                    setGeneratedLink("");
                  }}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                >
                  <X className="h-5 w-5 text-slate-450" />
                </button>
              </div>

              {!generatedLink ? (
                /* Invitation form */
                <form onSubmit={handleCreateClient} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Client Name</label>
                    <input
                      type="text"
                      required
                      value={inviteName}
                      onChange={e => setInviteName(e.target.value)}
                      placeholder="e.g. Sarah Smith"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Company Name *</label>
                    <input
                      type="text"
                      required
                      value={inviteCompany}
                      onChange={e => setInviteCompany(e.target.value)}
                      placeholder="e.g. Luxe Beauty Co"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Business Email *</label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="client@luxebeauty.com"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-bold rounded-lg transition-all shadow-sm"
                  >
                    Generate Invitation Link
                  </button>
                </form>
              ) : (
                /* Generated invite results */
                <div className="space-y-4 text-center">
                  <div className="h-10 w-10 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <h4 className="font-bold text-sm">Client profile generated!</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Send this secure link to the client so they can setup a password and begin onboarding.
                  </p>

                  <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-left flex items-center justify-between gap-3">
                    <span className="text-[10px] font-mono select-all overflow-hidden text-ellipsis whitespace-nowrap flex-1">
                      {generatedLink}
                    </span>
                    <button
                      onClick={handleCopyLink}
                      className="px-2.5 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-950 rounded text-[10px] font-bold shrink-0"
                    >
                      {copyFeedback ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
