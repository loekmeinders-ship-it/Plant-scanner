import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { PlantListItem } from "@/types/plant";
import { PlantDetail } from "./plant-detail";

export const metadata: Metadata = {
  title: "Plant - Plantenscanner",
};

export default async function PlantDetailPage({
  params,
}: {
  params: { id: string };
}): Promise<React.ReactElement> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: row } = await supabase
    .from("plants")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!row) {
    notFound();
  }

  const { data: signedUrlData } = await supabase.storage
    .from("plant-photos")
    .createSignedUrl(row.image_url, 60 * 60);

  const plant: PlantListItem = {
    id: row.id,
    commonName: row.common_name,
    scientificName: row.scientific_name,
    imageUrl: signedUrlData?.signedUrl ?? "",
    confidence: row.confidence,
    location: row.location,
    notes: row.notes,
    saved: row.saved,
    createdAt: row.created_at,
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-8">
      <PlantDetail plant={plant} />
    </main>
  );
}
