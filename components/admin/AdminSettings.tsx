'use client';

import React, { useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { savePublicSettings } from '@/lib/firestore-client';
import type { FaqItem, PublicSettings } from '@/lib/types';

interface AdminSettingsProps {
  settings: PublicSettings;
  onSaved: () => Promise<void>;
}

export function AdminSettings({ settings, onSaved }: AdminSettingsProps) {
  const [form, setForm] = useState<PublicSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof PublicSettings>(
    key: K,
    value: PublicSettings[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateFaq = (index: number, key: keyof FaqItem, value: string) => {
    setForm((prev) => ({
      ...prev,
      faq: prev.faq.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  };

  const addFaq = () => {
    if (form.faq.length >= 20) return;
    setForm((prev) => ({
      ...prev,
      faq: [...prev.faq, { question: '', answer: '' }],
    }));
  };

  const removeFaq = (index: number) => {
    setForm((prev) => ({
      ...prev,
      faq: prev.faq.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const cleanedFaq = form.faq.filter(
        (f) => f.question.trim().length > 0 && f.answer.trim().length > 0,
      );
      await savePublicSettings({
        ...form,
        faq: cleanedFaq,
      });
      await onSaved();
      setFeedback('Settings saved and updated across the public website.');
    } catch {
      setError('Could not save settings. Please verify your admin sign-in.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-[820px]">
      <div className="space-y-1">
        <h1 className="font-heading text-[28px] sm:text-[32px] font-semibold">
          Business settings
        </h1>
        <p className="text-[15px] text-[#5F6673] dark:text-[#9AA1AD]">
          Edit phone, WhatsApp, workshop address, hours, homepage copy, FAQ, and
          optional warranty note.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Business name
            </label>
            <input
              type="text"
              required
              value={form.businessName}
              onChange={(e) => updateField('businessName', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Contact person
            </label>
            <input
              type="text"
              value={form.contactPerson}
              onChange={(e) => updateField('contactPerson', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">Phone number</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              WhatsApp number
            </label>
            <input
              type="tel"
              required
              value={form.whatsapp}
              onChange={(e) => updateField('whatsapp', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px] tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[14px] font-medium">Address</label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">Landmark</label>
            <input
              type="text"
              value={form.landmark}
              onChange={(e) => updateField('landmark', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Opening hours
            </label>
            <input
              type="text"
              required
              value={form.hours}
              onChange={(e) => updateField('hours', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E8EAEE] dark:border-[#232830] space-y-5">
          <h2 className="font-heading text-[18px] font-semibold">
            Homepage &amp; copy
          </h2>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">Tagline</label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => updateField('tagline', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Hero headline
            </label>
            <input
              type="text"
              required
              value={form.heroHeadline}
              onChange={(e) => updateField('heroHeadline', e.target.value)}
              className="w-full h-12 px-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Hero subheading
            </label>
            <textarea
              rows={3}
              required
              value={form.heroSubheading}
              onChange={(e) => updateField('heroSubheading', e.target.value)}
              className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              International repairs note
            </label>
            <textarea
              rows={3}
              value={form.internationalNote}
              onChange={(e) => updateField('internationalNote', e.target.value)}
              className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium">
              Warranty note (empty and hidden on public pages until filled in)
            </label>
            <textarea
              rows={3}
              value={form.warrantyNote}
              onChange={(e) => updateField('warrantyNote', e.target.value)}
              placeholder="Leave empty to keep hidden on the public website."
              className="w-full p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#0B0D10] text-[15px]"
            />
          </div>
        </div>

        {/* FAQ Editor */}
        <div className="pt-4 border-t border-[#E8EAEE] dark:border-[#232830] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-heading text-[18px] font-semibold">FAQ</h2>
            <button
              type="button"
              onClick={addFaq}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] text-[14px] font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Add question</span>
            </button>
          </div>

          <div className="space-y-4">
            {form.faq.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-[12px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#0B0D10] space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-[#5F6673] dark:text-[#9AA1AD]">
                    Question #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFaq(idx)}
                    className="inline-flex items-center gap-1 text-[13px] text-[#B91C1C] dark:text-[#F87171]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Question"
                  value={item.question}
                  onChange={(e) => updateFaq(idx, 'question', e.target.value)}
                  className="w-full h-11 px-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                />
                <textarea
                  rows={2}
                  placeholder="Answer"
                  value={item.answer}
                  onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
                  className="w-full p-3.5 rounded-[10px] border border-[#E8EAEE] dark:border-[#232830] bg-[#FFFFFF] dark:bg-[#14171C] text-[14px]"
                />
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[14px] text-[#B91C1C] dark:text-[#F87171]">
            {error}
          </p>
        )}
        {feedback && (
          <p className="text-[14px] text-[#15803D] dark:text-[#4ADE80]">
            {feedback}
          </p>
        )}

        <div className="pt-4 border-t border-[#E8EAEE] dark:border-[#232830]">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 h-12 px-7 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] hover:bg-[#143F63] dark:hover:bg-[#23689E] text-white text-[15px] font-medium disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
