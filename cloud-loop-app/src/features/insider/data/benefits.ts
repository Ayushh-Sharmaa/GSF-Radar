export interface StudentBenefit {
  id: number;
  title: string;
  perk: string;
  category: string;
}

export interface BenefitGroup {
  category: string;
  emoji: string;
  tagline: string;
  items: StudentBenefit[];
}

export const benefitGroups: BenefitGroup[] = [
  {
    category: "AI & Developer Tools",
    emoji: "◆",
    tagline: "Frontier AI assistants, coding copilots & IDE packs",
    items: [
      { id: 1, title: "Google AI Plus", perk: "1 year free (India)", category: "AI & Developer Tools" },
      { id: 2, title: "Google AI Pro + YouTube Premium", perk: "Up to 70% off", category: "AI & Developer Tools" },
      { id: 3, title: "GitHub Student Developer Pack", perk: "Free bundle of 50+ tools", category: "AI & Developer Tools" },
      { id: 4, title: "GitHub Copilot", perk: "Free verified student access", category: "AI & Developer Tools" },
      { id: 5, title: "JetBrains All Products Pack", perk: "Free full IDE suite", category: "AI & Developer Tools" },
      { id: 6, title: "GitHub Codespaces", perk: "Additional free cloud usage", category: "AI & Developer Tools" },
    ],
  },
  {
    category: "Cloud Credits & Hosting",
    emoji: "◈",
    tagline: "Deploy databases, APIs, apps & custom domains free",
    items: [
      { id: 7, title: "Microsoft Azure", perk: "$100 cloud credit for students", category: "Cloud Credits & Hosting" },
      { id: 8, title: "Heroku", perk: "$13/month credit for 2 years", category: "Cloud Credits & Hosting" },
      { id: 9, title: "MongoDB Atlas", perk: "$50 credit + free certification", category: "Cloud Credits & Hosting" },
      { id: 10, title: "Namecheap", perk: "Free .me domain + SSL for 1 year", category: "Cloud Credits & Hosting" },
      { id: 11, title: "Name.com", perk: "Free eligible custom domain", category: "Cloud Credits & Hosting" },
    ],
  },
  {
    category: "Design & Productivity",
    emoji: "✦",
    tagline: "Professional design suites, 3D engines & workspace apps",
    items: [
      { id: 12, title: "Figma Education", perk: "Free premium features & FigJam", category: "Design & Productivity" },
      { id: 13, title: "Notion Plus", perk: "Free individual workspace", category: "Design & Productivity" },
      { id: 14, title: "Microsoft Office 365 A1", perk: "Free web apps & cloud storage", category: "Design & Productivity" },
      { id: 15, title: "Autodesk Education", perk: "Free educational CAD/3D licenses", category: "Design & Productivity" },
      { id: 16, title: "Unity Student", perk: "Free Pro Editor + creator assets", category: "Design & Productivity" },
    ],
  },
  {
    category: "Premium Development Tools",
    emoji: "⌘",
    tagline: "Auth, SSH, observability, security & payments sandboxes",
    items: [
      { id: 17, title: "Clerk Pro", perk: "Free while you are a student", category: "Premium Development Tools" },
      { id: 18, title: "Termius Pro", perk: "Free SSH client while a student", category: "Premium Development Tools" },
      { id: 19, title: "1Password", perk: "2 years free password manager", category: "Premium Development Tools" },
      { id: 20, title: "Datadog Pro", perk: "2 years free observability", category: "Premium Development Tools" },
      { id: 21, title: "Testmail Essential", perk: "Free student QA email access", category: "Premium Development Tools" },
      { id: 22, title: "Stripe", perk: "$25 in transaction fee credits", category: "Premium Development Tools" },
    ],
  },
  {
    category: "Learning & Upskilling",
    emoji: "▣",
    tagline: "Guided courses, labs, cybersecurity academies & enterprise hubs",
    items: [
      { id: 23, title: "Frontend Masters", perk: "6 months free access", category: "Learning & Upskilling" },
      { id: 24, title: "Educative", perk: "6 months of selected courses", category: "Learning & Upskilling" },
      { id: 25, title: "DataCamp", perk: "3 months free data courses", category: "Learning & Upskilling" },
      { id: 26, title: "Codédex Club", perk: "1 month free interactive coding", category: "Learning & Upskilling" },
      { id: 27, title: "AWS Educate", perk: "Free hands-on cloud labs", category: "Learning & Upskilling" },
      { id: 28, title: "Raycast Pro", perk: "Student productivity discount", category: "Learning & Upskilling" },
      { id: 29, title: "Sketch", perk: "Education macOS license", category: "Learning & Upskilling" },
      { id: 30, title: "Miro", perk: "Free Education whiteboard plan", category: "Learning & Upskilling" },
      { id: 31, title: "Postman", perk: "Student learning & API programs", category: "Learning & Upskilling" },
      { id: 32, title: "SAP Learning Hub", perk: "Free Student edition access", category: "Learning & Upskilling" },
      { id: 33, title: "Hack The Box Academy", perk: "Exclusive student pricing", category: "Learning & Upskilling" },
      { id: 34, title: "TryHackMe", perk: "Verified student discount", category: "Learning & Upskilling" },
      { id: 35, title: "IBM SkillsBuild", perk: "Free structured courses + credentials", category: "Learning & Upskilling" },
    ],
  },
  {
    category: "Technology & Device Discounts",
    emoji: "◉",
    tagline: "Official hardware & care plans for verified students",
    items: [
      { id: 36, title: "Apple Education Store", perk: "Discounted Mac, iPad & accessories", category: "Technology & Device Discounts" },
      { id: 37, title: "Apple Creator Studio", perk: "₹199/month student pricing", category: "Technology & Device Discounts" },
      { id: 38, title: "AppleCare+", perk: "Up to 10% education savings", category: "Technology & Device Discounts" },
      { id: 39, title: "Samsung Student Store", perk: "Exclusive student hardware discounts", category: "Technology & Device Discounts" },
    ],
  },
  {
    category: "Entertainment & Lifestyle",
    emoji: "♪",
    tagline: "Streaming, student travel fares & lifestyle verification portals",
    items: [
      { id: 40, title: "Spotify Premium", perk: "₹69/month student plan in India", category: "Entertainment & Lifestyle" },
      { id: 41, title: "Apple Music Student", perk: "Student rate including Apple TV", category: "Entertainment & Lifestyle" },
      { id: 42, title: "YouTube Premium", perk: "Student pricing tier", category: "Entertainment & Lifestyle" },
      { id: 43, title: "Student Flight Fares", perk: "Discounts + extra baggage on eligible airlines", category: "Entertainment & Lifestyle" },
      { id: 44, title: "UNiDAYS", perk: "Exclusive verified student discounts", category: "Entertainment & Lifestyle" },
      { id: 45, title: "Student Beans", perk: "Global student brand discounts", category: "Entertainment & Lifestyle" },
    ],
  },
  {
    category: "Community & Career Opportunities",
    emoji: "→",
    tagline: "Campus ecosystems, conferences & hackathons",
    items: [
      { id: 46, title: "GDG on Campus", perk: "Developer community mentorship & sessions", category: "Community & Career Opportunities" },
      { id: 47, title: "University-Sponsored Conference Passes", perk: "Subsidized or free global tech event passes", category: "Community & Career Opportunities" },
      { id: 48, title: "Hackathons", perk: "Cloud credits, prizes, travel grants & swag", category: "Community & Career Opportunities" },
    ],
  },
];

export const allBenefits: StudentBenefit[] = benefitGroups.flatMap((g) => g.items);

export const FULL_BENEFITS_THREAD_TEXT = [
  "★ 48 STUDENT ID BENEFITS YOU SHOULD NOT MISS IN 2027!",
  "",
  "Your student ID is more than an identity card. Get access to premium tools, cloud credits, learning resources and exclusive discounts.",
  "",
  ...benefitGroups.flatMap((g) => [
    `${g.emoji} ${g.category.toUpperCase()}`,
    ...g.items.map((item) => `${item.id}. ${item.title} – ${item.perk}`),
    "",
  ]),
  "[!] IMPORTANT NOTE:",
  "Offers depend on your country, student eligibility, verification status and availability. Check the official terms before applying.",
  "",
  "→ Save this thread and share it with your fellow students — curated by GSF RADAR.",
  "For more, check https://gsf-radar.vercel.app/",
].join("\n");
