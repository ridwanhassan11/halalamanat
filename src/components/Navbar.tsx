"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { translations, t } from "@/lib/i18n";
import {
  Bookmark,
  FilePlus2,
  Globe,
  Home,
  Menu,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";

export default function Navbar() {
  const { lang, toggleLang, shortlistIds, myBiodataIds } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t(translations.nav.home, lang), icon: Home },
    { href: "/biodatas", label: t(translations.nav.browse, lang), icon: Search },
    { href: "/create", label: t(translations.nav.create, lang), icon: FilePlus2 },
    {
      href: "/dashboard",
      label: t(translations.nav.dashboard, lang),
      icon: UserCheck,
      badge: shortlistIds.length + myBiodataIds.length,
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-emeraldDeep/10 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emeraldDeep text-goldLight shadow-sm transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-bold tracking-tight text-emeraldDeep">
                {t(translations.brand.name, lang)}
              </span>
            </div>
            <p className="hidden text-[11px] text-mutedInk sm:block">
              {t(translations.brand.tagline, lang)}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-emeraldDeep text-white shadow-sm"
                    : "text-ink/80 hover:bg-emeraldSoft hover:text-emeraldDeep"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                      active
                        ? "bg-goldLight text-emeraldDark"
                        : "bg-emeraldDeep/10 text-emeraldDeep"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle Language"
            className="flex items-center gap-1.5 rounded-lg border border-emeraldDeep/20 bg-white px-3 py-1.5 text-xs font-semibold text-emeraldDeep shadow-sm transition hover:border-emeraldDeep hover:bg-emeraldSoft"
          >
            <Globe className="h-3.5 w-3.5 text-goldAccent" />
            <span>{lang === "bn" ? "English" : "বাংলা"}</span>
          </button>

          <Link
            href="/create"
            className="hidden items-center gap-1.5 rounded-lg bg-goldAccent px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-goldAccent/90 sm:flex md:hidden lg:flex"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>{lang === "bn" ? "বায়োডাটা দিন" : "Post Biodata"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-emeraldDeep hover:bg-emeraldSoft md:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-emeraldDeep/10 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-emeraldDeep text-white"
                      : "text-ink hover:bg-emeraldSoft"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-goldLight px-2 py-0.5 text-xs font-bold text-emeraldDark">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-lg border border-emeraldDeep/15 px-3 py-2 text-xs font-medium text-emeraldDeep"
            >
              <Bookmark className="h-3.5 w-3.5" />
              {lang === "bn"
                ? `সংরক্ষিত বায়োডাটা (${shortlistIds.length})`
                : `Saved Biodatas (${shortlistIds.length})`}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
