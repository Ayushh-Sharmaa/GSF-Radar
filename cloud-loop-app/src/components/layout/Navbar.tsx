"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Mail, LayoutDashboard, LogOut, ChevronDown } from "lucide-react";
import { useAuth, useUser } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";
import { LiveScraperStatus } from "@/components/ui/LiveScraperStatus";
import { mainNavLinks } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { isSignedIn, user } = useUser();
  const { signOut, isActionLoading } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMobileOpen(false);
      setAccountOpen(false);
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen]);

  const isHome = pathname === "/";
  const userInitial = (user?.firstName?.[0] ?? user?.email?.[0] ?? "U").toUpperCase();
  const displayName = user?.fullName || user?.firstName || user?.email?.split("@")[0] || "Student";

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
        scrolled || !isHome || mobileOpen
          ? "glass border-b border-[#111111]/12 shadow-sm"
          : "bg-[#F3EEE3]/65 backdrop-blur-md border-b border-transparent"
      )}
    >
      <div className="container-narrow flex items-center justify-between h-16 gap-2">
        {/* Clickable Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group min-h-[44px] pr-2"
          aria-label="GSF RADAR home"
        >
          <span className="relative flex items-center justify-center rounded-full border-2 border-[#111111] shadow-[2px_2px_0_#D9541E] group-hover:scale-105 transition-transform bg-[#111111] overflow-hidden">
            <Image
              src="/gsf-radar-logo.jpg"
              alt="GSF RADAR Logo"
              width={34}
              height={34}
              className="rounded-full object-cover"
              priority
            />
          </span>
          <span className="font-display font-bold text-lg tracking-tight text-[#111111] group-hover:text-[#D9541E] transition-colors">
            GSF RADAR
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {mainNavLinks.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-2 rounded-full text-sm font-semibold transition-all duration-200",
                  active
                    ? "bg-[#111111] text-[#F3EEE3] shadow-[2px_2px_0_#D9541E]"
                    : "text-[#111111] hover:bg-[#D9541E]/12 hover:text-[#D9541E]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <LiveScraperStatus className="hidden xl:inline-flex" />

          {/* Auth Controls */}
          {isSignedIn && user ? (
            <div className="flex items-center gap-2 relative" ref={accountMenuRef}>
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold text-[#111111] border border-[#111111]/20 bg-[#FAF6ED] hover:border-[#D9541E] hover:text-[#D9541E] transition-colors"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-label="Open account menu"
                className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-[#FAF6ED] border-2 border-[#111111] shadow-[2px_2px_0_#D9541E] hover:border-[#D9541E] transition-colors cursor-pointer"
              >
                {user.photoURL ? (
                  <Image
                    src={user.photoURL}
                    alt={displayName}
                    width={28}
                    height={28}
                    unoptimized
                    className="w-7 h-7 rounded-full object-cover border border-[#111111]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#D9541E] border border-[#111111] flex items-center justify-center text-[#111111] font-bold text-xs">
                    {userInitial}
                  </span>
                )}
                <span className="hidden md:inline text-xs font-bold text-[#111111] max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown size={13} className={cn("text-[#4E463D] transition-transform", accountOpen && "rotate-180")} />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border-2 border-[#111111] bg-[#FAF6ED] shadow-[5px_5px_0_#D9541E] p-3 z-50">
                  <div className="flex items-center gap-3 pb-3 mb-2 border-b border-[#111111]/12">
                    {user.photoURL ? (
                      <Image
                        src={user.photoURL}
                        alt={displayName}
                        width={40}
                        height={40}
                        unoptimized
                        className="w-10 h-10 rounded-full object-cover border border-[#111111] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-[#D9541E] border border-[#111111] flex items-center justify-center text-[#111111] font-bold text-sm shrink-0">
                        {userInitial}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#111111] truncate">{displayName}</p>
                      {user.email && (
                        <p className="text-[11px] font-mono text-[#4E463D] truncate">{user.email}</p>
                      )}
                    </div>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setAccountOpen(false)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#111111] hover:bg-[#EAE3D2] transition-colors"
                  >
                    <LayoutDashboard size={14} className="text-[#D9541E]" />
                    <span>My Dashboard</span>
                  </Link>

                  <button
                    type="button"
                    disabled={isActionLoading}
                    onClick={async () => {
                      setAccountOpen(false);
                      await signOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#9B2F0C] hover:bg-[#D9541E]/15 transition-colors cursor-pointer mt-1"
                  >
                    <LogOut size={14} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/sign-in"
                className="px-4 py-2 rounded-full text-sm font-semibold text-[#111111] hover:bg-[#D9541E]/12 hover:text-[#D9541E] transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/sign-up"
                className="btn-gradient px-4 py-2 rounded-full text-sm"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Accessible Hamburger Morph Button (44px target) */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden relative w-11 h-11 flex flex-col items-center justify-center rounded-xl border border-[#111111]/20 bg-[#FAF6ED] text-[#111111] hover:border-[#D9541E] transition-colors cursor-pointer"
            aria-label={mobileOpen ? "Close mobile menu" : "Open mobile menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span
              className={cn(
                "block w-5 h-0.5 bg-[#111111] rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                mobileOpen ? "rotate-45 translate-y-[2px]" : "-translate-y-1.5"
              )}
            />
            <span
              className={cn(
                "block w-5 h-0.5 bg-[#D9541E] rounded-full transition-all duration-200",
                mobileOpen ? "opacity-0 scale-0" : "opacity-100"
              )}
            />
            <span
              className={cn(
                "block w-5 h-0.5 bg-[#111111] rounded-full transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                mobileOpen ? "-rotate-45 -translate-y-[2px]" : "translate-y-1.5"
              )}
            />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
            className="lg:hidden border-t border-[#111111]/15 bg-[#F3EEE3] overflow-hidden shadow-xl max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <nav className="container-narrow py-5 flex flex-col gap-1.5" aria-label="Mobile Navigation">
              {mainNavLinks.map((link, idx) => {
                const active = pathname.startsWith(link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold min-h-[44px] transition-colors",
                        active
                          ? "bg-[#111111] text-[#F3EEE3] shadow-[3px_3px_0_#D9541E]"
                          : "bg-[#FAF6ED] border border-[#D8CEBC] text-[#111111] hover:border-[#D9541E]"
                      )}
                    >
                      <span>{link.label}</span>
                      <span className="text-xs font-mono text-[#D9541E]">→</span>
                    </Link>
                  </motion.div>
                );
              })}

              {/* Clickable Contact Channels inside mobile drawer */}
              <div className="flex flex-wrap gap-3 pt-3 mt-2 border-t border-[#111111]/12 text-xs font-semibold text-[#111111]">
                <a
                  href={siteConfig.contact.emailHref}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FAF6ED] border border-[#D8CEBC] hover:border-[#D9541E]"
                >
                  <Mail size={13} className="text-[#D9541E]" />
                  {siteConfig.contact.email}
                </a>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FAF6ED] border border-[#D8CEBC] hover:border-[#D9541E]"
                >
                  <Phone size={13} className="text-[#D9541E]" />
                  {siteConfig.contact.phone}
                </a>
              </div>

              <div className="flex gap-2.5 pt-3 mt-2 border-t border-[#111111]/12">
                {!isSignedIn ? (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-3 text-center rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-sm font-bold text-[#111111] min-h-[44px]"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-3 text-center rounded-full btn-gradient text-sm min-h-[44px]"
                    >
                      Get Started
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-3 text-center rounded-full btn-gradient text-sm min-h-[44px]"
                    >
                      Open Dashboard
                    </Link>
                    <button
                      type="button"
                      disabled={isActionLoading}
                      onClick={async () => {
                        setMobileOpen(false);
                        await signOut();
                      }}
                      className="px-5 py-3 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-sm font-bold text-[#9B2F0C] min-h-[44px] cursor-pointer"
                    >
                      Sign out
                    </button>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
