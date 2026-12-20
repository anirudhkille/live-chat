import { AuthRedirect } from "@/components/auth-redirect";
import { FeaturesSection } from "@/components/landing/features";
import { HeroSection } from "@/components/landing/hero";
import { CtaSection, HowItWorksSection } from "@/components/landing/sections";
import { SiteFooter, SiteHeader } from "@/components/landing/site-chrome";

export default function HomePage() {
  return (
    <div className="bg-background min-h-dvh">
      <AuthRedirect />
      <SiteHeader />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
