import type { Metadata } from "next";
import { ScanForm } from "./scan-form";

export const metadata: Metadata = {
  title: "Scan - Plant-Identify",
};

export default function ScanPage(): React.ReactElement {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold text-primary-700">
        Plant scannen
      </h1>
      <ScanForm />
      <p className="text-center text-xs text-gray-400">
        Plantherkenning mogelijk gemaakt door{" "}
        <a
          href="https://plantnet.org"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Pl@ntNet
        </a>
      </p>
    </main>
  );
}
