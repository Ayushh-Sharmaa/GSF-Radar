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
  {
    slug: "21-useful-ai-tools-2027",
    threadNumber: "THREAD #02",
    title: "21 Useful AI Tools for Different Purposes",
    flair: "AI Stack",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "21 curated AI tools",
    summary:
      "A complete categorized stack of 21 AI tools across chatbots, cited research, writing, design, video/audio, coding copilots, presentations, and workflow automation.",
    tags: ["ChatGPT", "Gemini", "Claude", "Perplexity", "Cursor", "Zapier"],
    itemCountLabel: "21 AI Tools",
  },
  {
    slug: "secret-to-learning-machine-learning",
    threadNumber: "THREAD #03",
    title: "The Secret to Learning Machine Learning",
    flair: "ML Roadmap",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "5-stage ML guide",
    summary:
      "It is not about building complex models from day one—it is about understanding data, preprocessing cleanly, choosing the right algorithms, and evaluating predictions properly.",
    tags: ["Python", "Statistics", "Scikit-learn", "ML Algorithms", "Evaluation"],
    itemCountLabel: "5 Core Pillars",
  },
  {
    slug: "top-100-full-stack-interview-questions",
    threadNumber: "THREAD #04",
    title: "Top 100 Full Stack Developer Interview Questions",
    flair: "Interview Prep",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "100 questions bank",
    summary:
      "100 essential Full Stack interview questions spanning HTML & CSS, JavaScript internals, React.js hooks, Node.js & Express, SQL/MongoDB, and system architecture.",
    tags: ["HTML/CSS", "JavaScript", "React", "Node.js", "DBMS", "Architecture"],
    itemCountLabel: "100 Questions",
  },
  {
    slug: "top-tools-every-programmer-should-know",
    threadNumber: "THREAD #05",
    title: "Top Tools Every Programmer Should Know",
    flair: "Dev Toolkit",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "10 tool categories",
    summary:
      "Essential developer tooling across IDEs, Git, shells, package managers, debuggers, compilers, bundlers, linters, API clients, Docker, Kubernetes, and CI/CD.",
    tags: ["VS Code", "Git", "Docker", "Kubernetes", "Postman", "CI/CD"],
    itemCountLabel: "10 Categories",
  },
  {
    slug: "generative-ai-concepts-for-beginners",
    threadNumber: "THREAD #06",
    title: "Generative AI Concepts Every Beginner Should Know",
    flair: "GenAI Basics",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "10 core concepts",
    summary:
      "Understand foundation models, prompt engineering, text/image/code generation, RAG & Vector DBs, LoRA fine-tuning, and Responsible AI governance.",
    tags: ["LLMs", "Prompt Engineering", "Diffusion", "RAG", "LoRA", "Ethics"],
    itemCountLabel: "10 Concepts",
  },
  {
    slug: "13-youtube-channels-more-than-college",
    threadNumber: "THREAD #07",
    title: "13 YouTube Channels That Can Teach You More Than College",
    flair: "Learning",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "13 top channels",
    summary:
      "Curated creator channels across Cybersecurity, AI, Web Dev, Python, DevOps, Cloud, Data Analytics, UI/UX, Blockchain, React, Java, and Networking.",
    tags: ["Karpathy", "Traversy Media", "KodeKloud", "Google Cloud", "Cybersecurity"],
    itemCountLabel: "13 Channels",
  },
  {
    slug: "ai-engineering-roadmap-18-modules",
    threadNumber: "THREAD #08",
    title: "Complete AI Engineering Roadmap (18 Modules)",
    flair: "Roadmap",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "18-module tree",
    summary:
      "Structured end-to-end AI Engineering curriculum from Linear Algebra & Python to Deep Learning, LLMs, RAG, AI Agents, Vector DBs, MLOps, and AI Security.",
    tags: ["AI Engineering", "LLMs", "RAG", "AI Agents", "MLOps", "PyTorch"],
    itemCountLabel: "18 Modules",
  },
  {
    slug: "100-percent-remote-hiring-companies",
    threadNumber: "THREAD #09",
    title: "Companies Hiring for 100% Remote Roles",
    flair: "Remote Jobs",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "25 remote companies",
    summary:
      "Direct career links to 25 remote-first technology companies including GitHub, GitLab, Grafana Labs, Gremlin, Gruntwork, GoDaddy, and Ghost Foundation.",
    tags: ["Remote Work", "GitHub", "GitLab", "Grafana", "Global Hiring"],
    itemCountLabel: "25 Companies",
  },
  {
    slug: "hr-emails-off-campus-hiring",
    threadNumber: "THREAD #10",
    title: "59 Verified HR Emails for Off-Campus Hiring",
    flair: "Off-Campus",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "59 HR contacts",
    summary:
      "Deduplicated off-campus recruitment & HR contact directory across engineering, healthcare, energy, and enterprise employers for direct cold applications.",
    tags: ["Off-Campus", "HR Emails", "Cold Outreach", "Recruitment"],
    itemCountLabel: "59 Contacts",
  },
  {
    slug: "automate-daily-life-using-ai",
    threadNumber: "THREAD #11",
    title: "15 Ways to Automate Your Daily Life Using AI",
    flair: "Automation",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "15 workflows",
    summary:
      "Practical AI automation ideas across personal schedules, expense tracking, meeting summaries, Excel reports, job alerts, and tools like n8n, Make, and Zapier.",
    tags: ["n8n", "Make", "Zapier", "Productivity", "AI Workflows"],
    itemCountLabel: "15 Workflows",
  },
  {
    slug: "chatgpt-secret-prompts",
    threadNumber: "THREAD #12",
    title: "10 ChatGPT Prompts for Strategy, Learning & Career Growth",
    flair: "Prompts",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "10 structured prompts",
    summary:
      "High-leverage prompts to turn ChatGPT into a 90-day strategist, skill monetizer, analogy tutor, SQL mentor, 5-Whys debugger, and salary negotiation coach.",
    tags: ["ChatGPT", "Prompts", "Negotiation", "SQL", "90-Day Plan"],
    itemCountLabel: "10 Prompts",
  },
  {
    slug: "use-ai-for-smarter-career-decisions",
    threadNumber: "THREAD #13",
    title: "Use AI to Make Smarter Career Decisions",
    flair: "Career Coach",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "7-step framework",
    summary:
      "A 7-step structured AI prompt to evaluate competing job offers, service vs product switches, MBA/M.Tech trade-offs, and cognitive biases objectively.",
    tags: ["Career Decisions", "Offers", "Higher Studies", "AI Coach"],
    itemCountLabel: "7-Step Prompt",
  },
  {
    slug: "chatgpt-improve-job-search",
    threadNumber: "THREAD #14",
    title: "How to Use ChatGPT to Improve Your Job Search",
    flair: "Job Search",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "7-step strategy",
    summary:
      "Turn your skills and weekly availability into a concrete full-time, remote, internship, or freelance job search plan with clear execution steps.",
    tags: ["Job Search", "Career Strategy", "Internships", "Remote"],
    itemCountLabel: "7-Step Guide",
  },
  {
    slug: "chatgpt-build-ats-resume",
    threadNumber: "THREAD #15",
    title: "How to Use ChatGPT to Build an ATS-Friendly Resume",
    flair: "Resume",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "7-step ATS prompt",
    summary:
      "Audit weak sections, rewrite impact bullets with quantified metrics, align keywords for Applicant Tracking Systems, and tailor for specific roles.",
    tags: ["ATS Resume", "Career", "Keywords", "Recruiters"],
    itemCountLabel: "7-Step Checklist",
  },
  {
    slug: "chatgpt-personality-development",
    threadNumber: "THREAD #16",
    title: "How to Use ChatGPT for Personality Development",
    flair: "Soft Skills",
    authorName: "Ayush Sharma",
    authorHandle: "u/ayush-sharma",
    authorRole: "Founder • GSF RADAR",
    publishedLabel: "Dec 2026",
    readTime: "Coaching prompt",
    summary:
      "An interactive scenario-based coaching prompt to strengthen confidence, emotional control, communication, discipline, empathy, and interpersonal presence.",
    tags: ["Communication", "Confidence", "Soft Skills", "Coaching"],
    itemCountLabel: "Interactive Prompt",
  },
];

export function getInsiderThreadBySlug(slug: string): InsiderThread | undefined {
  return insiderThreads.find((t) => t.slug === slug);
}
