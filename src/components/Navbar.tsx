"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { translations, t } from "@/lib/i18n";
import {
  BookOpen,
  Coins,
  FilePlus2,
  Globe,
  Home,
  LogIn,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCircle2,
  X,
} from "lucide-react";

export default function Navbar() {
  const { lang, toggleLang, shortlistIds, myBiodataIds, user, logout } = useApp();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: t(translations.nav.home, lang), icon: Home },
    { href: "/biodatas", label: t(translations.nav.browse, lang), icon: Search },
    { href: "/create", label: t(translations.nav.create, lang), icon: FilePlus2 },
    { href: "/packages", label: t(translations.nav.packages, lang), icon: Coins },
    { href: "/guide", label: t(translations.nav.guide, lang), icon: BookOpen },
    {
      href: "/dashboard",
      label: t(translations.nav.dashboard, lang),
      icon: UserCheck,
      badge: shortlistIds.length + myBiodataIds.length,
    },
    ...(user?.isAdmin
      ? [
          {
            href: "/admin",
            label: lang === "bn" ? "অ্যাডমিন" : "Admin",
            icon: ShieldCheck,
          },
        ]
      : []),
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-emeraldDeep/10 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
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
        <nav className="hidden items-center gap-1 lg:flex">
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
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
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
            className="flex items-center gap-1.5 rounded-lg border border-emeraldDeep/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-emeraldDeep shadow-sm transition hover:border-emeraldDeep hover:bg-emeraldSoft"
          >
            <Globe className="h-3.5 w-3.5 text-goldAccent" />
            <span>{lang === "bn" ? "English" : "বাংলা"}</span>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/packages"
                className="flex items-center gap-1 rounded-lg border border-goldAccent/30 bg-goldLight/60 px-2.5 py-1.5 text-xs font-bold text-emeraldDark hover:bg-goldLight"
              >
                <Coins className="h-3.5 w-3.5 text-goldAccent" />
                <span>{user.isAdmin ? "∞" : user.credits ?? 0}</span>
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 rounded-lg bg-emeraldSoft px-3 py-1.5 text-xs font-bold text-emeraldDeep"
              >
                <UserCircle2 className="h-4 w-4" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title={lang === "bn" ? "লগআউট" : "Logout"}
                className="flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{lang === "bn" ? "লগআউট" : "Logout"}</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/login"
                className="flex items-center gap-1 rounded-lg border border-emeraldDeep/25 bg-white px-3 py-1.5 text-xs font-semibold text-emeraldDeep hover:bg-emeraldSoft"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{lang === "bn" ? "সাইন ইন" : "Sign In"}</span>
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-goldAccent px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-goldAccent/90"
              >
                {lang === "bn" ? "রেজিস্টার" : "Register"}
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-emeraldDeep hover:bg-emeraldSoft lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div className="border-t border-emeraldDeep/10 bg-white px-4 py-3 lg:hidden">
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

            <div className="mt-2 border-t border-emeraldDeep/10 pt-2">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emeraldDeep">
                    {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600"
                  >
                    {lang === "bn" ? "লগআউট" : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-emeraldDeep/25 py-2 text-center text-xs font-semibold text-emeraldDeep"
                  >
                    {lang === "bn" ? "সাইন ইন" : "Sign In"}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-goldAccent py-2 text-center text-xs font-bold text-white"
                  >
                    {lang === "bn" ? "রেজিস্টার" : "Register"}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
