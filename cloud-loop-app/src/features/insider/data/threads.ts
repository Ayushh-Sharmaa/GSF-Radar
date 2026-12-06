export interface InsiderThread {
  slug: string;
  threadNumber: string;
  title: string;
  flair: string;
  pinned?: boolean;
  authorName: string;
  authorHandle: string;
  authorRole: string;
  publishedLabel: string;
  readTime: string;
  summary: string;
  tags: string[];
  itemCountLabel: string;
}

export const insiderThreads: InsiderThread[] = [
  {
    slug: "48-student-id-benefits-2027",
    threadNumber: "THREAD #01",
    title: "48 Student ID Benefits You Should Not Miss in 2027",
    flair: "Student Perks",
    pinned: true,
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "2027 Edition",
    readTime: "48 perks checklist",
    summary:
      "Your student ID is more than an identity card. Get access to premium AI tools, cloud credits, developer packs, learning resources, hardware pricing, and exclusive student discounts before you graduate.",
    tags: ["AI Tools", "Cloud Credits", "Developer Packs", "Design", "Hardware", "Lifestyle"],
    itemCountLabel: "48 Verified Benefits",
  },
];

export function getInsiderThreadBySlug(slug: string): InsiderThread | undefined {
  return insiderThreads.find((t) => t.slug === slug);
}
