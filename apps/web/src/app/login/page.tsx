import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Inloggen - Plantenscanner",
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
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-2xl font-semibold text-primary-700">
        Plantenscanner
      </h1>
      <LoginForm initialError={initialError} />
    </main>
  );
}
