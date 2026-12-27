export interface Project {
  title: string;
  year: string;
  summary: string;
  details: string;
  highlights: string[];
  tags: string[];
  repo?: string;
  demo?: string;
  image?: string;
  isPrivate?: boolean;
}

export interface ExperienceItem {
  org: string;
  role: string;
  period: string;
  location: string;
  type: "work" | "education";
  highlights: string[];
}

export interface AchievementItem {
  title: string;
  result: string;
}

export interface BookItem {
  title: string;
  author: string;
  note: string;
  spineColor: string;
}

export interface TrackItem {
  title: string;
  artist: string;
  vibe: string;
}

export const SITE = {
  name: "Nathan Xu",
  handle: "op-poyo",
  greeting: "Hey, I'm Nathan",
  subtitle: "AI & Machine Learning · Game AI · Building from scratch",
  tagline:
    "Game-playing agents, neural networks from first principles, computer vision, and small tools I actually use.",
  location: "London, UK",
  degree: "MEng Robotics & AI · UCL",
  timezone: "Europe/London",
  availability: "Open to opportunities",
  currently:
    "Scaling self-play RL for 1v1 Catan (60% vs jvstokes), building a 6-max Hold'em bot for FullHouse, and bouldering in London.",
  achievements: [
    "BAO Gold",
    "UK AI Olympiad Gold",
    "BPhO Gold",
    "BMO2 Merit",
    "Top 100 UK Catan",
  ],
  achievementList: [
    { title: "British Algorithmic Olympiad", result: "Gold" },
    { title: "UK AI Olympiad", result: "Gold" },
    { title: "British Physics Olympiad", result: "Gold" },
    { title: "BMO2", result: "Merit" },
    { title: "Ritangle", result: "4th / 2,000+" },
    { title: "Everesteer AI Hackathon", result: "4th place" },
    { title: "National Cipher Challenge", result: "Medallist" },
    { title: "M3 MathWorks Challenge", result: "Hon. Mention" },
    { title: "UK Catan Ranking", result: "Top 100" },
  ] satisfies AchievementItem[],
  hobbies: ["Bouldering", "Poker", "Chess", "Puzzle games", "Running"],
  email: "nathan.xu.26@ucl.ac.uk",
  // CV buttons stay hidden until this points at a real file such as "/cv.pdf".
  cvUrl: "/cv-placeholder.txt",
  about: [
    "I study MEng Robotics and Artificial Intelligence at UCL in London, mostly working on machine learning, game-playing agents, computer vision, and algorithms — building neural networks and tools from first principles.",
    "Outside of code, I picked up Gold medals in the British Algorithmic, UK AI, and British Physics Olympiads, BMO2 Merit, and a top 100 UK Catan ranking — and spend my spare time bouldering, playing poker and chess, and running.",
  ],
  interests: ["AI & ML", "Algorithms", "Game AI", "PyTorch", "Computer Vision", "Systems"],
  socials: {
    github: "https://github.com/op-poyo",
    linkedin: "https://linkedin.com/in/nathan-xu-",
    email: "mailto:nathan.xu.26@ucl.ac.uk",
  },
  projects: [
    {
      title: "catan_1v1_bot",
      year: "2026",
      summary:
        "1v1 Settlers of Catan engine with self-play RL (60% vs jvstokes), MCTS, a browser SVG UI, and live Colonist.io overlays.",
      details:
        "A complete 1v1 Settlers of Catan engine defaulting to Colonist.io rules (15 VP, balanced dice, friendly robber), paired with heuristic, information-set MCTS, and self-play RL agents plus a live browser board and Colonist.io move-suggestion overlays.",
      highlights: [
        "Self-play neural network reached a 60% win rate vs the published jvstokes bot (300 seat-swapped games) and 87% vs heuristic",
        "Gym-style RL interface (311 discrete actions, 906-float observations) plus information-set MCTS (15/24 wins vs heuristic)",
        "Chrome extension and Windows app displaying live move suggestions and win estimates on Colonist.io",
        "Zero-build FastAPI + interactive SVG hex board UI with configurable 1v1 rules and bot-negotiated trading",
      ],
      tags: ["Python", "PyTorch", "FastAPI", "MCTS"],
      repo: "https://github.com/op-poyo/catan_1v1_bot",
    },
    {
      title: "fullhouse_poker_bot",
      year: "2026",
      summary:
        "6-max No-Limit Hold'em poker bot combining GTO/CFR+ tables, Bayesian opponent exploitation, and CQL Q-network ensembles.",
      details:
        "A 6-max No-Limit Hold'em bot & paired evaluation harness built over 8+ versions for the FullHouse Hackathon — combining precomputed equity & real-time CFR+ river solving, Bayesian opponent modelling, and pre/post-flop Conservative Q-Learning residual Q-networks.",
      highlights: [
        "Precomputed 169×169 preflop equity tables, CFR+ Nash push/fold, exact river enumeration, and real-time CFR+ river solver",
        "Bayesian exploit bridge tracking per-opponent VPIP, PFR, AFq, and fold-to-bet across 400-hand matches",
        "Pre-flop and post-flop CQL residual Q-network ensembles trained via multi-round DAgger on 27,200+ matches",
        "v8 scored +10,862 against 12 unseen public GitHub bots (+1,154 over v7), with ~1 ms average decision latency",
      ],
      tags: ["Python", "NumPy", "CFR+", "RL"],
      isPrivate: true,
    },
    {
      title: "ai_from_scratch",
      year: "2026",
      summary:
        "Regression, MLP, CNN, and RNN implemented from first principles in Python and NumPy without ML frameworks.",
      details:
        "Eight progressive notebooks implementing neural networks from first principles — starting with a single neuron in pure Python and building up to vectorized NumPy MLPs, learnable CNNs, and an RNN with BPTT.",
      highlights: [
        "Hand-derived gradients & backprop verified numerically against PyTorch",
        "Fixed-feature CNN (94.46% MNIST) & full learnable-kernel CNN (92.25% MNIST)",
        "Vanilla RNN trained with backprop through time on Seattle weather (59.15% vs 47.4% baseline)",
        "Built without ML frameworks to internalize every matrix multiply and derivative",
      ],
      tags: ["Python", "NumPy", "Jupyter"],
      repo: "https://github.com/op-poyo/ai_from_scratch",
    },
    {
      title: "book_scanner",
      year: "2026",
      summary:
        "Real-time webcam page detection combining classical OpenCV contour pipelines with DocAligner.",
      details:
        "Real-time and batch book scanner supporting webcams, video, and image folders — detecting single pages or two-page spreads, warping them flat, cleaning shadows, and exporting searchable PDFs or Markdown.",
      highlights: [
        "Dual interchangeable detector backends: pretrained DocAligner neural net + classical OpenCV contour pipeline",
        "Temporal corner smoothing with automatic capture triggered on page turns",
        "Perspective dewarping, illumination/shadow cleanup, and contrast enhancement backed by 27 automated tests",
        "Exports PNGs, multi-page image/searchable PDFs, and Tesseract OCR Markdown",
      ],
      tags: ["Python", "OpenCV", "CV"],
      repo: "https://github.com/op-poyo/book_scanner",
    },
  ] as Project[],
  experience: [
    {
      org: "University College London (UCL)",
      role: "MEng Robotics and Artificial Intelligence",
      period: "2026 — 2030",
      location: "London, UK",
      type: "education",
      highlights: [
        "First-year modules: Maths, Mechanics, Programming (C), and Mechatronics.",
        "4th place at Everesteer AI Market-Forecasting Hackathon (+28% on virtual stake over 4 live rounds using LightGBM & embargoed walk-forward validation).",
        "Built Relic Rush (C/ncurses game with BFS, Dijkstra & A* pathfinding) and Cam Climber (mechanical pipe-climbing robot CAD in Fusion 360).",
      ],
    },
    {
      org: "AirHive",
      role: "Data Visualisation Intern · Carbon Capture Start-up",
      period: "July — Aug 2025",
      location: "London, UK",
      type: "work",
      highlights: [
        "Built a Python system to organise, compare, and visualise lab data from ~70 daily carbon-absorption runs (~3 months of data), adopted by the company for ongoing use.",
        "Automated cleaning, parsing, and standardising of raw sensor readings across both live recordings and the historical backlog.",
        "Produced visual comparisons of sorbent performance and absorption rates used by the R&D team for material selection.",
      ],
    },
    {
      org: "King's College London Mathematics School",
      role: "A-levels · Maths A*, Physics A*, Further Maths A",
      period: "2024 — 2026",
      location: "London, UK",
      type: "education",
      highlights: [
        "Gold medals in the British Algorithmic Olympiad, UK AI Olympiad, and British Physics Olympiad (BPhO); BMO2 Merit.",
        "Ritangle 4th of 2,000+ teams, British Informatics Olympiad Recognition, and M3 MathWorks Modelling Challenge Honourable Mention.",
      ],
    },
    {
      org: "Queen Elizabeth's School, Barnet",
      role: "GCSEs (Nine 9s, One 8) & Maths Competition Tutor",
      period: "2019 — 2024",
      location: "London, UK",
      type: "education",
      highlights: [
        "National Cipher Challenge Medallist; tutored 4 younger students for UKMT Maths Challenges — all 4 won Gold and qualified for follow-on rounds.",
        "Young Leader for a local Scout group (3 years), helping run weekly sessions and trips for ~20 young people.",
      ],
    },
  ] satisfies ExperienceItem[],
  books: [
    {
      title: "Reinforcement Learning: An Introduction",
      author: "Sutton & Barto",
      note: "The bible for RL intuition and value methods.",
      spineColor: "bg-[#3E6240] dark:bg-[#7FA87E]",
    },
    {
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      note: "The cleanest mental model for systems design.",
      spineColor: "bg-[#628761] dark:bg-[#9BC09A]",
    },
    {
      title: "Project Hail Mary",
      author: "Andy Weir",
      note: "Pure problem-solving joy from start to finish.",
      spineColor: "bg-[#8D6D52] dark:bg-[#B69374]",
    },
  ] satisfies BookItem[],
  tracks: [
    { title: "Aruarian Dance", artist: "Nujabes", vibe: "Late-night coding" },
    { title: "Everything In Its Right Place", artist: "Radiohead", vibe: "Deep focus" },
    { title: "Midnight Pretenders", artist: "Tomoko Aran", vibe: "Evening walk" },
  ] satisfies TrackItem[],
};

export const HAS_CV = !SITE.cvUrl.includes("placeholder");
