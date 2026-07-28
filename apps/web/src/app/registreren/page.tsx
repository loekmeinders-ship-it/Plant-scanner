import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Registreren - Plant-Identify",
};

export default function RegisterPage(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-8">
      <Logo />
      <h1 className="text-xl font-semibold text-gray-900">
        Account aanmaken
      </h1>
      <RegisterForm />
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
