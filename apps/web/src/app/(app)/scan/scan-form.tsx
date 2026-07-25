"use client";

import { useRef, useState, type ChangeEvent } from "react";
import type {
  IdentifyResponse,
  IdentifySuccessResponse,
  IdentifyMatch,
} from "@/app/api/identify/route";

type ScanState =
  | { status: "idle" }
  | { status: "loading"; previewUrl: string }
  | { status: "success"; result: IdentifySuccessResponse }
  | { status: "error"; message: string; previewUrl: string | null };

type SaveState = "idle" | "saving" | "saved" | "error";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function ScanForm(): React.ReactElement {
  const [state, setState] = useState<ScanState>({ status: "idle" });
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelected(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setState({
        status: "error",
        message: "Alleen JPEG, PNG of WebP-foto's zijn toegestaan.",
        previewUrl: null,
      });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setState({
        status: "error",
        message: "De foto is te groot (max 10 MB).",
        previewUrl: null,
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setState({ status: "loading", previewUrl });
    setSaveState("idle");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/identify", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as IdentifyResponse;

      if (!response.ok || "error" in result) {
        setState({
          status: "error",
          message:
            "error" in result
              ? result.error
              : "Er is iets misgegaan. Probeer het opnieuw.",
          previewUrl,
        });
        return;
      }

      setState({ status: "success", result });
    } catch {
      setState({
        status: "error",
        message:
          "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.",
        previewUrl,
      });
    }
  }

  async function handleSaveToGarden(plantId: string): Promise<void> {
    setSaveState("saving");
    try {
      const response = await fetch(`/api/plants/${plantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ saved: true }),
      });
      if (!response.ok) {
        throw new Error("save failed");
      }
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function reset(): void {
    setState({ status: "idle" });
    setSaveState("idle");
  }

  return (
    <div className="flex flex-col gap-6">
      {state.status === "idle" ? (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="rounded-lg bg-primary-600 px-4 py-3 font-medium text-white transition-colors hover:bg-primary-700"
          >
            Maak een foto
          </button>
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            className="rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Kies uit galerij
          </button>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelected}
            className="hidden"
            aria-label="Maak een foto van een plant"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelected}
            className="hidden"
            aria-label="Kies een foto van een plant uit je galerij"
          />
        </div>
      ) : null}

      {state.status === "loading" ? (
        <div className="flex flex-col items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={state.previewUrl}
            alt="Geselecteerde foto van de plant"
            className="h-64 w-full rounded-lg object-cover"
          />
          <div
            className="flex items-center gap-2 text-sm text-gray-600"
            role="status"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent"
            />
            Plant herkennen…
          </div>
        </div>
      ) : null}

      {state.status === "error" ? (
        <div className="flex flex-col items-center gap-4 text-center">
          {state.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={state.previewUrl}
              alt="Geselecteerde foto van de plant"
              className="h-64 w-full rounded-lg object-cover"
            />
          ) : null}
          <p role="alert" className="text-sm text-red-600">
            {state.message}
          </p>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Probeer opnieuw
          </button>
        </div>
      ) : null}

      {state.status === "success" ? (
        <ScanResult
          result={state.result}
          saveState={saveState}
          onSave={() => {
            void handleSaveToGarden(state.result.plantId);
          }}
          onReset={reset}
        />
      ) : null}
    </div>
  );
}

function MatchRow({ match }: { match: IdentifyMatch }): React.ReactElement {
  return (
    <li className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm">
      <span>
        {match.commonName}{" "}
        <span className="italic text-gray-500">({match.scientificName})</span>
      </span>
      <span className="text-gray-500">
        {Math.round(match.confidence * 100)}%
      </span>
    </li>
  );
}

function ScanResult({
  result,
  saveState,
  onSave,
  onReset,
}: {
  result: IdentifySuccessResponse;
  saveState: SaveState;
  onSave: () => void;
  onReset: () => void;
}): React.ReactElement {
  return (
    <div className="flex flex-col gap-4">
      {result.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={result.imageUrl}
          alt={`Foto van ${result.bestMatch.commonName}`}
          className="h-64 w-full rounded-lg object-cover"
        />
      ) : null}

      <div className="rounded-lg border border-gray-200 p-4">
        <p className="text-lg font-semibold text-gray-900">
          {result.bestMatch.commonName}
        </p>
        <p className="text-sm italic text-gray-500">
          {result.bestMatch.scientificName}
        </p>
        <p className="mt-1 text-sm font-medium text-primary-700">
          {Math.round(result.bestMatch.confidence * 100)}% zekerheid
        </p>
      </div>

      {result.alternatives.length > 0 ? (
        <div>
          <h2 className="mb-2 text-sm font-medium text-gray-700">
            Andere mogelijke matches
          </h2>
          <ul className="flex flex-col gap-2">
            {result.alternatives.map((match) => (
              <MatchRow key={match.scientificName} match={match} />
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={saveState === "saving" || saveState === "saved"}
          className="rounded-lg bg-primary-600 px-4 py-3 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveState === "saving"
            ? "Bezig met toevoegen…"
            : saveState === "saved"
              ? "Toegevoegd aan Mijn Tuin ✓"
              : "Toevoegen aan Mijn Tuin"}
        </button>
        {saveState === "error" ? (
          <p role="alert" className="text-sm text-red-600">
            Toevoegen is niet gelukt. Probeer het opnieuw.
          </p>
        ) : null}
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Nieuwe scan
        </button>
      </div>
    </div>
  );
}
