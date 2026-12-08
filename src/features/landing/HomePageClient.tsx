'use client'

import { Hero } from './Hero'
import { SiteHeader } from '@/features/navigation'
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
      <ProfileSection />
      <FeaturedProjectsSection />
      <SkillsSection />
      <JourneySection />
      <TestimonialsSection />
      <CertificationsSection />
      <ContactCTASection />
    </>
  )
}
