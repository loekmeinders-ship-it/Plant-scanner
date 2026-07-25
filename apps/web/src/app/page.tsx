import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export default async function HomePage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .single()
    : { data: null };

  const displayName = profile?.display_name ?? user?.email ?? "";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold text-primary-700">
        Plantenscanner
      </h1>
      <p className="text-sm text-gray-600">Welkom, {displayName}.</p>
      <p className="max-w-sm text-sm text-gray-500">
        Scan, tuin en diagnose volgen in de volgende stappen.
      </p>
      <LogoutButton />
    </main>
  );
}
