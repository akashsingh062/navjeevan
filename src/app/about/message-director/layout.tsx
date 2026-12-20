import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Director's Message | Nav Jeevan Public School Khabharabhar",
  description:
    "Read the Managing Director's message at Nav Jeevan Public School Khabharabhar. Vision for quality bilingual education in Kaptanganj, Kushinagar.",
  alternates: { canonical: "/about/message-director" },
};

export default function DirectorMessageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
