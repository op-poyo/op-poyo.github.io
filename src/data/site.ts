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
  degree: "Computer Science · UCL",
  timezone: "Europe/London",
  availability: "Open to opportunities",
  currently:
    "Training self-play RL agents for 1v1 Catan, building neural nets from scratch, and bouldering in London.",
  achievements: ["BMO2 Merit", "Top 100 UK Catan Player"],
  hobbies: ["Bouldering", "Puzzle games"],
  email: "hello@example.com",
  cvUrl: "/cv-placeholder.txt",
  about: [
    "I study Computer Science at UCL in London, mostly working on AI, machine learning, and algorithms — building neural networks, game-playing agents, and fast utilities from first principles.",
    "Outside of code, I picked up a BMO2 Merit, rank in the top 100 UK Catan players, and spend my spare time bouldering and playing puzzle games.",
  ],
  interests: ["AI & ML", "Algorithms", "Game AI", "PyTorch", "Computer Vision", "Systems"],
  socials: {
    github: "https://github.com/op-poyo",
    linkedin: "https://linkedin.com",
    email: "mailto:hello@example.com",
  },
  projects: [
    {
      title: "catan_1v1_bot",
      year: "2026",
      summary:
        "1v1 Settlers of Catan engine with heuristic, MCTS, and RL agents plus a live browser board UI.",
      details:
        "A complete 1v1 Settlers of Catan engine defaulting to Colonist.io rules (15 VP, balanced dice, friendly robber), paired with heuristic, information-set MCTS, and RL-ready agents plus a live SVG browser board.",
      highlights: [
        "Configurable 1v1 rules engine with bank, port, and bot-negotiated player trading",
        "Information-set MCTS agent with heuristic rollouts and priors",
        "Gym-style RL interface: 311 discrete actions & 906-float observation encoder",
        "Zero-build FastAPI + interactive SVG hex board UI to play live in the browser",
      ],
      tags: ["Python", "PyTorch", "FastAPI", "MCTS"],
      repo: "https://github.com/op-poyo/catan_1v1_bot",
    },
    {
      title: "fullhouse_poker_bot",
      year: "2026",
      summary:
        "6-max No-Limit Hold'em poker bot combining GTO/CFR+ tables, Bayesian opponent exploitation, and a CQL Q-network ensemble.",
      details:
        "A 6-max No-Limit Hold'em bot & paired evaluation harness built for the FullHouse Hackathon — combining precomputed equity & CFR+ tables, Bayesian opponent tracking, and an 8-member Conservative Q-Learning MLP ensemble.",
      highlights: [
        "Precomputed 169×169 equity tables, CFR+ Nash HU push/fold, and exact river equity enumeration",
        "Bayesian exploit bridge tracking per-opponent VPIP, PFR, AFq, and fold-to-bet across 400-hand matches",
        "8×256 bootstrapped CQL residual Q-network trained via 4-round DAgger on 27,200 matches (770k transitions)",
        "Paired held-out league evaluator & 2,000-state edge-case fuzzer (~1 ms average decision latency)",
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
        "Dual detector backends: pretrained DocAligner neural net + classical OpenCV contour pipeline",
        "Temporal corner smoothing with automatic capture triggered on page turns",
        "Perspective dewarping, illumination/shadow cleanup, and contrast enhancement",
        "Exports PNGs, multi-page image/searchable PDFs, and Tesseract OCR Markdown",
      ],
      tags: ["Python", "OpenCV", "CV"],
      repo: "https://github.com/op-poyo/book_scanner",
    },
  ] as Project[],
  experience: [
    {
      org: "University College London (UCL)",
      role: "Computer Science",
      period: "2024 — Present",
      location: "London, UK",
      type: "education",
      highlights: [
        "Focus on algorithms, machine learning, and systems programming.",
        "Built C/ncurses games, ML from scratch, and competitive programming tools.",
      ],
    },
    {
      org: "Acme Software Labs (Placeholder)",
      role: "Software Engineering Intern",
      period: "Summer 2026",
      location: "London, UK",
      type: "work",
      highlights: [
        "Placeholder entry — swap with your real experience in src/data/site.ts.",
        "Built internal tooling and improved pipeline latency.",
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
