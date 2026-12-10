export interface ThreadSection {
  heading: string;
  items: string[];
  note?: string;
}

export interface ArticleThreadContent {
  slug: string;
  sections: ThreadSection[];
  footerNote?: string;
}

export const articleThreadContents: Record<string, ArticleThreadContent> = {
  "21-useful-ai-tools-2027": {
    slug: "21-useful-ai-tools-2027",
    sections: [
      {
        heading: "AI Chatbots & General Assistants",
        items: [
          "1. ChatGPT – Writing, learning, brainstorming, coding, and problem-solving.",
          "2. Google Gemini – Research, content creation, image understanding, and Google ecosystem assistance.",
          "3. Claude – Long-form writing, document analysis, and complex explanations.",
          "4. DeepSeek – Logical reasoning, mathematics, coding, and technical problem-solving.",
          "5. Microsoft Copilot – Everyday productivity, research, and Microsoft-related tasks.",
        ],
      },
      {
        heading: "Research & Information",
        items: [
          "6. Perplexity AI – Web research with cited sources and references.",
          "7. NotebookLM – Analyze PDFs, documents, notes, and study materials.",
          "8. Consensus – Find and understand scientific research papers.",
        ],
      },
      {
        heading: "Writing & Content Creation",
        items: [
          "9. Grammarly – Grammar correction, proofreading, and writing improvement.",
          "10. QuillBot – Paraphrasing, summarization, and sentence improvement.",
        ],
      },
      {
        heading: "Image & Design",
        items: [
          "11. Canva – Create presentations, posters, social media graphics, and designs.",
          "12. Leonardo AI – Generate AI images, artwork, and creative visuals.",
          "13. Adobe Firefly – Generate and edit images using AI-powered creative tools.",
        ],
      },
      {
        heading: "Video & Audio",
        items: [
          "14. CapCut – Video editing, captions, and AI-assisted content creation.",
          "15. HeyGen – Create AI avatar videos and video presentations.",
          "16. ElevenLabs – AI voice generation, text-to-speech, and voiceovers.",
        ],
      },
      {
        heading: "Coding & Development",
        items: [
          "17. GitHub Copilot – Code suggestions, programming assistance, and debugging.",
          "18. Cursor – AI-assisted coding and software development.",
        ],
      },
      {
        heading: "Presentations, Productivity & Automation",
        items: [
          "19. Gamma – Generate presentations, documents, and visual content.",
          "20. Notion AI – Organize notes, manage projects, and summarize information.",
          "21. Zapier – Connect different applications and automate repetitive workflows.",
        ],
      },
    ],
    footerNote:
      "[!] Important Note: Most platforms offer free plans, but some features have usage limits, credits, or paid upgrades. Check current pricing before regular use.",
  },
  "secret-to-learning-machine-learning": {
    slug: "secret-to-learning-machine-learning",
    sections: [
      {
        heading: "1. Python Fundamentals",
        items: [
          "Variables and Data Types",
          "Loops and Functions",
          "Lists and Dictionaries",
          "NumPy",
          "Pandas",
          "Matplotlib and Seaborn",
        ],
      },
      {
        heading: "2. Mathematics & Statistics",
        items: [
          "Linear Algebra Basics",
          "Mean, Median and Variance",
          "Probability",
          "Standard Deviation",
          "Correlation",
          "Basic Calculus",
        ],
      },
      {
        heading: "3. Data Preprocessing",
        items: [
          "Handling Missing Values",
          "Removing Duplicates",
          "Encoding Categorical Data",
          "Feature Scaling",
          "Outlier Detection",
          "Train-Test Split",
        ],
      },
      {
        heading: "4. Core Machine Learning Algorithms",
        items: [
          "Linear Regression",
          "Logistic Regression",
          "Decision Trees",
          "Random Forest",
          "K-Nearest Neighbors (KNN)",
          "Support Vector Machines (SVM)",
          "K-Means Clustering",
        ],
      },
      {
        heading: "5. Model Evaluation",
        items: [
          "Accuracy, Precision and Recall",
          "F1-Score",
          "Confusion Matrix",
          "Mean Absolute Error (MAE) & Mean Squared Error (MSE)",
          "Cross-Validation",
          "Overfitting and Underfitting",
        ],
      },
      {
        heading: "Real-World Applications & Key Focus Areas",
        items: [
          "Applications: House price prediction, fraud detection, churn prediction, spam filtering, recommendations, customer segmentation, sales forecasting.",
          "Focus: Understand the problem before choosing an algorithm, prepare clean data, select relevant features, avoid data leakage, and evaluate models properly.",
        ],
      },
    ],
    footerNote:
      "→ Start with simple models, understand how they work, and gradually move toward advanced techniques.",
  },
  "top-100-full-stack-interview-questions": {
    slug: "top-100-full-stack-interview-questions",
    sections: [
      {
        heading: "HTML & CSS Interview Questions (1–15)",
        items: [
          "1. What is HTML?",
          "2. What are HTML5 semantic elements?",
          "3. Difference between div and span?",
          "4. What are block-level and inline elements?",
          "5. What is the difference between id and class?",
          "6. What are HTML forms?",
          "7. What is the purpose of the alt attribute?",
          "8. What is the difference between HTML and HTML5?",
          "9. What is CSS?",
          "10. Difference between margin and padding?",
          "11. What is the CSS Box Model?",
          "12. Difference between Flexbox and Grid?",
          "13. What are CSS selectors?",
          "14. What is CSS specificity?",
          "15. Difference between relative, absolute, and fixed positioning?",
        ],
      },
      {
        heading: "JavaScript Interview Questions (16–35)",
        items: [
          "16. What is JavaScript?",
          "17. Difference between var, let, and const?",
          "18. Difference between == and ===?",
          "19. What are JavaScript data types?",
          "20. What is hoisting?",
          "21. What is closure?",
          "22. What is the DOM?",
          "23. What is event bubbling?",
          "24. What is event delegation?",
          "25. Difference between null and undefined?",
          "26. What are arrow functions?",
          "27. What is the spread operator?",
          "28. What is destructuring?",
          "29. What are promises?",
          "30. Difference between async and await?",
          "31. What is the event loop?",
          "32. Difference between map(), filter(), and reduce()?",
          "33. What is callback hell?",
          "34. What is localStorage and sessionStorage?",
          "35. What is debouncing and throttling?",
        ],
      },
      {
        heading: "React.js Interview Questions (36–55)",
        items: [
          "36. What is React.js?",
          "37. What are components in React?",
          "38. Difference between functional and class components?",
          "39. What are props?",
          "40. What is state in React?",
          "41. What is the Virtual DOM?",
          "42. What is JSX?",
          "43. What are React Hooks?",
          "44. Explain useState().",
          "45. Explain useEffect().",
          "46. What is useContext()?",
          "47. What is useRef()?",
          "48. What is useMemo()?",
          "49. What is useCallback()?",
          "50. What is React Router?",
          "51. What is conditional rendering?",
          "52. What are controlled and uncontrolled components?",
          "53. What is prop drilling?",
          "54. What is Redux?",
          "55. How does React improve performance?",
        ],
      },
      {
        heading: "Node.js & Express.js Interview Questions (56–70)",
        items: [
          "56. What is Node.js?",
          "57. How does Node.js work?",
          "58. What is event-driven architecture?",
          "59. What is npm?",
          "60. What is Express.js?",
          "61. What is middleware in Express?",
          "62. What is routing in Express.js?",
          "63. Difference between Node.js and JavaScript?",
          "64. What is the Node.js event loop?",
          "65. What is package.json?",
          "66. What are REST APIs?",
          "67. What are HTTP methods?",
          "68. What is error handling in Express?",
          "69. What is CORS?",
          "70. What is JWT authentication?",
        ],
      },
      {
        heading: "Database & SQL Interview Questions (71–80)",
        items: [
          "71. What is DBMS?",
          "72. Difference between SQL and NoSQL?",
          "73. What is MongoDB?",
          "74. What is a collection in MongoDB?",
          "75. What is a document in MongoDB?",
          "76. Difference between SQL and MongoDB?",
          "77. What are primary keys and foreign keys?",
          "78. What is normalization?",
          "79. What is indexing?",
          "80. What is aggregation in MongoDB?",
        ],
      },
      {
        heading: "Full Stack & Web Architecture Questions (81–100)",
        items: [
          "81. What is Full Stack Development?",
          "82. Difference between frontend and backend?",
          "83. What happens when you enter a URL in a browser?",
          "84. What is client-server architecture?",
          "85. What is API integration?",
          "86. What is authentication and authorization?",
          "87. Difference between cookies and localStorage?",
          "88. What is HTTPS?",
          "89. What is Git and GitHub?",
          "90. What is version control?",
          "91. What is deployment?",
          "92. What is hosting?",
          "93. What is environment configuration?",
          "94. What is MVC architecture?",
          "95. What is responsive web design?",
          "96. What is WebSocket?",
          "97. What is server-side rendering (SSR)?",
          "98. What is REST API vs GraphQL?",
          "99. How do you secure a web application?",
          "100. Explain your Full Stack project architecture.",
        ],
      },
    ],
  },
  "top-tools-every-programmer-should-know": {
    slug: "top-tools-every-programmer-should-know",
    sections: [
      {
        heading: "1. Code Editors & IDEs",
        items: [
          "VS Code: Lightweight, fast, with a rich extension ecosystem",
          "PyCharm: Dedicated Python development environment",
          "IntelliJ IDEA: Popular for Java and enterprise applications",
        ],
      },
      {
        heading: "2. Version Control & Shell",
        items: [
          "Git: Distributed version control",
          "GitHub / GitLab / Bitbucket: Repository hosting & collaboration",
          "Bash / Zsh + Oh My Zsh + tmux: Productive command-line workflows",
        ],
      },
      {
        heading: "3. Package Managers, Compilers & Runtimes",
        items: [
          "npm / yarn (JavaScript), pip (Python), Homebrew (macOS), apt / yum (Linux)",
          "GCC / Clang (C/C++ compilers), JVM (Java), Node.js (JS runtime)",
          "Build Tools: Webpack, Make / CMake, Gradle / Maven",
        ],
      },
      {
        heading: "4. Debugging, Testing & Formatting",
        items: [
          "Chrome DevTools, PDB (Python), GDB (C/C++)",
          "Postman / Insomnia for API and backend endpoint testing",
          "ESLint, Flake8 / Black, Prettier for clean, consistent code",
        ],
      },
      {
        heading: "5. Cloud, DevOps & Bonus Tools",
        items: [
          "Docker (containers), Kubernetes (orchestration), GitHub Actions / Jenkins (CI/CD)",
          "Figma (UI/UX handoff), Notion / Obsidian (docs), Regex101 (regex testing)",
        ],
      },
    ],
  },
  "generative-ai-concepts-for-beginners": {
    slug: "generative-ai-concepts-for-beginners",
    sections: [
      {
        heading: "Core Generative AI Foundations",
        items: [
          "1. What is Generative AI? – AI that creates new content (text, images, audio, code) such as ChatGPT, DALL·E, Midjourney, and GitHub Copilot.",
          "2. Foundation Models – Large-scale pre-trained models (GPT, BERT, LLaMA) trained on massive datasets and adaptable to downstream tasks.",
          "3. Prompt Engineering – Crafting effective instructions using roles, context, and constraints (e.g., 'Act as a marketing expert. Write 5 hooks for a fitness brand.').",
          "4. Text & Code Generation – LLMs for writing/summarization and copilots for code generation and debugging.",
          "5. Image Generation – Diffusion models (DALL·E, Midjourney, Stable Diffusion) turning text prompts into visuals.",
        ],
      },
      {
        heading: "Applied Systems, Customization & Governance",
        items: [
          "6. Chatbots & Assistants – LLMs combined with memory, tool calling, LangChain, RAG, and Vector DBs.",
          "7. Fine-Tuning & Customization – Adapting base models with LoRA, Transfer Learning, and Prompt Tuning.",
          "8. Risks & Ethics – Addressing hallucinations, bias, and misuse with Responsible AI (transparency, explainability, fairness).",
          "9. Tools to Explore – OpenAI, Hugging Face, Google Gemini, Claude, Midjourney, RunwayML, Pika Labs.",
        ],
      },
    ],
  },
  "13-youtube-channels-more-than-college": {
    slug: "13-youtube-channels-more-than-college",
    sections: [
      {
        heading: "13 Recommended Engineering & Tech YouTube Channels",
        items: [
          "1. Cybersecurity – John Hammond",
          "2. Artificial Intelligence – Andrej Karpathy",
          "3. Web Development – Traversy Media",
          "4. Python – ArjanCodes",
          "5. DevOps – KodeKloud",
          "6. Cloud Computing – Google Cloud Tech",
          "7. Data Analytics – Alex The Analyst",
          "8. Digital Marketing – Ahrefs",
          "9. UI / UX Design – Mizko",
          "10. Blockchain – Patrick Collins",
          "11. React – Web Dev Simplified",
          "12. Java – Java Brains",
          "13. Networking – David Bombal",
        ],
      },
    ],
  },
  "ai-engineering-roadmap-18-modules": {
    slug: "ai-engineering-roadmap-18-modules",
    sections: [
      {
        heading: "Modules 01–06: Foundations, Data & Deep Learning",
        items: [
          "01. Mathematics & Foundations: Linear Algebra, Calculus, Probability & Statistics, Optimization, Discrete Mathematics",
          "02. Programming Fundamentals: Python, SQL, DSA, OOP, Git & GitHub, Linux & CLI",
          "03. Python for AI: NumPy, Pandas, Matplotlib, Scikit-learn, Jupyter Notebook, Python APIs",
          "04. Data Engineering: Data Collection, Cleaning, Preprocessing, ETL/ELT Pipelines, Data Warehousing, Feature Engineering",
          "05. Machine Learning: Supervised, Unsupervised, Reinforcement Learning, Regression/Classification, Clustering, Evaluation, Hyperparameter Tuning",
          "06. Deep Learning: Neural Networks, CNNs, RNNs & LSTMs, Transformers, PyTorch, TensorFlow, GPU Computing",
        ],
      },
      {
        heading: "Modules 07–12: NLP, LLMs, RAG, Agents & Frameworks",
        items: [
          "07. Natural Language Processing: Tokenization, Embeddings, Attention, Transformers, Classification, NER, Semantic Search",
          "08. Large Language Models: LLM Fundamentals, GPT Architecture, Open-Source LLMs, Prompt Engineering, Context Windows, Fine-Tuning, Quantization",
          "09. Generative AI: Text, Image, Audio & Video Generation, Diffusion Models, Multimodal AI, Vision-Language Models",
          "10. RAG Systems: Document Processing, Embeddings, Vector DBs, Chunking, Retrieval, Reranking, Hybrid Search, RAG Evaluation",
          "11. AI Agents: Agent Architecture, Tool & Function Calling, Agent Memory, Planning & Reasoning, Multi-Agent Systems, MCP, Orchestration",
          "12. AI Frameworks & Libraries: LangChain, LangGraph, LlamaIndex, Hugging Face, Transformers, vLLM, Ollama",
        ],
      },
      {
        heading: "Modules 13–18: Infra, MLOps, Security & Projects",
        items: [
          "13. Vector Databases & Storage: Pinecone, Weaviate, Milvus, Chroma, Qdrant, PostgreSQL + pgvector",
          "14. AI Backend & API Development: FastAPI, Flask, REST APIs, WebSockets, Auth, Background Jobs, Streaming",
          "15. MLOps & LLMOps: Experiment Tracking, Versioning, MLflow, DVC, Monitoring, CI/CD, Observability",
          "16. AI Infrastructure & Deployment: Docker, Kubernetes, Cloud, GPUs, Model Serving, Distributed Training, Ray, AWS / Azure / GCP",
          "17. AI Security & Governance: Prompt Injection Defense, Data Privacy, Model Security, AI Red Teaming, Guardrails, Responsible AI",
          "18. Real-World AI Projects: AI Chatbot, RAG Knowledge Assistant, AI Coding Assistant, Recommendation Engine, AI Research Agent",
        ],
      },
    ],
  },
  "100-percent-remote-hiring-companies": {
    slug: "100-percent-remote-hiring-companies",
    sections: [
      {
        heading: "100% Remote-Hiring Tech Companies (G Directory)",
        items: [
          "Gaggle – https://www.gaggle.net/",
          "Geckoboard – https://www.geckoboard.com",
          "General Assembly – https://generalassemb.ly/",
          "GEO Jobe – https://www.geo-jobe.com/",
          "Gerencianet – https://gerencianet.com.br",
          "GFT Technologies – https://www.gft.com/",
          "Ghost Foundation – https://ghost.org/",
          "Ghost Inspector – https://ghostinspector.com",
          "Giant Swarm – https://giantswarm.io",
          "GigSalad – https://www.gigsalad.com/",
          "GitBook – https://www.gitbook.com/",
          "GitHub – https://github.com/",
          "GitLab – https://about.gitlab.com/",
          "GitPrime – https://gitprime.com/",
          "Glitch – https://www.glitch.com/",
          "GoDaddy – https://www.godaddy.com/",
          "GOhiring – https://www.gohiring.com/",
          "Gojob – https://gojob.com/",
          "Grafana Labs – https://grafana.com/",
          "Granicus – https://granicus.com/",
          "Gremlin – https://gremlin.com",
          "Gridium – https://gridium.com",
          "Groove – https://www.groovehq.com",
          "Grubhub – https://www.grubhub.com/",
          "Gruntwork – https://www.gruntwork.io/",
        ],
      },
    ],
  },
  "hr-emails-off-campus-hiring": {
    slug: "hr-emails-off-campus-hiring",
    sections: [
      {
        heading: "Off-Campus Hiring HR Email Directory (1–30)",
        items: [
          "1. Hr@alarayan.com",
          "2. Wadaef2019@abdulla-fouad.com",
          "3. Hr.qrm@hotmail.com",
          "4. Rec@alojaimi.com",
          "5. Recruitment@rawabiholding.com",
          "6. Job.s6@hotmail.com",
          "7. Careers@dnata.com",
          "8. Hr@alesayi_motors.com",
          "9. CV@Arabianfal.com",
          "10. Recruiting.ksa@mcdermott.com",
          "11. Recruitment@aytb.com",
          "12. Wadaef@gtecorp.com",
          "13. Careers@nesr.com",
          "14. Recruit@farm.com.sa",
          "15. Info@alhumamlaw.com",
          "16. Hr1@gulfteksaudi.com",
          "17. Catcosa@catcosa.com",
          "18. Cv@tafear.com",
          "19. Recruitment@sraco.com.sa",
          "20. Info@atco.com.sa",
          "21. HRdepartmental@sa.yokogawa.com",
          "22. Recruitment@shadeco.com",
          "23. Klc.hr@alkafaa.com",
          "24. Kbr-amcdehr@kbr.com",
          "25. Recruitment@batook.com",
          "26. Career@shawarmer.com",
          "27. Hrsupport@archirodon.net",
          "28. Jobs@binajinah.com",
          "29. Marketing.np@nesma.com",
          "30. Cv@aldawaa.com.sa",
        ],
      },
      {
        heading: "Off-Campus Hiring HR Email Directory (31–59 Unique)",
        items: [
          "31. Careers@innosoft.sa",
          "32. M@startime.com.sa",
          "33. job@musk.sa.com",
          "34. Shababwatansa@gmail.com",
          "35. j@sabksa.com",
          "36. al.alshaikh@bonyan.sa",
          "37. ymohammed@innovest.com.sa",
          "38. s.alwadi@nhc.sa",
          "39. i.atassi@artar.com.sa",
          "40. oalkhunaizi@darwaemaar.com",
          "41. jobs@almasah.net",
          "42. recruitment.amjad@gmail.com",
          "43. jobrydlaw@gmail.com",
          "44. Job@almoosahospital.com.sa",
          "45. recruitment@almoosahospital.com.sa",
          "46. jobs@sghgroup.net",
          "47. career.dmm@sghgroup.net",
          "48. talent.acquisition@drsulaimanalhabib.com",
          "49. Careers@jhah.com",
          "50. hrd@alahsahospital.com.sa",
          "51. career@almanahospital.com.sa",
          "52. info@familycare.com.sa",
          "53. info@ramclinics.com",
          "54. HR.DSFHR@fakeeh.care",
          "55. career@mouwasat.com",
          "56. careers@dallah-hospital.com",
          "57. hr.phc@drsulaimanalhabib.com",
          "58. careers@almurjanhospital.com",
          "59. hiringnow.ksa@gmail.com",
        ],
      },
    ],
    footerNote: "→ Always tailor your subject line, attach a concise PDF resume, and verify official company domains before sharing personal documents.",
  },
  "automate-daily-life-using-ai": {
    slug: "automate-daily-life-using-ai",
    sections: [
      {
        heading: "Personal Life Automation (1–5)",
        items: [
          "1. AI Personal Assistant – Organize daily tasks, reminders, and schedules.",
          "2. Smart Expense Tracker – Extract payment screenshots/bills into a monthly spending sheet.",
          "3. Automatic Meal Planner – Build daily meal plans from preferences, ingredients, and budget.",
          "4. WhatsApp Message Summarizer – Summarize unread conversations and key updates.",
          "5. Smart Shopping List – Convert notes, recipes, and voice memos into categorized lists.",
        ],
      },
      {
        heading: "Work & Productivity Automation (6–10)",
        items: [
          "6. Meeting Summary Generator – Turn recordings into summaries, decisions, and action items.",
          "7. Email Assistant – Triage urgent emails and prepare draft replies.",
          "8. Automatic Excel Reports – Clean daily spreadsheets, compute metrics, and generate reports.",
          "9. AI Document Assistant – Query across multiple PDFs without reading every page.",
          "10. Daily News Digest – Aggregate selected topics into one morning summary.",
        ],
      },
      {
        heading: "Learning, Career & Recommended Tools (11–15)",
        items: [
          "11. Personal Learning Assistant – Convert articles, PDFs, and videos into notes, flashcards, and quizzes.",
          "12. Job Alert Automation – Monitor listings, filter by skills, and send targeted alerts.",
          "13. Interview Preparation Bot – Generate role-specific questions and evaluate practice answers.",
          "14. English Speaking Assistant – Review grammar and suggest clearer phrasing.",
          "15. AI Research Assistant – Gather reliable sources and structure research briefs.",
          "Tools: n8n, Make, Zapier, ChatGPT, Google Sheets, Telegram Bot, Power Automate.",
        ],
      },
    ],
  },
  "chatgpt-secret-prompts": {
    slug: "chatgpt-secret-prompts",
    sections: [
      {
        heading: "Strategy, Skills & Learning Prompts (1–5)",
        items: [
          "1. Personal Life Strategist: 'Act as my personal life strategist. Help me evaluate my current situation, identify areas that need improvement, set meaningful goals, and create a practical 90-day action plan.'",
          "2. Hidden Opportunities in Your Skills: 'Here are my skills and experiences: [insert details]. Identify 10 ways I can use them to create new career opportunities or earn additional income.'",
          "3. Understand Anything Through Analogies: 'Explain [complex topic] using simple real-life analogies. Break it into smaller concepts with beginner-friendly examples.'",
          "4. SQL Expert Mentor: 'Act as a senior SQL developer. Teach me SQL through real-world business scenarios, evaluate my queries, and gradually increase difficulty.'",
          "5. Personal Domain Mentor: 'Act as an experienced mentor in [field]. Guide me through important concepts, challenge my thinking, and suggest practical exercises.'",
        ],
      },
      {
        heading: "Habits, Problem Solving & Negotiation Prompts (6–10)",
        items: [
          "6. Morning Routine Designer: 'Act as a productivity coach. Design a realistic morning routine based on my lifestyle, schedule, and goals.'",
          "7. Root Cause Analysis (5 Whys): 'I am facing this problem: [describe]. Use the 5 Whys technique to identify root causes and suggest preventive solutions.'",
          "8. Negotiation Coach: 'Act as an experienced negotiation coach. Teach me how to negotiate salary and offers with realistic practice scenarios.'",
          "9. Personal Finance Strategy: 'Act as a personal finance educator. Build a monthly budget, emergency fund plan, and long-term savings strategy.'",
          "10. Action Plan Builder: 'I am facing this challenge: [describe]. Break it into smaller parts, explore solutions, and create a step-by-step action plan.'",
        ],
      },
    ],
  },
  "use-ai-for-smarter-career-decisions": {
    slug: "use-ai-for-smarter-career-decisions",
    sections: [
      {
        heading: "7-Step Career Decision Coach Prompt",
        items: [
          "Prompt: 'Act as my personal career and life decision coach. Help me think through an important decision clearly, logically, and without emotional confusion. Guide me one step at a time:'",
          "1. Understand my situation – Ask about the decision, current context, existing options, and deadlines.",
          "2. Find all possible options – Include obvious choices and overlooked middle paths.",
          "3. Break down each option – Advantages, risks, and 6-month vs 5-year impact.",
          "4. Check thinking for bias – Flag fear, peer/family pressure, overconfidence, or FOMO.",
          "5. Compare side by side – Pros/cons table, opportunity cost, and worst-case scenario.",
          "6. Recommend an option – Based on salary, growth, learning, location, and stability.",
          "7. Make an action plan – Clear next steps with a timeline.",
        ],
      },
      {
        heading: "Best Use Cases",
        items: [
          "Choosing between two job offers",
          "Service-based vs product-based companies",
          "MBA / M.Tech vs starting a job",
          "Switching from non-IT to IT",
          "Evaluating a bond or service agreement",
        ],
      },
    ],
  },
  "chatgpt-improve-job-search": {
    slug: "chatgpt-improve-job-search",
    sections: [
      {
        heading: "7-Step Job Search Strategist Prompt",
        items: [
          "Prompt: 'Act as a career strategist and help me find practical job-related opportunities based on my skills:'",
          "1. Ask about my skills, experience, and interests.",
          "2. Ask how much time I can invest daily or weekly.",
          "3. Suggest 3–5 realistic paths (Full-time, Remote, Internships, Freelance, Part-time).",
          "4. For each option: how it works, how beginners start, expected earning potential, and skills required.",
          "5. Recommend the best option for fastest start and long-term growth.",
          "6. Give a step-by-step action plan (first step today, application strategy, platforms).",
          "7. Highlight common beginner mistakes and how to avoid them.",
        ],
      },
    ],
  },
  "chatgpt-build-ats-resume": {
    slug: "chatgpt-build-ats-resume",
    sections: [
      {
        heading: "7-Step Resume Strategist Prompt",
        items: [
          "Prompt: 'Act as an expert resume strategist and help me create a job-winning resume for [TARGET ROLE]:'",
          "1. Ask about background (Education, Experience, Skills, Projects).",
          "2. Analyze current resume: identify weak sections and missing impact.",
          "3. Rewrite bullet points with action-driven language and quantified results.",
          "4. Optimize for ATS with relevant keywords and clean formatting.",
          "5. Improve summary statement, skills, work experience, and project descriptions.",
          "6. Tailor to specific job descriptions and remove unnecessary details.",
          "7. End with a final recruiter & ATS checklist.",
        ],
      },
    ],
  },
  "chatgpt-personality-development": {
    slug: "chatgpt-personality-development",
    sections: [
      {
        heading: "Interactive Personality Development Coach Prompt",
        items: [
          "Prompt: 'I want you to act as my personal personality development coach. Help me become more confident, mature, self-aware, socially comfortable, and effective in my personal and professional life.'",
          "• Assess personality through interactive questions and realistic scenarios instead of self-ratings.",
          "• Identify strengths and specific improvement areas (confidence, communication, emotional control, discipline, empathy, decision-making).",
          "• Analyze responses to point out patterns, blind spots, and unhelpful habits.",
          "• Teach calm, confident communication and provide small real-life practice challenges.",
          "• Track progress iteratively while staying constructive and authentic.",
        ],
      },
    ],
  },
};
