"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LogoutButton } from "@/components/logout-button";

type ProfileSaveState = "idle" | "saving" | "saved" | "error";
type DeleteState = "idle" | "confirming" | "deleting" | "error";

export function SettingsForm({
  email,
  initialDisplayName,
}: {
  email: string;
  initialDisplayName: string;
}): React.ReactElement {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [profileSaveState, setProfileSaveState] = useState<ProfileSaveState>("idle");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [deleteState, setDeleteState] = useState<DeleteState>("idle");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleProfileSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setProfileError(null);
    setProfileSaveState("saving");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const result = (await response.json()) as
        | { profile: unknown }
        | { error: string };

      if (!response.ok || "error" in result) {
        setProfileError(
          "error" in result
            ? result.error
            : "Er is iets misgegaan. Probeer het opnieuw.",
        );
        setProfileSaveState("error");
        return;
      }

      setProfileSaveState("saved");
    } catch {
      setProfileError(
        "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.",
      );
      setProfileSaveState("error");
    }
  }

  async function handleDeleteAccount(): Promise<void> {
    setDeleteState("deleting");
    setDeleteError(null);

    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      const result = (await response.json()) as
        | { success: true }
        | { error: string };

      if (!response.ok || "error" in result) {
        setDeleteError(
          "error" in result
            ? result.error
            : "Er is iets misgegaan. Probeer het opnieuw.",
        );
        setDeleteState("error");
        return;
      }

      router.push("/login");
      router.refresh();
    } catch {
      setDeleteError(
        "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.",
      );
      setDeleteState("error");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-gray-700">Profiel</h2>
        <form onSubmit={handleProfileSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm text-gray-500">
              E-mailadres
            </label>
            <input
              id="email"
              type="email"
              value={email}
              disabled
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-base text-gray-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="displayName"
              className="text-sm font-medium text-gray-700"
            >
              Naam
            </label>
            <input
              id="displayName"
              type="text"
              required
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                setProfileSaveState("idle");
              }}
              className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
            />
          </div>
          {profileError ? (
            <p role="alert" className="text-sm text-red-600">
              {profileError}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={profileSaveState === "saving"}
            className="self-start rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {profileSaveState === "saving"
              ? "Bezig met opslaan…"
              : profileSaveState === "saved"
                ? "Opgeslagen ✓"
                : "Opslaan"}
          </button>
        </form>
      </section>

      <section className="flex flex-col gap-3 border-t border-gray-200 pt-6">
        <h2 className="text-sm font-medium text-gray-700">Account</h2>
        <LogoutButton />
      </section>

      <section className="flex flex-col gap-3 border-t border-gray-200 pt-6">
        <h2 className="text-sm font-medium text-gray-700">Juridisch</h2>
        <div className="flex flex-col gap-1 text-sm">
          <Link
            href="/privacy"
            className="font-medium text-primary-700 underline underline-offset-2"
          >
            Privacyverklaring
          </Link>
          <Link
            href="/voorwaarden"
            className="font-medium text-primary-700 underline underline-offset-2"
          >
            Gebruiksvoorwaarden
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3 border-t border-gray-200 pt-6">
        <h2 className="text-sm font-medium text-red-700">Gevarenzone</h2>
        {deleteState === "confirming" || deleteState === "deleting" ? (
          <div className="flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-800">
              Weet je het zeker? Je account en alle opgeslagen planten, foto&apos;s
              en diagnoses worden permanent verwijderd. Dit kan niet ongedaan
              worden gemaakt.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  void handleDeleteAccount();
                }}
                disabled={deleteState === "deleting"}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteState === "deleting"
                  ? "Bezig met verwijderen…"
                  : "Ja, account verwijderen"}
              </button>
              <button
                type="button"
                onClick={() => setDeleteState("idle")}
                disabled={deleteState === "deleting"}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Annuleren
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDeleteState("confirming")}
            className="self-start text-sm font-medium text-red-600 underline underline-offset-2"
          >
            Account verwijderen
          </button>
        )}
        {deleteError ? (
          <p role="alert" className="text-sm text-red-600">
            {deleteError}
          </p>
        ) : null}
      </section>
    </div>
  );
}
