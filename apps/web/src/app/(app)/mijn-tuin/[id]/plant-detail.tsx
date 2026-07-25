"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDateNl } from "@/lib/format";
import type { PlantListItem } from "@/types/plant";

type SaveGardenState = "idle" | "saving" | "saved" | "error";
type NotesState = "idle" | "saving" | "saved" | "error";
type DeleteState = "idle" | "confirming" | "deleting" | "error";

export function PlantDetail({
  plant,
}: {
  plant: PlantListItem;
}): React.ReactElement {
  const router = useRouter();
  const [saved, setSaved] = useState(plant.saved);
  const [saveGardenState, setSaveGardenState] = useState<SaveGardenState>("idle");
  const [notes, setNotes] = useState(plant.notes ?? "");
  const [notesState, setNotesState] = useState<NotesState>("idle");
  const [deleteState, setDeleteState] = useState<DeleteState>("idle");

  async function handleAddToGarden(): Promise<void> {
    setSaveGardenState("saving");
    try {
      const response = await fetch(`/api/plants/${plant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saved: true }),
      });
      if (!response.ok) {
        throw new Error("save failed");
      }
      setSaved(true);
      setSaveGardenState("saved");
    } catch {
      setSaveGardenState("error");
    }
  }

  async function handleSaveNotes(): Promise<void> {
    setNotesState("saving");
    try {
      const response = await fetch(`/api/plants/${plant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: notes.trim().length > 0 ? notes.trim() : null,
        }),
      });
      if (!response.ok) {
        throw new Error("save failed");
      }
      setNotesState("saved");
    } catch {
      setNotesState("error");
    }
  }

  async function handleDelete(): Promise<void> {
    setDeleteState("deleting");
    try {
      const response = await fetch(`/api/plants/${plant.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("delete failed");
      }
      router.push("/mijn-tuin");
      router.refresh();
    } catch {
      setDeleteState("error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/mijn-tuin"
        className="text-sm font-medium text-primary-700 underline underline-offset-2"
      >
        ← Terug naar Mijn Tuin
      </Link>

      {plant.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={plant.imageUrl}
          alt={plant.commonName}
          className="h-64 w-full rounded-lg object-cover"
        />
      ) : null}

      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          {plant.commonName}
        </h1>
        <p className="text-sm italic text-gray-500">{plant.scientificName}</p>
        <dl className="mt-2 flex flex-col gap-1 text-sm text-gray-600">
          <div>
            <dt className="inline font-medium">Betrouwbaarheid: </dt>
            <dd className="inline">{Math.round(plant.confidence * 100)}%</dd>
          </div>
          <div>
            <dt className="inline font-medium">Toegevoegd: </dt>
            <dd className="inline">{formatDateNl(plant.createdAt)}</dd>
          </div>
          {plant.location ? (
            <div>
              <dt className="inline font-medium">Locatie: </dt>
              <dd className="inline">{plant.location}</dd>
            </div>
          ) : null}
        </dl>
      </div>

      {!saved ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              void handleAddToGarden();
            }}
            disabled={saveGardenState === "saving" || saveGardenState === "saved"}
            className="rounded-lg bg-primary-600 px-4 py-3 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveGardenState === "saving"
              ? "Bezig met toevoegen…"
              : saveGardenState === "saved"
                ? "Toegevoegd aan Mijn Tuin ✓"
                : "Toevoegen aan Mijn Tuin"}
          </button>
          {saveGardenState === "error" ? (
            <p role="alert" className="text-sm text-red-600">
              Toevoegen is niet gelukt. Probeer het opnieuw.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="notes" className="text-sm font-medium text-gray-700">
          Notities
        </label>
        <textarea
          id="notes"
          rows={4}
          value={notes}
          onChange={(event) => {
            setNotes(event.target.value);
            setNotesState("idle");
          }}
          className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void handleSaveNotes();
            }}
            disabled={notesState === "saving"}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {notesState === "saving" ? "Bezig met opslaan…" : "Notities opslaan"}
          </button>
          {notesState === "saved" ? (
            <span className="text-sm text-primary-700">Opgeslagen ✓</span>
          ) : null}
          {notesState === "error" ? (
            <span role="alert" className="text-sm text-red-600">
              Opslaan mislukt.
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-gray-200 pt-4">
        {deleteState === "confirming" ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-gray-700">
              Weet je zeker dat je deze plant wilt verwijderen?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  void handleDelete();
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                Ja, verwijderen
              </button>
              <button
                type="button"
                onClick={() => setDeleteState("idle")}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Annuleren
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDeleteState("confirming")}
            disabled={deleteState === "deleting"}
            className="self-start text-sm font-medium text-red-600 underline underline-offset-2 disabled:opacity-60"
          >
            {deleteState === "deleting" ? "Bezig met verwijderen…" : "Plant verwijderen"}
          </button>
        )}
        {deleteState === "error" ? (
          <p role="alert" className="text-sm text-red-600">
            Verwijderen is niet gelukt. Probeer het opnieuw.
          </p>
        ) : null}
      </div>
    </div>
  );
}
