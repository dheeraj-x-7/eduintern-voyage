/**
 * Team contact details and official social profiles.
 *
 * EduIntern Voyage has no shared official email address yet. The addresses
 * below belong to individual team members, so the Contact page must present
 * them as personal contacts and must not call any of them a company address.
 */
export interface TeamContact {
  /** Full name of the team member. */
  name: string
  /** What the member is responsible for. */
  responsibility: string
  /** What a visitor should write about. */
  purpose: string
  /** Verified email address of the member. */
  email: string
  /** `mailto:` link built from the email address. */
  emailHref: string
}

export interface SocialProfile {
  /** Screen-reader and visible label. */
  label: 'Instagram' | 'LinkedIn'
  /** Public profile address. Always HTTPS. */
  url: string
}

export const TEAM_CONTACTS: readonly TeamContact[] = [
  {
    name: 'Dheeraj Kumar',
    responsibility: 'Development and technical support',
    purpose: 'Website bugs, technical issues and development-related questions.',
    email: 'jangirdheeraj080@gmail.com',
    emailHref: 'mailto:jangirdheeraj080@gmail.com',
  },
  {
    name: 'Keerthana Prabhakaran',
    responsibility: 'Content management and planning',
    purpose: 'Academic content, learning resources, content updates and planning questions.',
    email: 'keerthanaprabhakaran6@gmail.com',
    emailHref: 'mailto:keerthanaprabhakaran6@gmail.com',
  },
]

export const SOCIAL_PROFILES: readonly SocialProfile[] = [
  { label: 'Instagram', url: 'https://www.instagram.com/eduinternvoyageofficial/' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/eduintern-voyage-391610433' },
]
