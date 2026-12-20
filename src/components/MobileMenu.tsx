"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  X,
  Phone,
  MessageSquare,
  Lock,
  ChevronRight,
  ChevronDown,
  Languages,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

interface DropdownItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { label: string; href: string }[];
  aboutDropdown?: DropdownItem[];
}

export default function MobileMenu({
  isOpen,
  onClose,
  navLinks,
  aboutDropdown,
}: MobileMenuProps) {
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const { language, toggleLanguage } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen && aboutExpanded) {
    setAboutExpanded(false);
  }

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-dark z-9999"
            aria-hidden="true"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 w-[85vw] max-w-xs bg-surface z-10000 flex flex-col shadow-[0_0_48px_rgba(23,25,28,0.2)] overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
              <div>
                <span className="font-display text-base font-bold text-foreground block leading-tight">
                  {language === "en" ? "Nav Jeevan" : "नव जीवन"}
                </span>
                <span className="text-xs text-neutral-muted block">
                  {language === "en" ? "Public School, Khabharabhar" : "पब्लिक स्कूल, खभराभार"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center w-10 h-10 text-neutral-body hover:bg-neutral-light rounded-lg cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="flex-1 overflow-y-auto min-h-0"
              style={{ overscrollBehavior: "contain" }}
            >
              <nav className="py-3 px-3" aria-label="Mobile Navigation">
                <div className="px-3.5 py-2.5 mb-3 bg-background border border-border rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">
                      {language === "en" ? "भाषा बदलें" : "Language"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors min-h-[36px]"
                  >
                    {language === "en" ? "हिन्दी" : "English"}
                  </button>
                </div>

                {navLinks.map((link) => {
                  const isAbout = link.href === "/about";

                  if (isAbout && aboutDropdown) {
                    return (
                      <div key={link.href}>
                        <button
                          type="button"
                          onClick={() => setAboutExpanded((v) => !v)}
                          className="flex items-center justify-between w-full px-3.5 py-3 text-[15px] font-medium text-foreground hover:text-primary hover:bg-primary-light rounded-lg transition-colors cursor-pointer min-h-[44px]"
                          aria-expanded={aboutExpanded}
                        >
                          <span>{link.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-neutral-muted transition-transform duration-200 ${
                              aboutExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {aboutExpanded && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.16 }}
                              className="pl-4 pb-1 flex flex-col gap-0.5"
                            >
                              {aboutDropdown.map((item) => {
                                const ItemIcon = item.icon;
                                return (
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onClose}
                                    className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-neutral-body hover:text-primary hover:bg-primary-light rounded-lg transition-colors min-h-[42px]"
                                  >
                                    <ItemIcon className="w-4 h-4 text-primary shrink-0" />
                                    <span>{item.label}</span>
                                  </Link>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onClose}
                      className="flex items-center justify-between px-3.5 py-3 text-[15px] font-medium text-foreground hover:text-primary hover:bg-primary-light rounded-lg transition-colors min-h-[44px]"
                    >
                      <span>{link.label}</span>
                      <ChevronRight className="w-4 h-4 text-neutral-muted" />
                    </Link>
                  );
                })}

                <div className="my-2 border-t border-border" />

                <Link
                  href="/admin"
                  onClick={onClose}
                  className="flex items-center justify-between px-3.5 py-3 text-[15px] font-medium text-neutral-body hover:text-primary hover:bg-primary-light rounded-lg transition-colors min-h-[44px]"
                >
                  <div className="flex items-center gap-2.5">
                    <Lock className="w-4 h-4 text-neutral-muted" />
                    <span>{language === "en" ? "Staff Login" : "स्टाफ लॉगिन"}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-muted" />
                </Link>
              </nav>
            </div>

            <div
              className="px-4 py-4 border-t border-border flex flex-col gap-2.5 shrink-0 bg-background"
              style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))" }}
            >
              <a
                href="tel:+919889897057"
                className="flex items-center justify-center gap-2 w-full min-h-[46px] bg-primary hover:bg-primary-hover text-white rounded-xl font-semibold text-sm transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>
                  {language === "en" ? "Call: +91 98898 97057" : "कॉल: +91 98898 97057"}
                </span>
              </a>
              <a
                href="https://wa.me/919415906899?text=Hello%20Nav%20Jeevan%20School%2C%20I%20have%20an%20admission%20inquiry."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full min-h-[46px] bg-accent hover:bg-accent-hover text-white rounded-xl font-semibold text-sm transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>
                  {language === "en" ? "WhatsApp Inquiry" : "व्हाट्सएप प्रवेश डेस्क"}
                </span>
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
