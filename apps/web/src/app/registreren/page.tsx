import type { Metadata } from "next";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Registreren - Plantenscanner",
};

export default function RegisterPage(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
      <h1 className="text-2xl font-semibold text-primary-700">
        Account aanmaken
      </h1>
      <RegisterForm />
    </main>
  );
}
