import LandingPageAbout from "@/components/LandingPageAbout";
import LandingPageFeatures from "@/components/LandingPageFeatures";
import LandingPageFooter from "@/components/LandingPageFooter";
import LandingPageHeader from "@/components/LandingPageHeader";
import LandingPageHero from "@/components/LandingPageHero";
import { PixelMouseParallax, PixelSlideIn } from "@pxlkit/ui-kit";

export default function LandingPage() {
  return (
    <div className="relative">

      <LandingPageHeader />
      <div className="px-5 pb-5">
        <PixelSlideIn delay={100}>
          <LandingPageHero />
          <LandingPageAbout />
          <LandingPageFeatures />
        </PixelSlideIn>
      </div>
      <LandingPageFooter/>
    </div>
  )
}
