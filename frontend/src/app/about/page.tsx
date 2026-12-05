import React from "react";
import Link from "next/link";
import { ArrowRight, Gift, Instagram, MapPin, Sparkles } from "lucide-react";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/whatsapp";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F6F2E9] pb-20">
      <section className="border-b border-[#FFB800]/25 bg-[#033C34] py-20 text-[#F6F2E9]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#FFB800]">
              Maison Heritage &amp; Philosophy
            </p>
            <h1 className="mt-4 font-serif-display text-5xl leading-tight sm:text-6xl">
              Nextora Parfums — Born in Coastal Tamil Nadu.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#F6F2E9]/82">
              Operating from Nachiya Palace in Thondi with retail presence in
              Ramanathapuram, Nextora Parfums curates high-longevity fragrances
              inspired by timeless international luxury and Middle Eastern oud
              traditions, alongside pure alcohol-free attars.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-[#FFB800] bg-[#FFB800] p-6">
              <img
                src="/images/nextora-logo.jpg"
                alt="Nextora Parfums original crest"
                className="mx-auto aspect-square w-full max-w-xs object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: "50ml & 10ml Spray Architecture",
              body: "Crafted in signature 50ml collector bottles and convenient 10ml travel vials so customers can carry or explore multiple olfactory profiles.",
            },
            {
              icon: MapPin,
              title: "Thondi & Ramanathapuram Roots",
              body: "Showroom presence at Nachiya Palace, Thondi and retail visibility in Ramanathapuram, paired with online dispatch across India.",
            },
            {
              icon: Gift,
              title: "Weddings, Events & Corporate",
              body: "Bulk custom gift favours, wedding return gifts, and wholesale inquiries tailored with curated bottle sizing and presentation.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="border border-[#033C34]/15 bg-[#FAF8F3] p-8"
            >
              <card.icon className="h-5 w-5 text-[#033C34]" />
              <h2 className="mt-5 font-serif-display text-2xl text-[#033C34]">
                {card.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C6D68]">
                {card.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 border border-[#033C34]/20 bg-[#022621] p-8 text-[#F6F2E9] sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
                Transparency Note
              </p>
              <h2 className="mt-2 font-serif-display text-3xl">
                Proposal Flagship Storefront
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#F6F2E9]/78">
                This web platform is engineered as a flagship e-commerce
                proposal for Nextora Parfums. Studio imagery and extended
                catalog copy complement verified brand details (50ml sprays,
                10ml travel vials, 3/6/12ml attars, Thondi/Ramanathapuram
                showroom, and gifting services) without fabricated reviews or
                unverified claims.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button glass-button--gold inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em]"
              >
                <Instagram className="h-4 w-4" />
                {INSTAGRAM_HANDLE}
              </a>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 border border-[#F6F2E9]/35 px-5 py-3 text-xs uppercase tracking-[0.2em] text-[#F6F2E9] hover:border-[#FFB800]"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

