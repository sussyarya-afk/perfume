"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, ShoppingBag, ShieldCheck, User, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { href: "/shop", label: "Collections" },
  { href: "/scent-finder", label: "Scent Finder" },
  { href: "/about", label: "Maison" },
  { href: "/contact", label: "Concierge & Gifting" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlistIds, user, setBagOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = user?.is_staff ? [...NAV_LINKS, { href: "/admin", label: "Atelier Admin" }] : NAV_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-[#FFB800]/20 bg-[#033C34]/95 text-[#F6F2E9] backdrop-blur-sm">
      {/* Subtle Top Editorial Announcement Strip */}
      <div className="border-b border-[#FFB800]/15 bg-[#022621] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.22em] text-[#FFB800]">
        Thondi &amp; Ramanathapuram · 50ml Extraits · 10ml Discovery Vials · 3/6/12ml Attars · Pan-India Dispatch
      </div>

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Original Nextora Parfums Logo — Identity Preserved */}
        <Link
          href="/"
          className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800]"
          aria-label="Nextora Parfums Home"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-[#FFB800]/70 bg-[#FFB800]">
            <img
              src="/images/nextora-logo.jpg"
              alt="Nextora Parfums official crest"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="leading-none">
            <span className="block font-serif-display text-lg font-semibold tracking-[0.2em] text-[#F6F2E9]">
              NEXTORA
            </span>
            <span className="mt-0.5 block text-[10px] uppercase tracking-[0.34em] text-[#FFB800]">
              Parfums
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-xs uppercase tracking-[0.2em] transition-colors ${
                  active
                    ? "text-[#FFB800]"
                    : "text-[#F6F2E9]/85 hover:text-[#FFB800]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-[1px] bg-[#FFB800]" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            href="/account"
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[#F6F2E9]/85 transition-colors hover:text-[#FFB800]"
            aria-label="Customer Account"
          >
            {user?.is_staff ? (
              <ShieldCheck className="h-4 w-4 text-[#FFB800]" />
            ) : (
              <User className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {user ? user.first_name || "Account" : "Account"}
            </span>
          </Link>

          <Link
            href="/account#wishlist"
            className="relative flex items-center gap-1 text-xs uppercase tracking-[0.18em] text-[#F6F2E9]/85 transition-colors hover:text-[#FFB800]"
            aria-label={`Wishlist (${wishlistIds.length} items)`}
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="font-mono-code text-[11px] text-[#FFB800]">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="flex items-center gap-2 border border-[#FFB800]/60 bg-[#022621] px-3.5 py-2 text-xs uppercase tracking-[0.18em] text-[#F6F2E9] transition-colors hover:border-[#FFB800] hover:bg-[#FFB800] hover:text-[#0A0D0C]"
            aria-label={`Open shopping bag (${cartCount} items)`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono-code text-[11px] font-semibold">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="border border-[#FFB800]/30 p-2 text-[#F6F2E9] md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#FFB800]/20 bg-[#022621] px-4 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#FFB800]/10 pb-2 text-xs uppercase tracking-[0.22em] text-[#F6F2E9]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setMobileOpen(false)}
              className="border-b border-[#FFB800]/10 pb-2 text-xs uppercase tracking-[0.22em] text-[#FFB800]"
            >
              View Full Bag ({cartCount})
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

