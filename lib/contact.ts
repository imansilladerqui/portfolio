import type { ContactType } from "@/types/portfolio";

/** What each contact link is, in words: its label may be just a user name. */
export const CONTACT_NAMES: Record<ContactType, string> = {
  email: "Email",
  github: "GitHub",
  linkedin: "LinkedIn",
};
