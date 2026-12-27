"use client";

import { useState } from "react";
import type { Building } from "@/lib/village-data";
import type { BotSummary } from "@/lib/bots";
import VillageMap from "./VillageMap";
import BuildingPanel from "./BuildingPanel";

interface Props { buildings: Building[]; botsByBuilding: Record<string, BotSummary[]> }

export default function VillageExplorer({ buildings, botsByBuilding }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = buildings.find((b) => b.id === selectedId) ?? null;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="glass overflow-hidden rounded-2xl p-2 sm:p-4">
        <VillageMap buildings={buildings} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      <BuildingPanel building={selected} bots={selected ? botsByBuilding[selected.id] ?? [] : []} />
    </div>
  );
}
