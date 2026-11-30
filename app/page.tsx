import type { Metadata } from "next";
import { AdsSection, Hero, OperatorsSection, StatBand, StepsSection, TermsSection } from "@/components/landing-sections";

export const metadata: Metadata = {
  title: "الذكرى الرابعة والعشرون لتأسيس اتصالات الجزائر — هدية 60 جيجابايت",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <StatBand />
      <OperatorsSection />
      <StepsSection />
      <TermsSection />
      <AdsSection />
    </>
  );
}
