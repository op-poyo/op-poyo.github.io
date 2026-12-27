# op-poyo.github.io

Personal website built with Next.js (static export), TypeScript, Tailwind CSS v4, and Motion. Designed around a warm cream/espresso + matcha-green palette with a wide bento layout, an interactive hub-and-spoke skills graph, and a procedural scroll-growing forest canvas.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

To verify types and build the static site (`out/`):

```bash
pnpm typecheck
pnpm build
```

## How to Update & Customize

### 1. Text, Projects, Experience, Books & Music
Almost all content lives in one file: **`src/data/site.ts`**.

- **Header & Bio:** Edit `SITE.name`, `SITE.handle`, `SITE.subtitle`, `SITE.tagline`, `SITE.about`, and `SITE.interests`.
- **Status & Clock:** Edit `SITE.location`, `SITE.timezone` (IANA timezone string), `SITE.status`, and `SITE.availability`.
- **Email & Socials:** Update `SITE.email` and `SITE.socials` (`github`, `linkedin`, `email`).
- **Projects:** Edit `SITE.projects` (currently 4 cards in a 2×2 grid). Each item supports `title`, `year`, `summary`, `tags`, `repo`, and optional `demo`.
- **Experience & Education:** Edit `SITE.experience`. Each item expands on click to show `highlights`. Set `type: "education"` or `"work"` for the icon.
- **Playground (Books & Music):** Edit `SITE.books` and `SITE.tracks`.

### 2. Replace the CV PDF
1. Drop your real PDF into `public/cv.pdf` (and delete `public/cv-placeholder.txt`).
2. Update `SITE.cvUrl` in `src/data/site.ts` to `"/cv.pdf"`. The CV buttons are hidden while it still points at the placeholder.

### 3. Edit the Skills Graph
Open **`src/components/skills-graph-tile.tsx`**:
- Add or move nodes in `NODES`. Set `kind` to `"language"` (matcha hub), `"topic"` (bronze hub), or `"specific"` (branching leaf).
- Optionally add `projects: ["repo_name"]` on any node so hovering it displays where that skill was used.
- Add connections in `EDGES`. Set `bridge: true` for dashed backbone links between Languages and Key Topics.

### 4. Tune the Growing Forest Background
Open **`src/components/forest-background.tsx`**:
- **Tree count / placement / height:** Edit `treeSeeds` inside `buildForest` (`xRatio` is horizontal position `0..1`, `trunkLen` is base trunk height, `maxDepth` controls branching complexity, `startP` controls when the tree starts sprouting during scroll, `layer` is `0` far / `1` mid / `2` near).
- **Visibility:** Adjust `layerAlpha` (`[0.2, 0.3, 0.44]`) inside `render`.
- **Leaf density:** Adjust `leafCount` inside `growRecursive`.

### 5. Colours & Theme
All light and dark mode colours are CSS variables in **`src/app/globals.css`** under `:root` (light) and `.dark` (dark):
- `--bg-page`, `--bg-card`, `--bg-card-subtle`
- `--border-card`, `--border-hover`
- `--text-primary`, `--text-secondary`, `--text-muted`
- `--accent`, `--accent-strong`, `--accent-soft-bg`, `--accent-soft-border`, `--accent-soft-text`
- `--bronze`

Both the Skills Graph and the Forest Canvas read these CSS variables automatically.

### 6. Layout & Sections
- **`src/app/page.tsx`**: Page order (Start Screen → Bento Grid → Bottom Contact) and column spans (`md:col-span-*`).
- **`src/components/hero-screen.tsx`**: Opening full-screen name/title and scroll-out animation.
- **`src/components/contact-tile.tsx`**: Bottom scroll-in "Let's connect & build." section.
- **`src/components/floating-dock.tsx`**: Bottom magnifying dock links and Light/Dark theme toggle.

## Publishing for Free Forever

A GitHub Actions workflow is already included at **`.github/workflows/deploy.yml`**.

### Option A: GitHub Pages (`https://op-poyo.github.io`)
1. When you are ready to publish, switch this repository from **Private** to **Public** (GitHub Pages on the free plan requires a public repository; keep it private while drafting).
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` — the workflow builds `out/` and deploys automatically.

### Option B: Keep the Repo Private (Cloudflare Pages)
If you want the source repo to stay private forever while hosting for free:
1. Connect this private repo to **Cloudflare Pages** (free tier, unlimited bandwidth).
2. Set build command to `pnpm build` and build output directory to `out`.
