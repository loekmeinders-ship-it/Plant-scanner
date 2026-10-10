"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type RegisterResponse = { status: "signed_in" | "confirm_email" } | { error: string };

export function RegisterForm(): React.ReactElement {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmEmailSent, setConfirmEmailSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (!agreedToTerms) {
      setError(
        "Ga akkoord met de privacyverklaring en gebruiksvoorwaarden om door te gaan.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, displayName, agreedToTerms }),
      });
      const result = (await response.json()) as RegisterResponse;

      if (!response.ok || "error" in result) {
        setError(
          "error" in result
            ? result.error
            : "Er is iets misgegaan. Probeer het opnieuw.",
        );
        return;
      }

      if (result.status === "confirm_email") {
        setConfirmEmailSent(true);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError(
        "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmEmailSent) {
    return (
      <p className="max-w-sm text-center text-sm text-gray-700" role="status">
        We hebben een bevestigingslink gestuurd naar <strong>{email}</strong>.
        Open de link in je e-mail om je account te activeren.
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-sm flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <label
          htmlFor="displayName"
          className="text-sm font-medium text-gray-700"
        >
          Naam
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          autoComplete="name"
          required
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          E-mailadres
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="password"
          className="text-sm font-medium text-gray-700"
        >
          Wachtwoord
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-base focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        />
        <span className="text-xs text-gray-500">Minimaal 6 tekens.</span>
      </div>

      <div className="flex items-start gap-2">
        <input
          id="agreedToTerms"
          name="agreedToTerms"
          type="checkbox"
          checked={agreedToTerms}
          onChange={(event) => setAgreedToTerms(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
        />
        <label htmlFor="agreedToTerms" className="text-sm text-gray-600">
          Ik ga akkoord met de{" "}
          <Link
            href="/privacy"
            target="_blank"
            className="font-medium text-primary-700 underline underline-offset-2"
          >
            privacyverklaring
          </Link>{" "}
          en{" "}
          <Link
            href="/voorwaarden"
            target="_blank"
            className="font-medium text-primary-700 underline underline-offset-2"
          >
            gebruiksvoorwaarden
          </Link>
          .
        </label>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting || !agreedToTerms}
        className="rounded-lg bg-primary-600 px-4 py-2 font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Account aanmaken…" : "Registreren"}
      </button>

      <p className="text-center text-sm text-gray-500">
        Heb je al een account?{" "}
        <Link
          href="/login"
          className="font-medium text-primary-700 underline underline-offset-2"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
