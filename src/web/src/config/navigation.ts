/**
 * @file navigation.ts
 * @description Centralised navigation links shared across Navbar and Footer.
 */

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export const mainNavLinks: NavLink[] = [
  { label: "Programs", href: "/programs", description: "Student ambassador & campus programs" },
  { label: "Events", href: "/events", description: "Hackathons, workshops & conferences" },
  { label: "Internships", href: "/internships", description: "Internship openings" },
  { label: "Jobs", href: "/jobs", description: "Fresher & entry-level positions" },
  { label: "Certifications", href: "/certifications", description: "Industry-recognized certificates" },
  { label: "Community", href: "/community", description: "Connect with fellow students" },
];

export const footerLinkSections: Record<string, NavLink[]> = {
  Discover: [
    { label: "Programs", href: "/programs" },
    { label: "Events", href: "/events" },
    { label: "Internships", href: "/internships" },
    { label: "Jobs", href: "/jobs" },
    { label: "Certifications", href: "/certifications" },
  ],
  Platform: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Community", href: "/community" },
    { label: "Success Stories", href: "/#stories" },
    { label: "FAQ", href: "/#faq" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};
