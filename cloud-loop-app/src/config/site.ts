/**
 * @file site.ts
 * @description Site-wide metadata, navigation, and verified contact channels.
 */

export const siteConfig = {
  name: "GSF RADAR",
  tagline: "Discover Every Student Opportunity. One Platform.",
  description:
    "GSF RADAR is the single editorial discovery platform where students find curated programs, hackathons, internships, jobs, and GSF Insider perks.",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://cloud-loop.vercel.app",
  ogImage: "/gsf-radar-logo.jpg",
  keywords: [
    "GSF RADAR",
    "Global Society of Founders",
    "student opportunities",
    "internships",
    "hackathons",
    "Google Cloud Arcade",
    "GSoC",
    "MLSA",
    "GSF Insider",
    "student benefits",
    "campus programs",
    "fresher jobs",
    "India",
  ],
  authors: [{ name: "Ayush Sharma", url: "https://www.linkedin.com/in/ayushh-sharmaa/" }],
  socials: {
    linkedin: "https://www.linkedin.com/in/ayushh-sharmaa/",
    whatsapp: "https://chat.whatsapp.com/DY3qanzEo2lAOLA4laqp3F",
  },
  contact: {
    email: "Globalsocietyoffounders@gmail.com",
    emailHref: "mailto:Globalsocietyoffounders@gmail.com",
    phone: "8923995135",
    phoneHref: "tel:+918923995135",
    whatsappNumber: "+91 8923995135",
    whatsappHref: "https://wa.me/918923995135",
  },
};

export type SiteConfig = typeof siteConfig;
