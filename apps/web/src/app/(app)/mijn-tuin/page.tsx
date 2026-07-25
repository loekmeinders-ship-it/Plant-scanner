import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { PlantListItem } from "@/types/plant";
import { MijnTuinTabs } from "./mijn-tuin-tabs";

export const metadata: Metadata = {
  title: "Mijn Tuin - Plantenscanner",
};

export default async function MijnTuinPage(): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: rows } = user
    ? await supabase
        .from("plants")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
    : { data: null };

  const plantRows = rows ?? [];
  const paths = plantRows.map((row) => row.image_url);

  const signedUrlByPath = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signedUrls } = await supabase.storage
      .from("plant-photos")
      .createSignedUrls(paths, 60 * 60);
    for (const entry of signedUrls ?? []) {
      if (entry.signedUrl) {
        signedUrlByPath.set(entry.path ?? "", entry.signedUrl);
      }
    }
  }

  const plants: PlantListItem[] = plantRows.map((row) => ({
    id: row.id,
    commonName: row.common_name,
    scientificName: row.scientific_name,
    imageUrl: signedUrlByPath.get(row.image_url) ?? "",
    confidence: row.confidence,
    location: row.location,
    notes: row.notes,
    saved: row.saved,
    createdAt: row.created_at,
  }));

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-semibold text-primary-700">Mijn Tuin</h1>
      <MijnTuinTabs plants={plants} />
    </main>
  );
}
