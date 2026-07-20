export type TranslationKey = keyof typeof translations.en;

export const translations = {
  en: {
    // General
    appName: "AgencyFlow",
    adminDashboard: "Admin Portal",
    clientPortal: "Client Onboarding",
    logout: "Log Out",
    welcome: "Welcome",
    loading: "Loading...",
    saving: "Saving...",
    saved: "Saved just now",
    continue: "Continue",
    back: "Back",
    cancel: "Cancel",
    save: "Save",
    submit: "Submit",
    edit: "Edit",
    delete: "Delete",
    add: "Add New",
    status: "Status",
    actions: "Actions",
    all: "All",
    search: "Search...",
    
    // Welcome Panel
    welcomeTitle: "Let's complete your onboarding",
    estimatedTime: "Estimated time: 10 minutes",
    continueSetup: "Continue Setup",
    completed: "Completed",
    onboardingProgress: "Onboarding Progress",
    lockedMessage: "This section has been locked by the administrator.",

    // 10 Onboarding Wizard Sections
    step1Title: "Company Information",
    step2Title: "Brand Identity",
    step3Title: "Products / Services",
    step4Title: "Social Media Platforms",
    step5Title: "Advertising Accounts",
    step6Title: "Creative Assets",
    step7Title: "Team Members",
    step8Title: "Marketing Goals",
    step9Title: "Competitors",
    step10Title: "Notes & Final Review",

    // Step 1 Fields
    companyName: "Company Name",
    businessType: "Business Type",
    industry: "Industry",
    country: "Country",
    city: "City",
    website: "Website URL",
    businessEmail: "Business Email",
    phone: "Phone Number",
    vatNumber: "VAT Number (Optional)",
    companyDescription: "Company Description",
    companyDescriptionPlaceholder: "Tell us about your business, history, and what you do...",

    // Step 2 Fields
    logoUpload: "Company Logo",
    logoPlaceholder: "Drag & drop your logo here, or click to browse",
    primaryColor: "Primary Color",
    secondaryColor: "Secondary Color",
    fonts: "Brand Fonts",
    brandGuidelines: "Brand Guidelines PDF",
    mission: "Mission Statement",
    vision: "Vision Statement",
    targetAudience: "Target Audience",
    brandPersonality: "Brand Personality",
    usp: "Unique Selling Proposition (USP)",

    // Step 3 Fields
    addProduct: "Add Product / Service",
    productName: "Product/Service Name",
    productDesc: "Description",
    productPrice: "Price / Pricing Model",
    productCategory: "Category",
    productLink: "Landing Page URL",
    productNotes: "Special Notes",
    noProducts: "No products added yet. Click the button below to add your first product.",

    // Step 4 Fields
    addSocial: "Add Social Account",
    socialUrl: "Profile URL",
    socialUsername: "Username",
    socialPassword: "Password (Encrypted)",
    socialNotes: "Access details or posting preferences",
    platform: "Platform",

    // Step 5 Fields
    adAccountMeta: "Meta Business Manager",
    adAccountMetaAd: "Meta Ad Account",
    adAccountPixel: "Meta Pixel",
    adAccountGoogle: "Google Ads",
    adAccountGA4: "Google Analytics 4 (GA4)",
    adAccountGTM: "Google Tag Manager",
    adAccountTikTok: "TikTok Ads",
    adAccountLinkedIn: "LinkedIn Ads",
    adConnected: "Connected",
    adPending: "Pending Approval",
    adNeedAccess: "Need Access",
    adActionsConnect: "Request Connection",

    // Step 6 Fields
    assetsDragDrop: "Drag & drop folders, videos, photos, logos, ZIPs here",
    uploading: "Uploading...",
    uploadedFiles: "Uploaded Files",
    fileCategory: "Category / Folder",

    // Step 7 Fields
    addTeam: "Add Team Member",
    teamName: "Full Name",
    position: "Position",
    preferredContact: "Preferred Contact Method",

    // Step 8 Fields
    monthlyBudget: "Monthly Budget",
    targetCountries: "Target Countries",
    languages: "Languages",
    kpis: "Key Performance Indicators (KPIs)",
    expectedResults: "Expected Results",

    // Step 9 Fields
    addCompetitor: "Add Competitor",
    competitorStrengths: "Strengths",
    competitorWeaknesses: "Weaknesses",

    // Step 10 Fields
    anythingElse: "Anything else we should know?",
    submitOnboarding: "Complete Onboarding",
    successConfetti: "Congratulations! Your onboarding is complete. We will review your info and contact you.",

    // Admin Dashboard
    activeClients: "Active Clients",
    avgProgress: "Average Progress",
    totalUploads: "Total Uploaded Files",
    pendingInvites: "Pending Invites",
    clientTableTitle: "Client Onboarding Tracker",
    createNewClient: "Invite New Client",
    lastActivity: "Last Activity",
    filesUploaded: "Files",
    inviteAgain: "Send Invite Again",
    deactivate: "Deactivate",
    archive: "Archive",
    activate: "Activate",
    inviteLink: "Invite Link",
    copyLink: "Copy Link",
    copied: "Copied!",
    inviteEmailSent: "Invitation sent successfully!",
    lockSection: "Lock Section",
    unlockSection: "Unlock Section",

    // Admin Tabs
    tabsClients: "Clients List",
    tabsFiles: "File Manager",
    tabsIntegrations: "Integrations",
    tabsAI: "AI Insights",
    tabsLogs: "Audit Trail",

    // File Manager
    clientDirectories: "Client Root Directory",
    foldersBrand: "Brand Assets",
    foldersLogos: "Logos",
    foldersVideos: "Videos",
    foldersContracts: "Contracts",
    foldersInvoices: "Invoices",

    // AI Intelligence
    aiAuditTitle: "Onboarding Data AI Review",
    aiErrorsFound: "Alerts / Missing Fields",
    aiGenerateProfile: "Generate Agency Brief",
    aiSuggestPersona: "Generate Buyer Persona",
    aiMarketingStrategy: "Generate Ads & Social Strategy",
    aiSuggestedPillars: "Content Pillars Generator",
    aiNoIssues: "All checkups passed! Data quality is excellent.",
    aiQualityWarning: "Warning: Logo is low resolution (below 500px).",
    aiBrokenUrlWarning: "Warning: Website link returned a warning state.",

    // Integrations page
    gDriveStatus: "Google Drive Sync",
    gSheetsStatus: "Google Sheets Sync",
    gmailStatus: "Gmail Notifications",
    gCalStatus: "Calendar Sync",
    connectBtn: "Connect",
    disconnectBtn: "Disconnect",
    connectedSync: "Auto-sync active",
  },
  ar: {
    // General
    appName: "إيجنسي فلو",
    adminDashboard: "بوابة المسؤول",
    clientPortal: "إعداد العميل الجديد",
    logout: "تسجيل الخروج",
    welcome: "مرحباً",
    loading: "جاري التحميل...",
    saving: "جاري الحفظ...",
    saved: "تم الحفظ الآن",
    continue: "استمرار",
    back: "رجوع",
    cancel: "إلغاء",
    save: "حفظ",
    submit: "إرسال",
    edit: "تعديل",
    delete: "حذف",
    add: "إضافة جديد",
    status: "الحالة",
    actions: "الإجراءات",
    all: "الكل",
    search: "بحث...",

    // Welcome Panel
    welcomeTitle: "دعنا نكمل ملف الإعداد الخاص بك",
    estimatedTime: "الوقت المقدر: 10 دقائق",
    continueSetup: "متابعة الإعداد",
    completed: "مكتمل",
    onboardingProgress: "تقدم إعداد الملف",
    lockedMessage: "تم إغلاق هذا القسم من قبل مدير النظام.",

    // 10 Onboarding Wizard Sections
    step1Title: "معلومات الشركة",
    step2Title: "الهوية التجارية",
    step3Title: "المنتجات / الخدمات",
    step4Title: "منصات التواصل الاجتماعي",
    step5Title: "الحسابات الإعلانية",
    step6Title: "الأصول الإبداعية والملفات",
    step7Title: "أعضاء فريق العمل",
    step8Title: "الأهداف التسويقية",
    step9Title: "المنافسون",
    step10Title: "ملاحظات ومراجعة نهائية",

    // Step 1 Fields
    companyName: "اسم الشركة",
    businessType: "نوع الشركة / الكيان القانوني",
    industry: "مجال العمل",
    country: "البلد",
    city: "المدينة",
    website: "رابط الموقع الإلكتروني",
    businessEmail: "البريد الإلكتروني للعمل",
    phone: "رقم الهاتف",
    vatNumber: "الرقم الضريبي (اختياري)",
    companyDescription: "نبذة عن الشركة",
    companyDescriptionPlaceholder: "أخبرنا عن عملك، تاريخك، وماذا تقدم بالتفصيل...",

    // Step 2 Fields
    logoUpload: "شعار الشركة",
    logoPlaceholder: "اسحب الشعار وأفلته هنا، أو اضغط للتصفح",
    primaryColor: "اللون الأساسي",
    secondaryColor: "اللون الثانوي",
    fonts: "خطوط الهوية",
    brandGuidelines: "ملف دليل الهوية (PDF)",
    mission: "الرسالة",
    vision: "الرؤية",
    targetAudience: "الجمهور المستهدف",
    brandPersonality: "شخصية العلامة التجارية",
    usp: "الميزة التنافسية الفريدة (USP)",

    // Step 3 Fields
    addProduct: "إضافة منتج / خدمة",
    productName: "اسم المنتج/الخدمة",
    productDesc: "الوصف",
    productPrice: "السعر / نموذج التسعير",
    productCategory: "الفئة",
    productLink: "رابط صفحة الهبوط",
    productNotes: "ملاحظات خاصة",
    noProducts: "لم يتم إضافة منتجات بعد. اضغط على الزر أدناه لإضافة منتجك الأول.",

    // Step 4 Fields
    addSocial: "إضافة حساب",
    socialUrl: "رابط الحساب",
    socialUsername: "اسم المستخدم",
    socialPassword: "كلمة المرور (مشفرة)",
    socialNotes: "تفاصيل الوصول أو تفضيلات النشر",
    platform: "المنصة",

    // Step 5 Fields
    adAccountMeta: "مدير أعمال ميتا",
    adAccountMetaAd: "حساب إعلانات ميتا",
    adAccountPixel: "بكسل ميتا",
    adAccountGoogle: "إعلانات جوجل",
    adAccountGA4: "تحليلات جوجل 4 (GA4)",
    adAccountGTM: "مدير علامات جوجل",
    adAccountTikTok: "إعلانات تيك توك",
    adAccountLinkedIn: "إعلانات لينكد إن",
    adConnected: "متصل",
    adPending: "قيد الانتظار",
    adNeedAccess: "مطلوب صلاحية الوصول",
    adActionsConnect: "طلب اتصال",

    // Step 6 Fields
    assetsDragDrop: "اسحب وأفلت المجلدات، الفيديوهات، الصور، الشعارات، أو ملفات ZIP هنا",
    uploading: "جاري الرفع...",
    uploadedFiles: "الملفات التي تم رفعها",
    fileCategory: "الفئة / المجلد",

    // Step 7 Fields
    addTeam: "إضافة عضو فريق",
    teamName: "الاسم الكامل",
    position: "المسمى الوظيفي",
    preferredContact: "وسيلة الاتصال المفضلة",

    // Step 8 Fields
    monthlyBudget: "الميزانية الشهرية",
    targetCountries: "الدول المستهدفة",
    languages: "اللغات",
    kpis: "مؤشرات الأداء الرئيسية (KPIs)",
    expectedResults: "النتائج المتوقعة",

    // Step 9 Fields
    addCompetitor: "إضافة منافس",
    competitorStrengths: "نقاط القوة",
    competitorWeaknesses: "نقاط الضعف",

    // Step 10 Fields
    anythingElse: "هل هناك أي شيء آخر تود إخبارنا به؟",
    submitOnboarding: "إكمال التسجيل",
    successConfetti: "تهانينا! لقد تم إكمال إعداد ملفك بنجاح. سنراجع البيانات ونتواصل معك قريباً.",

    // Admin Dashboard
    activeClients: "العملاء النشطون",
    avgProgress: "متوسط تقدم الإعداد",
    totalUploads: "إجمالي الملفات المرفوعة",
    pendingInvites: "دعوات معلقة",
    clientTableTitle: "متابع إعداد العملاء",
    createNewClient: "دعوة عميل جديد",
    lastActivity: "آخر نشاط",
    filesUploaded: "الملفات",
    inviteAgain: "إعادة إرسال الدعوة",
    deactivate: "تعطيل",
    archive: "أرشفة",
    activate: "تفعيل",
    inviteLink: "رابط الدعوة",
    copyLink: "نسخ الرابط",
    copied: "تم النسخ!",
    inviteEmailSent: "تم إرسال الدعوة بنجاح!",
    lockSection: "قفل القسم",
    unlockSection: "إلغاء قفل القسم",

    // Admin Tabs
    tabsClients: "قائمة العملاء",
    tabsFiles: "مدير الملفات",
    tabsIntegrations: "الربط والتكامل",
    tabsAI: "تحليلات الذكاء الاصطناعي",
    tabsLogs: "سجل العمليات",

    // File Manager
    clientDirectories: "المجلد الرئيسي للعميل",
    foldersBrand: "أصول العلامة التجارية",
    foldersLogos: "الشعارات",
    foldersVideos: "الفيديوهات",
    foldersContracts: "العقود",
    foldersInvoices: "الفواتير",

    // AI Intelligence
    aiAuditTitle: "مراجعة الذكاء الاصطناعي لبيانات العميل",
    aiErrorsFound: "تنبيهات / حقول ناقصة",
    aiGenerateProfile: "إنشاء موجز الوكالة",
    aiSuggestPersona: "إنشاء شخصية المشتري",
    aiMarketingStrategy: "إنشاء إستراتيجية الإعلانات والمحتوى",
    aiSuggestedPillars: "منشئ ركائز المحتوى",
    aiNoIssues: "تم اجتياز جميع الفحوصات بنجاح! جودة البيانات ممتازة.",
    aiQualityWarning: "تحذير: دقة الشعار منخفضة (أقل من 500 بكسل).",
    aiBrokenUrlWarning: "تحذير: رابط الموقع الإلكتروني يحتوي على مشكلة في الاتصال.",

    // Integrations page
    gDriveStatus: "مزامنة جوجل درايف",
    gSheetsStatus: "مزامنة جوجل شيت",
    gmailStatus: "إشعارات جيميل",
    gCalStatus: "مزامنة التقويم",
    connectBtn: "ربط",
    disconnectBtn: "إلغاء الربط",
    connectedSync: "المزامنة التلقائية نشطة",
  }
};
