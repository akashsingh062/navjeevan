"use client";

import SectionHeading from "@/components/SectionHeading";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  ExternalLink,
  Navigation,
  UserCheck,
  ShieldAlert,
  Info,
  GraduationCap,
  BookOpen,
  Star,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";
import { contactDirectory } from "@/lib/data/contact";

const iconMap = {
  Phone,
  Mail,
  Clock,
  MessageSquare,
};

export default function ContactPage() {
  const { language } = useLanguage();
  const t = translations[language];

  return (
    <div className="bg-background flex-1">

      {/* ──────────── HERO BANNER ──────────── */}
      <section className="on-dark bg-neutral-dark text-on-dark py-14 sm:py-18 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl text-left">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] leading-[1.1] mb-4 text-on-dark">
              {t.contact.bannerTitle}
            </h1>
            <p className="text-base text-on-dark-subtle leading-relaxed max-w-[60ch]">
              {t.contact.bannerDesc}
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              <a
                href="tel:+919889897057"
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-semibold transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{language === "en" ? "Call now" : "अभी कॉल करें"}</span>
              </a>
              <a
                href="https://wa.me/919415906899"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] bg-transparent hover:bg-white/10 border border-white/30 text-on-dark rounded-lg text-sm font-semibold transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{language === "en" ? "WhatsApp" : "व्हाट्सएप"}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">

        {/* ──────────── HELPLINE DIRECTORY ──────────── */}
        <section className="mb-16">
          <SectionHeading
            title={t.contact.helplineTitle}
            subtitle={t.contact.helplineSubtitle}
            centered
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            {contactDirectory.map((card, idx) => {
              const CardIcon = iconMap[card.iconName];
              return (
                <div
                  key={idx}
                  className="bg-surface border border-border rounded-xl p-6 hover:border-border-strong transition-colors flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="w-11 h-11 rounded-lg bg-primary-light text-primary flex items-center justify-center mb-4 shrink-0">
                      <CardIcon className="w-5.5 h-5.5" />
                    </div>

                    <h4 className="text-[10px] font-black tracking-[0.12em] uppercase text-neutral-body/70 mb-1.5">
                      {card.title[language]}
                    </h4>
                    <p className="text-base font-black text-neutral-dark leading-snug break-words">
                      {card.detail[language]}
                    </p>
                    <p className="text-xs text-neutral-body mt-3 leading-relaxed font-medium">
                      {card.desc[language]}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-border relative z-10">
                    <a
                      href={card.href}
                      className={`w-full py-3 rounded-xl text-center font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 focus:outline-none group-hover:shadow-md ${
                        card.accentBg.includes("primary") || card.accentBg.includes("emerald")
                          ? "bg-primary text-white hover:bg-primary-hover"
                          : "bg-neutral-light text-neutral-dark hover:bg-neutral-light/75 border border-border"
                      }`}
                    >
                      <span>{card.actionLabel[language]}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ──────────── ADMIN DESK + MAP ──────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16 text-left">

          {/* Administrative Guidance Desk */}
          <div className="lg:col-span-6 bg-surface border border-border rounded-3xl shadow-xs flex flex-col overflow-hidden">
            {/* Card header with accent bar */}
            <div className="relative bg-gradient-to-r from-accent/5 to-primary/5 p-6 md:p-8 border-b border-border">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-accent-light text-accent flex items-center justify-center shadow-sm border border-accent/10">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-neutral-dark leading-none">
                    {t.contact.deskTitle}
                  </h3>
                  <p className="text-[11px] text-neutral-body font-medium mt-1.5">
                    {t.contact.deskSubtitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 flex flex-col gap-5 flex-1">
              {/* Info items */}
              {[
                {
                  icon: UserCheck,
                  iconBg: "bg-accent-light",
                  iconColor: "text-accent",
                  title: t.contact.principalDesk,
                  desc: t.contact.principalDeskDesc,
                },
                {
                  icon: Info,
                  iconBg: "bg-primary-light",
                  iconColor: "text-primary",
                  title: t.contact.feesDesk,
                  desc: t.contact.feesDeskDesc,
                },
                {
                  icon: ShieldAlert,
                  iconBg: "bg-amber-50",
                  iconColor: "text-amber-600",
                  title: t.contact.visitorDesk,
                  desc: t.contact.visitorDeskDesc,
                },
              ].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <div key={idx} className="flex gap-4 items-start group/item">
                    <div className={`mt-0.5 w-9 h-9 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 shadow-xs border border-border/30 group-hover/item:shadow-sm transition-shadow`}>
                      <ItemIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-black text-neutral-dark leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs text-neutral-body leading-relaxed mt-1 font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bilingual note */}
            <div className="mx-6 md:mx-8 mb-6 md:mb-8">
              <div className="flex items-start gap-3 text-[11px] text-neutral-body font-medium bg-gradient-to-r from-primary/5 to-accent/5 p-4 rounded-2xl border border-border/50">
                <BookOpen className="w-4 h-4 shrink-0 text-primary mt-0.5" />
                <p>
                  <strong className="text-neutral-dark">{language === "en" ? "Bilingual Assistance:" : "द्विभाषी सहायता:"}</strong>{" "}
                  {language === "en" ? "Dial the Helpline if you need assistance in Hindi or English. Our office clerk will assist you cheerfully." : "यदि आपको हिन्दी या अंग्रेजी में सहायता की आवश्यकता है तो हेल्पलाइन नंबर पर संपर्क करें। हमारे कार्यालय सहायक सहर्ष आपकी मदद करेंगे।"}
                </p>
              </div>
            </div>
          </div>

          {/* Map & GPS Section */}
          <div id="campus-location" className="lg:col-span-6 flex flex-col justify-between gap-0">
            <div className="bg-surface border border-border rounded-3xl shadow-xs flex-1 flex flex-col overflow-hidden">
              {/* Map header */}
              <div className="relative bg-gradient-to-r from-primary/5 to-accent/5 p-6 md:p-8 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary-light text-primary flex items-center justify-center shadow-sm border border-primary/10">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-neutral-dark leading-none">
                      {t.contact.gpsTitle}
                    </h3>
                    <p className="text-[11px] text-neutral-body font-medium mt-1.5">
                      {t.contact.gpsSubtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8 flex flex-col flex-1">
                <p className="text-xs sm:text-sm text-neutral-body leading-relaxed mb-6 font-medium">
                  {t.contact.gpsDesc}
                </p>

                {/* Map embed with premium border */}
                <div className="relative w-full aspect-video rounded-2xl border-2 border-border overflow-hidden shadow-sm bg-neutral-light mb-6 flex-1 min-h-[250px]">
                  <iframe
                    title="Nav Jeevan Public School Campus Location Map"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3584.2831206161474!2d83.70648051493035!3d26.87901608307221!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3993fb10720e70e7%3A0xd607f29150455540!2sNav%20Jeevan%20Public%20School!5e0!3m2!1sen!2sin!4v1717282800000!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0"
                  />
                </div>

                {/* GPS Action button */}
                <a
                  href="https://www.google.com/maps/place/Nav+Jeevan+Public+School/@26.8790161,83.7086692,17z/data=!3m1!4b1!4m6!3m5!1s0x3993fb10720e70e7:0xd607f29150455540!8m2!3d26.8790161!4d83.7086692!16s%2Fg%2F1q64qk6fg?hl=en&entry=ttu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-primary text-white rounded-xl font-extrabold text-xs hover:bg-primary-hover shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 transition-all focus:outline-none self-start"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>{t.common.gpsDirections}</span>
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
