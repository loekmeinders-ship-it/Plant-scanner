import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

type PlantUpdate = Database["public"]["Tables"]["plants"]["Update"];

interface PatchRequestBody {
  saved?: boolean;
  notes?: string | null;
  location?: string | null;
}

function isPatchRequestBody(value: unknown): value is PatchRequestBody {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const body = value as Record<string, unknown>;
  if (body.saved !== undefined && typeof body.saved !== "boolean") {
    return false;
  }
  if (
    body.notes !== undefined &&
    body.notes !== null &&
    typeof body.notes !== "string"
  ) {
    return false;
  }
  if (
    body.location !== undefined &&
    body.location !== null &&
    typeof body.location !== "string"
  ) {
    return false;
  }
  return true;
}

/**
 * Updates a plant's saved/notes/location fields. Used by the Scan page
 * ("Toevoegen aan Mijn Tuin" sets saved=true) and the Mijn Tuin detail view
 * (editing notes/location).
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
    }

    if (!isPatchRequestBody(body)) {
      return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
    }

    const update: PlantUpdate = {};
    if (body.saved !== undefined) update.saved = body.saved;
    if (body.notes !== undefined) update.notes = body.notes;
    if (body.location !== undefined) update.location = body.location;

    const { data, error } = await supabase
      .from("plants")
      .update(update)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Plant niet gevonden." },
        { status: 404 },
      );
    }

    return NextResponse.json({ plant: data });
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}

/** Deletes a plant (Mijn Tuin / Fotogeschiedenis) and its stored photo. */
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } },
): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
    }

    const { data: existing, error: fetchError } = await supabase
      .from("plants")
      .select("image_url")
      .eq("id", params.id)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existing) {
      return NextResponse.json(
        { error: "Plant niet gevonden." },
        { status: 404 },
      );
    }

    const { error: deleteError } = await supabase
      .from("plants")
      .delete()
      .eq("id", params.id)
      .eq("user_id", user.id);

    if (deleteError) {
      return NextResponse.json(
        { error: "Plant kon niet worden verwijderd." },
        { status: 502 },
      );
    }

    if (existing.image_url) {
      await supabase.storage.from("plant-photos").remove([existing.image_url]);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}
