export default function HomePage(): React.ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 px-4 text-center">
      <h1 className="text-2xl font-semibold text-primary-700">
        Plantenscanner
      </h1>
      <p className="max-w-sm text-sm text-gray-500">
        Project is opgezet. Auth, scan, tuin en diagnose volgen in de
        volgende stappen.
      </p>
    </main>
  );
}
