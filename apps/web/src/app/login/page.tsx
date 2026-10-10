import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Inloggen - Plant-Identify",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}): React.ReactElement {
  const initialError =
    searchParams.error === "confirm_failed"
      ? "De bevestigingslink is ongeldig of verlopen. Registreer opnieuw of log in."
      : undefined;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-8">
      <Logo />
      <LoginForm initialError={initialError} />
      <footer className="mt-4 flex flex-col items-center gap-1 text-center text-xs text-gray-400">
        <p>
          <Link href="/privacy" className="underline underline-offset-2">
            Privacyverklaring
          </Link>{" "}
          ·{" "}
          <Link href="/voorwaarden" className="underline underline-offset-2">
            Gebruiksvoorwaarden
          </Link>
        </p>
        <p>&copy; {new Date().getFullYear()} Plant-Identify</p>
      </footer>
    </main>
  );
}
