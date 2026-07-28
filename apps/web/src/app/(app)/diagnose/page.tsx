import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { DiagnoseForm } from "./diagnose-form";

export const metadata: Metadata = {
  title: "Diagnose - Plant-Identify",
};

export default async function DiagnosePage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: plants } = user
    ? await supabase
        .from("plants")
        .select("id, common_name")
        .eq("user_id", user.id)
        .eq("saved", true)
        .order("created_at", { ascending: false })
    : { data: null };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold text-primary-700">Diagnose</h1>
      <DiagnoseForm plants={plants ?? []} />
    </main>
  );
}
