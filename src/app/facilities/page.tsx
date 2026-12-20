"use client";

import SectionHeading from "@/components/SectionHeading";
import FacilityCard from "@/components/FacilityCard";
import { defaultFacilities } from "@/lib/data/facilities";
import { Info } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function FacilitiesPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const facilities = defaultFacilities;

  return (
    <div className="py-12 sm:py-16 bg-background flex-1">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-6 border-b border-border text-left">
          <SectionHeading
            as="h1"
            title={
              isHindi
                ? "हमारी आधुनिक स्कूल सुविधाएं"
                : "Our school facilities"
            }
            subtitle={
              isHindi
                ? "सुरक्षित, स्वच्छ और इंटरैक्टिव शिक्षण वातावरण के लिए आवश्यक संसाधन।"
                : "Safe, clean, and practical resources that support daily classroom learning and student health."
            }
          />
        </div>

        <div className="mb-10 p-5 bg-surface border border-border rounded-xl flex gap-3.5 items-start text-sm sm:text-[15px] text-neutral-body leading-relaxed max-w-4xl text-left">
          <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            {isHindi
              ? "हमारा मानना है कि एक स्वच्छ और सुव्यवस्थित विद्यालय वातावरण सीधे छात्र उपस्थिति, स्वास्थ्य और समझ को बढ़ाता है। नव जीवन पब्लिक स्कूल में हम विजुअल पैनल, स्वच्छ पेयजल (आरओ) और खेल के मैदानों में निरंतर निवेश करते हैं।"
              : "A well-kept campus directly supports student attendance, health, and focus. At Nav Jeevan Public School, we continually invest in visual teaching aids, clean RO drinking water, and open play areas for students in Khabharabhar."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mb-14">
          {facilities.map((fac) => (
            <FacilityCard key={fac.id} facility={fac} />
          ))}
        </div>

        <section className="bg-surface border border-border rounded-xl p-6 sm:p-10 text-left">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6">
            {isHindi ? "सुविधा आकर्षण केंद्र" : "Facility spotlights"}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 lg:divide-x divide-border">
            <div className="flex flex-col gap-2.5 lg:pr-8">
              <h3 className="font-display text-lg font-semibold text-foreground leading-snug">
                {isHindi
                  ? "कंप्यूटर आईटी लैब और डिजिटल साक्षरता"
                  : "Computer lab & digital literacy"}
              </h3>
              <p className="text-sm sm:text-[15px] text-neutral-body leading-relaxed">
                {isHindi
                  ? "कक्षा III से आगे के छात्रों के लिए साप्ताहिक कंप्यूटर व्यावहारिक सत्र निर्धारित हैं। प्रयोगशाला में 20+ डेस्कटॉप सीटें हैं, जहाँ वर्ड प्रोसेसिंग, स्प्रेडशीट, प्रेजेंटेशन, सुरक्षित इंटरनेट खोज और कीबोर्ड टाइपिंग सिखाई जाती है।"
                  : "From Class III onward, students attend weekly practical sessions in our computer lab with 20+ desktop seats—learning word processing, spreadsheets, presentations, internet literacy, and typing under dedicated guidance."}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 lg:pl-8 pt-6 lg:pt-0 border-t lg:border-t-0 border-border">
              <h3 className="font-display text-lg font-semibold text-foreground leading-snug">
                {isHindi
                  ? "द्विभाषी स्मार्ट क्लासरूम"
                  : "Bilingual smart classrooms"}
              </h3>
              <p className="text-sm sm:text-[15px] text-neutral-body leading-relaxed">
                {isHindi
                  ? "प्राथमिक और उच्च प्राथमिक कक्षों में डिजिटल ऑडियो-विजुअल स्क्रीन लगी हैं, जिससे शिक्षक विज्ञान की अवधारणाओं, भूगोल के मानचित्रों और अंग्रेज़ी पठन को स्पष्ट रूप से समझा पाते हैं।"
                  : "Primary and middle-school blocks include audio-visual screens that help teachers illustrate science concepts, geography maps, and English reading exercises in both languages."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
