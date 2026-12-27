// Layout of the village. Which bots live where comes from the database.
export interface Building {
  id: string;
  name: string;
  blurb: string;
  accent: string;
  /** Position and size in the 1000x660 SVG village space. */
  x: number; y: number; w: number; h: number; d: number;
  /** Slugs of built-in bots that work here. */
  botSlugs: string[];
  /** Also shows the signed-in user's own bots. */
  includeCustom?: boolean;
  /** Buildings without bots link to a section of the app instead. */
  href?: string;
  hrefLabel?: string;
}

export const BUILDINGS: Building[] = [
  {
    id: "research", name: "AI Research Center", accent: "#22d3ee", botSlugs: ["nova"],
    blurb: "Literature review, paper analysis and technical deep dives.",
    x: 110, y: 130, w: 130, h: 110, d: 50,
  },
  {
    id: "coding", name: "Coding Laboratory", accent: "#8b5cf6", botSlugs: ["pyra", "webb"],
    blurb: "Build, refactor and review software.",
    x: 400, y: 110, w: 120, h: 130, d: 50,
  },
  {
    id: "cyber", name: "Cybersecurity Center", accent: "#3b82f6", botSlugs: ["aegis", "cipher"],
    blurb: "Defensive security, threat modeling and authorized testing.",
    x: 700, y: 130, w: 130, h: 110, d: 50,
  },
  {
    id: "houses", name: "Bot Houses", accent: "#a78bfa", botSlugs: ["echo", "quill", "ledger"], includeCustom: true,
    blurb: "Everyday helpers for writing, analysis and organization. Your own bots live here too.",
    x: 60, y: 360, w: 120, h: 90, d: 44,
  },
  {
    id: "data", name: "Data Science Center", accent: "#22d3ee", botSlugs: ["delta", "tensor", "deepa"],
    blurb: "Analysis, modeling and neural network engineering.",
    x: 290, y: 360, w: 140, h: 100, d: 50,
  },
  {
    id: "automation", name: "Automation Center", accent: "#8b5cf6", botSlugs: ["flux"],
    blurb: "Workflows that run on their own, with approvals where it matters.",
    x: 520, y: 370, w: 120, h: 90, d: 44,
  },
  {
    id: "marketplace", name: "AI Marketplace", accent: "#3b82f6", botSlugs: [],
    blurb: "Discover, try and add bots from the community.",
    x: 740, y: 350, w: 140, h: 100, d: 50,
    href: "/marketplace", hrefLabel: "Browse the marketplace",
  },
  {
    id: "control", name: "Bot Control Center", accent: "#22d3ee", botSlugs: [],
    blurb: "Assign tasks, watch progress and review every agent run.",
    x: 430, y: 510, w: 140, h: 90, d: 50,
    href: "/tasks", hrefLabel: "Open task dashboard",
  },
];
