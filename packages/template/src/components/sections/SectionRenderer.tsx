import type { SectionData } from "../../lib/types";
import { HeroSection } from "./HeroSection";
import { FeaturesSection } from "./FeaturesSection";
import { StatsSection } from "./StatsSection";
import { TestimonialSection } from "./TestimonialSection";
import { CTASection } from "./CTASection";
import { ContentSection } from "./ContentSection";
import { GallerySection } from "./GallerySection";
import { PricingSection } from "./PricingSection";
import { TeamSection } from "./TeamSection";
import { FAQSection } from "./FAQSection";
import { FormSection } from "./FormSection";
import { LogoCloudSection } from "./LogoCloudSection";
import { TimelineSection } from "./TimelineSection";
import { FooterSection } from "./FooterSection";

interface Props {
  section: SectionData;
  active: boolean;
}

export function SectionRenderer({ section, active }: Props) {
  switch (section.type) {
    case "hero":
      return <HeroSection data={section} active={active} />;
    case "features":
      return <FeaturesSection data={section} active={active} />;
    case "stats":
      return <StatsSection data={section} active={active} />;
    case "testimonial":
      return <TestimonialSection data={section} active={active} />;
    case "cta":
      return <CTASection data={section} active={active} />;
    case "content":
      return <ContentSection data={section} active={active} />;
    case "gallery":
      return <GallerySection data={section} active={active} />;
    case "pricing":
      return <PricingSection data={section} active={active} />;
    case "team":
      return <TeamSection data={section} active={active} />;
    case "faq":
      return <FAQSection data={section} active={active} />;
    case "form":
      return <FormSection data={section} active={active} />;
    case "logo-cloud":
      return <LogoCloudSection data={section} active={active} />;
    case "timeline":
      return <TimelineSection data={section} active={active} />;
    case "footer":
      return <FooterSection data={section} active={active} />;
    default:
      return null;
  }
}
