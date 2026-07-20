"use client";

import React, { useState, useEffect } from "react";
import { X, Info, Hash } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../LanguageContext";

interface ProductData {
  id?: string;
  name: string;
  code: string;
  category: string;
  price: string;
  description: string;
  unit?: string;
  stock?: string;
  cost?: string;
}

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProductData) => void | Promise<void>;
  initialData?: ProductData | null;
  /** Plain-language reason the last save failed, shown inside the modal. */
  errorMessage?: string;
}

export const ProductModal: React.FC<ProductModalProps> = ({ isOpen, onClose, onSave, initialData, errorMessage }) => {
  const { language } = useLanguage();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ProductData>({
    name: "",
    code: "",
    category: "ألبان وأجبان",
    price: "0",
    description: "",
    unit: "قطعة",
    stock: "0",
    cost: "0"
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        name: initialData.name,
        code: initialData.code || "",
        category: initialData.category || "ألبان وأجبان",
        price: initialData.price || "0",
        description: initialData.description || "",
        unit: initialData.unit || "قطعة",
        stock: initialData.stock || "0",
        cost: initialData.cost || "0"
      });
    } else {
      setFormData({
        name: "",
        code: "",
        category: "ألبان وأجبان",
        price: "0",
        description: "",
        unit: "قطعة",
        stock: "0",
        cost: "0"
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || saving) return;

    // The parent closes the modal only once the save actually succeeded.
    // Closing here would discard the user's input and hide any error.
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const isRtl = language === "ar";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-[500px] bg-white rounded-[26px] p-6 shadow-2xl z-10 border border-slate-100 flex flex-col gap-4 text-right"
            dir="rtl"
          >
            {/* Header: Right Title, Left Rounded Close */}
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {formData.id ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h3>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Form matching screenshot */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5 justify-start">
                  <span>اسم المنتج</span>
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-medium"
                />
              </div>

              {/* Barcode */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block text-right">
                  الباركود
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="... امسح الباركود هنا"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-750 font-medium placeholder-slate-400"
                />
              </div>

              {/* Unit and Price row */}
              <div className="grid grid-cols-2 gap-4">
                {/* Selling Price */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5 justify-start">
                    <span>سعر البيع لكل قطعة</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border-y border-r border-l-4 border-slate-200 border-l-emerald-500 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-bold"
                  />
                </div>

                {/* Selling Unit */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-0.5 justify-start">
                    <span>وحدة البيع</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-semibold"
                  >
                    <option value="قطعة">قطعة</option>
                    <option value="كرتونة">كرتونة</option>
                    <option value="كجم">كجم</option>
                    <option value="علبة">علبة</option>
                  </select>
                  <div className="flex items-center gap-1 mt-1 justify-end text-[10px] text-slate-450 font-semibold">
                    <span className="text-[10px]">🔢 منتج يُباع بالعدد</span>
                  </div>
                </div>
              </div>

              {/* Stock and Purchase Cost row */}
              <div className="grid grid-cols-2 gap-4">
                {/* Purchase Cost */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1 justify-start">
                    <span>تكلفة شراء القطعة</span>
                    <span className="text-slate-400 font-medium">(اختياري)</span>
                  </label>
                  <input
                    type="text"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border-y border-r border-l-4 border-slate-200 border-l-amber-500 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-bold"
                  />
                </div>

                {/* Stock Quantity */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block text-right">
                    الكمية الحالية في المخزون
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-slate-50 border-y border-r border-l-4 border-slate-200 border-l-blue-500 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-bold pl-12"
                    />
                    <span className="absolute left-3 text-[11px] font-bold text-blue-500 select-none">
                      {formData.unit || "قطعة"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Info text */}
              <div className="p-3 bg-slate-50/50 rounded-xl flex items-start gap-2 text-right">
                <Info className="h-4.5 w-4.5 text-sky-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                  هذه كمية وتكلفة المخزون الافتتاحي — بعدها يتم التحديث تلقائياً عبر فواتير المشتريات. يمكن تعديل سعر البيع لاحقاً.
                </p>
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block text-right">
                  التصنيف
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right text-slate-800 font-semibold"
                >
                  <option value="ألبان وأجبان">ألبان وأجبان</option>
                  <option value="مشروبات">مشروبات</option>
                  <option value="معلبات">معلبات</option>
                  <option value="مخبوزات">مخبوزات</option>
                  <option value="لحوم ومجمدات">لحوم ومجمدات</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </div>

              {/* Why the last save failed, in plain language. */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                >
                  <Info className="h-4 w-4 shrink-0 mt-px" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Save Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!formData.name.trim() || saving}
                  className="w-full py-3 bg-[#14532d] hover:bg-[#166534] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <span>{saving ? "جاري الحفظ..." : "+ حفظ المنتج في قاعدة البيانات"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default ProductModal;
