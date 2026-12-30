import { LINKS } from '@/lib/constants'

interface Talk {
  path: string
  /** In the language it is given in: it is the official name, the one people search for */
  title: string
  subtitle: string
  event: string
  /** With the time zone of the venue */
  start: string
  end: string
  timeZone: string
  room: string
  track: string
  speakers: readonly string[]
  image: string
  links: { programme: string; calendar: string; census: string }
  /** Once published, their link goes here and the page shows it */
  slidesUrl?: string
  videoUrl?: string
}

/** As published in the FOSDEM programme (LINKS.fosdemTalk) */
export const FOSDEM_TALK: Talk = {
  path: '/talks/fosdem-2027',
  title: 'Every public Nix repository on GitHub and GitLab',
  subtitle: 'How to find them all, and what they show',
  event: 'FOSDEM 2027',
  start: '2027-01-30T17:10:00+01:00',
  end: '2027-01-30T17:25:00+01:00',
  timeZone: 'Europe/Brussels',
  room: 'UA2.118 (Henriot)',
  track: 'Nix and NixOS',
  speakers: ['Adrián Montes Linares', 'Juan Jose', 'David Díaz García'],
  image: '/images/og/fosdem-2027.png',
  links: {
    programme: LINKS.fosdemTalk,
    calendar: LINKS.fosdemTalk.replace(/\/$/, '.ics'),
    census: LINKS.dependentium,
  },
}

/** Sweeps published on 3 December 2026 at dependentium.github.io */
export const CENSUS_FIGURES = [
  { platform: 'GitHub', repositories: 196_811, files: 3_489_824 },
  { platform: 'GitLab', repositories: 19_182, files: 2_180_525 },
] as const
