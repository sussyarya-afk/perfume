"use client";

import React, { useState } from "react";
import { CheckCircle2, Instagram, MapPin, MessageCircle, Send } from "lucide-react";
import { api } from "@/lib/api";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, buildWhatsAppUrl } from "@/lib/whatsapp";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "concierge" | "wedding_gifting" | "corporate_bulk" | "retail"
  >("wedding_gifting");
  const [quantityEstimate, setQuantityEstimate] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.createInquiry({
        name,
        email,
        phone,
        inquiry_type: inquiryType,
        quantity_estimate: quantityEstimate,
        message,
      });
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setQuantityEstimate("");
      setMessage("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not send inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/20 bg-[#033C34] py-16 text-[#F6F2E9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
            Private Concierge &amp; Bespoke Editions
          </p>
          <h1 className="mt-2 font-serif-display text-5xl sm:text-6xl">
            Contact &amp; Gifting Desk
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F6F2E9]/78">
            Reach out for fragrance recommendations, wedding return gifts,
            corporate bulk orders, custom event favours, or wholesale/retail
            partnerships across India.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-6">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 text-[#033C34]" />
                <div>
                  <h2 className="font-serif-display text-2xl text-[#033C34]">
                    Showroom &amp; Retail Footprint
                  </h2>
                  <p className="mt-2 text-sm text-[#5C6D68]">
                    Nachiya Palace, Thondi, Tamil Nadu, India — with retail
                    presence across Ramanathapuram and pan-India courier
                    delivery.
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-[#033C34]/20 bg-[#033C34] p-6 text-[#F6F2E9]">
              <h3 className="font-serif-display text-2xl">Direct Channels</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F6F2E9]/75">
                Connect directly via Instagram or prefill a WhatsApp inquiry for
                fast catalog consultations.
              </p>
              <div className="mt-5 space-y-3">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-[#FFB800]/50 px-4 py-3 text-xs uppercase tracking-[0.18em] text-[#FFB800] hover:bg-[#FFB800] hover:text-[#0A0D0C]"
                >
                  <span className="flex items-center gap-2">
                    <Instagram className="h-4 w-4" />
                    Instagram {INSTAGRAM_HANDLE}
                  </span>
                  <span>Open</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    "Hello Nextora Parfums, I would like to inquire about custom gifting / fragrances."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border border-[#F6F2E9]/30 px-4 py-3 text-xs uppercase tracking-[0.18em] text-[#F6F2E9] hover:border-[#FFB800]"
                >
                  <span className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Concierge
                  </span>
                  <span>Message</span>
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#033C34]/20 bg-[#FAF8F3] p-6 sm:p-10">
              <h2 className="font-serif-display text-3xl text-[#033C34]">
                Submit an Atelier Inquiry
              </h2>

              {sent && (
                <div className="mt-4 flex items-center gap-2 border border-[#033C34] bg-[#033C34] p-4 text-xs text-[#F6F2E9]">
                  <CheckCircle2 className="h-4 w-4 text-[#FFB800]" />
                  Your inquiry has been logged in the Atelier Admin inbox.
                </div>
              )}

              {error && (
                <div className="mt-4 border border-red-700/40 bg-red-50 p-4 text-xs text-red-900">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Your Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Phone / WhatsApp
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Inquiry Category
                  </label>
                  <select
                    value={inquiryType}
                    onChange={(e) =>
                      setInquiryType(
                        e.target.value as
                          | "concierge"
                          | "wedding_gifting"
                          | "corporate_bulk"
                          | "retail"
                      )
                    }
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  >
                    <option value="wedding_gifting">Wedding Return Gifts</option>
                    <option value="corporate_bulk">Corporate &amp; Bulk Gifting</option>
                    <option value="retail">Wholesale &amp; Retail Partnership</option>
                    <option value="concierge">Personal Scent Consultation</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Estimated Quantity / Event Date (Optional)
                  </label>
                  <input
                    value={quantityEstimate}
                    onChange={(e) => setQuantityEstimate(e.target.value)}
                    placeholder="e.g. 150 × 10ml wedding favour vials"
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-[#5C6D68]">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1.5 w-full border border-[#033C34]/25 bg-[#F6F2E9] px-3.5 py-2.5 text-sm focus:border-[#033C34] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="glass-button glass-button--forest inline-flex items-center gap-2 px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending..." : "Submit Inquiry"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

