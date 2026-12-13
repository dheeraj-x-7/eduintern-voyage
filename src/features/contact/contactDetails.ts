/**
 * Project contact details.
 *
 * No verified project email address exists in this repository yet, so the value
 * stays empty. Do not fill it with a guess. Set it once the owner confirms the
 * address: the Contact page then shows the address and a working `mailto:` link.
 * While the value is empty, the page explains that the address is not published
 * yet instead of showing a link that would not work.
 */
export const CONTACT_EMAIL: string = ''

/** `mailto:` destination for the contact address, or null when it is not set. */
export const CONTACT_EMAIL_HREF: string | null = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}` : null
