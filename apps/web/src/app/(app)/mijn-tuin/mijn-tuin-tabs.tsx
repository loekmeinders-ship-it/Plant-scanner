"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDateNl } from "@/lib/format";
import type { PlantListItem } from "@/types/plant";

type Tab = "tuin" | "geschiedenis";

export function MijnTuinTabs({
  plants,
}: {
  plants: PlantListItem[];
}): React.ReactElement {
  const [tab, setTab] = useState<Tab>("tuin");
  const [query, setQuery] = useState("");

  const savedPlants = useMemo(() => plants.filter((p) => p.saved), [plants]);

  const filteredSavedPlants = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return savedPlants;
    }
    return savedPlants.filter(
      (plant) =>
        plant.commonName.toLowerCase().includes(normalized) ||
        plant.scientificName.toLowerCase().includes(normalized),
    );
  }, [savedPlants, query]);

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" className="flex gap-2 border-b border-gray-200">
        <button
          type="button"
          id="tab-tuin"
          role="tab"
          aria-selected={tab === "tuin"}
          aria-controls="panel-tuin"
          onClick={() => setTab("tuin")}
          className={`px-4 py-2 text-sm font-medium ${
            tab === "tuin"
              ? "border-b-2 border-primary-600 text-primary-700"
              : "text-gray-500"
          }`}
        >
          Mijn Tuin
        </button>
        <button
          type="button"
          id="tab-geschiedenis"
          role="tab"
          aria-selected={tab === "geschiedenis"}
          aria-controls="panel-geschiedenis"
          onClick={() => setTab("geschiedenis")}
          className={`px-4 py-2 text-sm font-medium ${
            tab === "geschiedenis"
              ? "border-b-2 border-primary-600 text-primary-700"
              : "text-gray-500"
          }`}
        >
          Fotogeschiedenis
        </button>
      </div>

      {tab === "tuin" ? (
        <div
          id="panel-tuin"
          role="tabpanel"
          aria-labelledby="tab-tuin"
          className="flex flex-col gap-4"
        >
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Zoek op naam…"
            aria-label="Zoek op naam"
            className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
          />

          {filteredSavedPlants.length === 0 ? (
            <EmptyState
              showScanLink={savedPlants.length === 0}
              message={
                savedPlants.length === 0
                  ? "Nog geen planten in je tuin."
                  : "Geen planten gevonden voor deze zoekopdracht."
              }
            />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {filteredSavedPlants.map((plant) => (
                <PlantCard key={plant.id} plant={plant} />
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div
          id="panel-geschiedenis"
          role="tabpanel"
          aria-labelledby="tab-geschiedenis"
          className="flex flex-col gap-2"
        >
          {plants.length === 0 ? (
            <EmptyState showScanLink message="Nog geen scans." />
          ) : (
            <ul className="flex flex-col gap-2">
              {plants.map((plant) => (
                <HistoryRow key={plant.id} plant={plant} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({
  showScanLink,
  message,
}: {
  showScanLink: boolean;
  message: string;
}): React.ReactElement {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 px-4 py-10 text-center">
      <p className="text-sm text-gray-500">{message}</p>
      {showScanLink ? (
        <Link
          href="/scan"
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          Scan een plant
        </Link>
      ) : null}
    </div>
  );
}

function PlantCard({ plant }: { plant: PlantListItem }): React.ReactElement {
  return (
    <li>
      <Link
        href={`/mijn-tuin/${plant.id}`}
        className="flex flex-col gap-2 rounded-lg border border-gray-200 p-2 transition-colors hover:border-primary-300"
      >
        {plant.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={plant.imageUrl}
            alt={plant.commonName}
            className="aspect-square w-full rounded-md object-cover"
          />
        ) : (
          <div className="aspect-square w-full rounded-md bg-gray-100" aria-hidden="true" />
        )}
        <div>
          <p className="truncate text-sm font-medium text-gray-900">
            {plant.commonName}
          </p>
          <p className="text-xs text-gray-500">{formatDateNl(plant.createdAt)}</p>
        </div>
      </Link>
    </li>
  );
}

function HistoryRow({ plant }: { plant: PlantListItem }): React.ReactElement {
  return (
    <li>
      <Link
        href={`/mijn-tuin/${plant.id}`}
        className="flex items-center gap-3 rounded-lg border border-gray-200 p-2 transition-colors hover:border-primary-300"
      >
        {plant.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={plant.imageUrl}
            alt={plant.commonName}
            className="h-14 w-14 flex-shrink-0 rounded-md object-cover"
          />
        ) : (
          <div
            className="h-14 w-14 flex-shrink-0 rounded-md bg-gray-100"
            aria-hidden="true"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {plant.commonName}
          </p>
          <p className="text-xs text-gray-500">{formatDateNl(plant.createdAt)}</p>
        </div>
        {plant.saved ? (
          <span className="flex-shrink-0 rounded-full bg-primary-100 px-2 py-1 text-xs font-medium text-primary-700">
            In tuin
          </span>
        ) : null}
      </Link>
    </li>
  );
}
