"use client";

import React, { useState, useEffect } from "react";
import { X, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../LanguageContext";

interface TeamData {
  id?: string;
  name: string;
  position: string;
  phone: string;
  email: string;
}

interface TeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: TeamData) => void;
  initialData?: TeamData | null;
}

export const TeamModal: React.FC<TeamModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState<TeamData>({
    name: "",
    position: "",
    phone: "",
    email: ""
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: "",
        position: "",
        phone: "",
        email: ""
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    onSave(formData);
    onClose();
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

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative w-full max-w-md bg-white rounded-2xl p-6 shadow-xl z-10 border border-slate-100 flex flex-col gap-4 text-right"
            dir={isRtl ? "rtl" : "ltr"}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Users className="h-4.5 w-4.5 text-sky-600" />
                <span>
                  {initialData
                    ? (isRtl ? "تعديل بيانات العضو" : "Edit Team Member")
                    : (isRtl ? "إضافة عضو فريق جديد" : "Add Team Member")}
                </span>
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-655 transition-colors"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {isRtl ? "الاسم الكامل *" : "Full Name *"}
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right"
                  dir="rtl"
                />
              </div>

              {/* Position */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {isRtl ? "الوظيفة / المسمى الوظيفي" : "Position"}
                </label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="e.g. CEO, Marketing Manager"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right"
                  dir="rtl"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {isRtl ? "رقم الهاتف" : "Phone Number"}
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right"
                  dir="rtl"
                />
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">
                  {isRtl ? "البريد الإلكتروني *" : "Email Address *"}
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs transition-colors focus:bg-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-right"
                  dir="rtl"
                />
              </div>

              {/* Submit Actions */}
              <div className="pt-2 border-t border-slate-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold hover:bg-slate-100 transition-colors text-slate-655"
                >
                  {isRtl ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={!formData.name || !formData.email}
                  className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition-colors disabled:opacity-50 shadow-sm"
                >
                  {isRtl ? "حفظ" : "Save"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default TeamModal;
