"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { SYMPTOM_OPTIONS } from "@/lib/diagnose/rules";
import type { DiagnoseResponse, DiagnoseSuccessResponse } from "@/app/api/diagnose/route";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PlantOption {
  id: string;
  common_name: string;
}

export function DiagnoseForm({
  plants,
}: {
  plants: PlantOption[];
}): React.ReactElement {
  const [category, setCategory] = useState("");
  const [plantId, setPlantId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnoseSuccessResponse | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const selected = event.target.files?.[0] ?? null;
    setError(null);

    if (!selected) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }

    if (!ACCEPTED_TYPES.includes(selected.type)) {
      setError("Alleen JPEG, PNG of WebP-foto's zijn toegestaan.");
      event.target.value = "";
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError("De foto is te groot (max 10 MB).");
      event.target.value = "";
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (!category) {
      setError("Kies een symptoomcategorie.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      if (plantId) {
        formData.append("plantId", plantId);
      }
      if (file) {
        formData.append("image", file);
      }

      const response = await fetch("/api/diagnose", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as DiagnoseResponse;

      if (!response.ok || "error" in data) {
        setError(
          "error" in data
            ? data.error
            : "Er is iets misgegaan. Probeer het opnieuw.",
        );
        return;
      }

      setResult(data);
    } catch {
      setError(
        "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function reset(): void {
    setCategory("");
    setPlantId("");
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    setResult(null);
  }

  if (result) {
    return (
      <div className="flex flex-col gap-4">
        {result.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.imageUrl}
            alt="Geselecteerde foto van de plant"
            className="h-64 w-full rounded-lg object-cover"
          />
        ) : null}
        <div className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm font-medium text-gray-500">{result.category}</p>
          <p className="mt-2 text-sm text-gray-900">{result.advice}</p>
        </div>
        <p className="text-sm text-gray-500" role="status">
          Diagnose opgeslagen.
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Nieuwe diagnose
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="text-sm font-medium text-gray-700">
          Symptoom
        </label>
        <select
          id="category"
          name="category"
          required
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        >
          <option value="">Kies een symptoom…</option>
          {SYMPTOM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {plants.length > 0 ? (
        <div className="flex flex-col gap-1">
          <label htmlFor="plantId" className="text-sm font-medium text-gray-700">
            Koppel aan plant (optioneel)
          </label>
          <select
            id="plantId"
            name="plantId"
            value={plantId}
            onChange={(event) => setPlantId(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
          >
            <option value="">Geen</option>
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.common_name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="flex flex-col gap-1">
        <label htmlFor="image" className="text-sm font-medium text-gray-700">
          Foto (optioneel)
        </label>
        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700"
        />
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Geselecteerde foto van de plant"
            className="mt-2 h-40 w-full rounded-lg object-cover"
          />
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-primary-600 px-4 py-3 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Bezig met analyseren…" : "Diagnose opvragen"}
      </button>
    </form>
  );
}
