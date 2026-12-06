/**
 * @file site.ts
 * @description Site-wide metadata, navigation, and verified contact channels.
 */

export const siteConfig = {
  name: "Cloud Loop",
  tagline: "Discover Every Student Opportunity. One Platform.",
  description:
    "Cloud Loop is the single editorial discovery platform where students find curated programs, hackathons, internships, fresher jobs, and free certifications.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://cloudloop.dev",
  ogImage: "/logo-v2.png",
  keywords: [
    "student opportunities",
    "internships",
    "hackathons",
    "Google Cloud Arcade",
    "GSoC",
    "MLSA",
    "certifications",
    "campus programs",
    "fresher jobs",
    "India",
  ],
  authors: [{ name: "Ayush Sharma", url: "https://github.com/Ayushh-Sharmaa" }],
  socials: {
    linkedin: "https://www.linkedin.com/in/ayushh-sharmaa/",
    telegram: "https://t.me/cloudloopupdates",
    whatsapp: "https://www.whatsapp.com/channel/0029VbAiEFzAe5VikdanX42e",
    github: "https://github.com/Ayushh-Sharmaa/Cloud-Loop",
  },
  contact: {
    email: "hello@cloudloop.dev",
    emailHref: "mailto:hello@cloudloop.dev",
    phone: "+91 98765 43210",
    phoneHref: "tel:+919876543210",
  },
};

export type SiteConfig = typeof siteConfig;
