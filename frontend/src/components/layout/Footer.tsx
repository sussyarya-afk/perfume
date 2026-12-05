import React from "react";
import Link from "next/link";
import { Instagram, MapPin, MessageCircle } from "lucide-react";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, buildWhatsAppUrl } from "@/lib/whatsapp";

export default function Footer() {
  const whatsappHref = buildWhatsAppUrl(
    "Hello Nextora Parfums, I would like fragrance guidance and ordering assistance."
  );

  return (
    <footer className="border-t border-[#FFB800]/25 bg-[#022621] text-[#F6F2E9]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 border-b border-[#FFB800]/15 pb-12 md:grid-cols-12">
          {/* Brand Crest */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden border border-[#FFB800] bg-[#FFB800]">
                <img
                  src="/images/nextora-logo.jpg"
                  alt="Nextora Parfums original crest"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-serif-display text-2xl tracking-[0.18em] text-[#F6F2E9]">
                  NEXTORA PARFUMS
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.24em] text-[#FFB800]">
                  Thondi · Ramanathapuram · Pan-India Delivery
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#F6F2E9]/75">
              Independent fragrance house crafting long-lasting 50ml sprays,
              10ml travel discovery vials, concentrated 3ml/6ml/12ml attars,
              and bespoke wedding &amp; corporate gift editions.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#FFB800]/45 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#FFB800] transition-colors hover:bg-[#FFB800] hover:text-[#0A0D0C]"
              >
                <Instagram className="h-3.5 w-3.5" />
                {INSTAGRAM_HANDLE}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#F6F2E9]/25 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#F6F2E9] transition-colors hover:border-[#FFB800] hover:text-[#FFB800]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Concierge
              </a>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6F2E9]/80">
              <li>
                <Link href="/shop?collection=oud-and-resins" className="hover:text-[#FFB800]">
                  Oud &amp; Resins
                </Link>
              </li>
              <li>
                <Link href="/shop?collection=floral-extrait" className="hover:text-[#FFB800]">
                  Floral &amp; Velvet
                </Link>
              </li>
              <li>
                <Link href="/shop?collection=traditional-attars" className="hover:text-[#FFB800]">
                  Artisanal Attars
                </Link>
              </li>
              <li>
                <Link href="/shop?collection=discovery-and-gifting" className="hover:text-[#FFB800]">
                  10ml Discovery &amp; Gifting
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              Client Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F6F2E9]/80">
              <li>
                <Link href="/about" className="hover:text-[#FFB800]">
                  Maison Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFB800]">
                  Wedding &amp; Corporate Gifting
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#FFB800]">
                  Customer Account
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-[#FFB800]">
                  Shipping &amp; Client Care
                </Link>
              </li>
              <li><Link href="/scent-finder" className="hover:text-[#FFB800]">Find Your Scent</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#FFB800]">
              Showroom Presence
            </h3>
            <div className="mt-4 flex items-start gap-2.5 text-sm text-[#F6F2E9]/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB800]" />
              <div>
                <p className="font-medium text-[#F6F2E9]">
                  Thondi Showroom (Nachiya Palace)
                </p>
                <p className="mt-1 text-xs text-[#F6F2E9]/65">
                  Thondi &amp; Ramanathapuram District, Tamil Nadu, India
                </p>
              </div>
            </div>
            <p className="mt-4 border-l-2 border-[#FFB800]/50 pl-3 text-xs leading-relaxed text-[#F6F2E9]/65">
              Flagship digital store proposal built for Nextora Parfums. Razorpay
              runs in test mode; product mockups &amp; catalog metrics await final
              atelier sign-off.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 text-xs text-[#F6F2E9]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Nextora Parfums. Flagship Digital Proposal.</p>
          <p className="font-mono-code text-[11px] uppercase tracking-[0.2em]">
            50ML SPRAYS · 10ML VIALS · 3ML / 6ML / 12ML ATTARS
          </p>
        </div>
      </div>
    </footer>
  );
}

