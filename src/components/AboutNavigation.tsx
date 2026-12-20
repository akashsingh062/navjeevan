"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { History, Target, MessageSquare, MapPin } from "lucide-react";

export default function AboutNavigation() {
  const pathname = usePathname();
  const { language } = useLanguage();

  const links = [
    {
      href: "/about/history",
      label: { en: "Our history", hi: "हमारा इतिहास" },
      icon: History,
    },
    {
      href: "/about/vision-mission",
      label: { en: "Vision & mission", hi: "लक्ष्य और दृष्टिकोण" },
      icon: Target,
    },
    {
      href: "/about/message-manager",
      label: { en: "Manager's message", hi: "प्रबंधक का संदेश" },
      icon: MessageSquare,
    },
    {
      href: "/about/message-principal",
      label: { en: "Principal's message", hi: "प्रधानाचार्य का संदेश" },
      icon: MessageSquare,
    },
    {
      href: "/about/message-director",
      label: { en: "Director's message", hi: "निदेशक का संदेश" },
      icon: MessageSquare,
    },
    {
      href: "/about/find-us",
      label: { en: "Find us", hi: "पता और मार्ग" },
      icon: MapPin,
    },
  ];

  return (
    <nav
      className="mt-14 pt-8 border-t border-border"
      aria-label={language === "en" ? "More about the school" : "विद्यालय के बारे में और"}
    >
      <h3 className="font-display text-base font-semibold text-foreground mb-4 text-left">
        {language === "en" ? "Explore more about us" : "हमारे बारे में और जानें"}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-2.5 px-4 min-h-[46px] rounded-lg border text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary border-primary text-white"
                  : "bg-surface border-border text-foreground hover:border-border-strong hover:bg-neutral-light"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-primary"}`}
                aria-hidden="true"
              />
              <span>{link.label[language as "en" | "hi"]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
