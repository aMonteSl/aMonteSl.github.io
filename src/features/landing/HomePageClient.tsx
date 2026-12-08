'use client'

import { Hero } from './Hero'
import { IndexRail, SiteHeader } from '@/features/navigation'
import { ProfileSection } from '@/features/profile'
import { FeaturedProjectsSection } from '@/features/projects'
import { JourneySection } from '@/features/journey'
import { SkillsSection } from '@/features/skills'
import { TestimonialsSection } from '@/features/testimonials'
import { CertificationsSection } from '@/features/certifications'
import { ContactCTASection } from '@/features/contact'
import { useScrollReveal } from '@/lib/hooks/useScrollReveal'

export function HomePageClient() {
  useScrollReveal()

  return (
    <>
      <SiteHeader />
      <Hero />
      {/* After the opening screen: a sticky index on the left and one reading column */}
      <div className="mx-auto w-full max-w-[84rem] px-gutter lg:grid lg:grid-cols-12 lg:gap-x-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <IndexRail />
        </aside>
        <div className="lg:col-span-9 xl:col-span-8">
          <ProfileSection />
          <JourneySection />
          <FeaturedProjectsSection />
          <SkillsSection />
          <TestimonialsSection />
          <CertificationsSection />
          <ContactCTASection />
        </div>
      </div>
    </>
  )
}
