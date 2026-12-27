"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { Building } from "@/lib/village-data";

interface Props {
  buildings: Building[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function Structure({ b, active }: { b: Building; active: boolean }) {
  const { x, y, w, h, d, accent } = b;
  const cols = Math.max(2, Math.floor(w / 26));
  const rows = Math.max(2, Math.floor(h / 30));
  const cw = w / cols;
  const rh = h / rows;
  const roof = `${x},${y} ${x + d},${y - d / 2} ${x + w + d},${y - d / 2} ${x + w},${y}`;
  const side = `${x + w},${y} ${x + w + d},${y - d / 2} ${x + w + d},${y + h - d / 2} ${x + w},${y + h}`;

  return (
    <>
      <ellipse cx={x + (w + d) / 2} cy={y + h + 6} rx={(w + d) / 1.6} ry={10} fill={accent} opacity={active ? 0.28 : 0.1} />
      <rect x={x} y={y} width={w} height={h} fill="#12142b" stroke={accent} strokeOpacity={active ? 1 : 0.55} strokeWidth={active ? 2 : 1} />
      <polygon points={side} fill="#0a0c1d" stroke={accent} strokeOpacity={0.4} />
      <polygon points={roof} fill={accent} fillOpacity={active ? 0.5 : 0.28} stroke={accent} strokeOpacity={0.7} />
      {Array.from({ length: rows }).map((_, j) =>
        Array.from({ length: cols }).map((__, i) => {
          const lit = (i * 7 + j * 3) % 3 !== 0;
          return (
            <rect key={`${i}-${j}`} x={x + i * cw + cw * 0.25} y={y + j * rh + rh * 0.3}
              width={cw * 0.5} height={rh * 0.4} rx={1.5}
              fill={lit ? accent : "#1b1e3d"} opacity={lit ? 0.75 : 0.9} />
          );
        })
      )}
      {active && (
        <motion.circle cx={x + (w + d) / 2} cy={y - d / 4 - 8} r={5} fill={accent}
          animate={{ r: [4, 9, 4], opacity: [1, 0.3, 1] }} transition={{ duration: 1.8, repeat: Infinity }} />
      )}
    </>
  );
}

export default function VillageMap({ buildings, selectedId, onSelect }: Props) {
  const [hoverId, setHoverId] = useState<string | null>(null);

  return (
    <svg viewBox="0 0 1000 660" role="group" aria-label="Interactive map of the Bots Village" className="h-auto w-full select-none">
      <defs>
        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#8b5cf6" strokeOpacity="0.08" />
        </pattern>
      </defs>
      <rect width="1000" height="660" fill="url(#grid)" />

      {/* Streets */}
      <g stroke="#22d3ee" strokeOpacity="0.22" strokeWidth="2" strokeDasharray="6 8" fill="none">
        <path d="M0 305H1000" />
        <path d="M0 492H1000" />
        <path d="M500 40V660" />
      </g>

      {buildings.map((b) => {
        const active = b.id === selectedId || b.id === hoverId;
        return (
          <motion.g
            key={b.id}
            role="button"
            tabIndex={0}
            aria-label={b.name}
            aria-pressed={b.id === selectedId}
            className="cursor-pointer outline-none [&:focus-visible_rect:first-of-type]:stroke-white"
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            onMouseEnter={() => setHoverId(b.id)}
            onMouseLeave={() => setHoverId(null)}
            onFocus={() => setHoverId(b.id)}
            onBlur={() => setHoverId(null)}
            onClick={() => onSelect(b.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(b.id); }
            }}
          >
            <Structure b={b} active={active} />
            <text x={b.x + (b.w + b.d) / 2} y={b.y + b.h + 30} textAnchor="middle"
              className="fill-slate-200 font-display" fontSize="14" fontWeight={active ? 600 : 400}>
              {b.name}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
