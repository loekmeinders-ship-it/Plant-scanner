import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { identifyPlant, type PlantNetIdentifyResult } from "@/lib/plantnet/client";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
// PlantNet's free tier is a shared daily quota across the whole app. This
// caps how much of it a single user can burn through in one day.
const DAILY_SCAN_LIMIT = 10;
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface IdentifyMatch {
  scientificName: string;
  commonName: string;
  confidence: number;
}

export interface IdentifySuccessResponse {
  plantId: string;
  imageUrl: string;
  bestMatch: IdentifyMatch;
  alternatives: IdentifyMatch[];
}

export type IdentifyResponse = IdentifySuccessResponse | { error: string };

const FAILURE_MESSAGES: Record<
  Extract<PlantNetIdentifyResult, { ok: false }>["reason"],
  { message: string; status: number }
> = {
  no_match: {
    message: "Geen plant herkend op deze foto. Probeer een duidelijkere foto.",
    status: 404,
  },
  rate_limited: {
    message:
      "Te veel aanvragen bij de herkenningsdienst. Probeer het straks opnieuw.",
    status: 429,
  },
  invalid_key: {
    message: "De plantherkenningsdienst is momenteel niet beschikbaar.",
    status: 502,
  },
  network_error: {
    message: "Netwerkfout bij het herkennen van de plant. Probeer het opnieuw.",
    status: 502,
  },
  invalid_image: {
    message: "Deze foto kon niet worden verwerkt. Probeer een andere foto.",
    status: 400,
  },
};

function toMatch(match: {
  scientificName: string;
  commonName: string | null;
  confidence: number;
}): IdentifyMatch {
  return {
    scientificName: match.scientificName,
    commonName: match.commonName ?? match.scientificName,
    confidence: match.confidence,
  };
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
    }

    const admin = createAdminClient();
    const today = new Date().toISOString().slice(0, 10);

    const { data: usage } = await admin
      .from("scan_usage")
      .select("count")
      .eq("user_id", user.id)
      .eq("usage_date", today)
      .maybeSingle();

    const scansToday = usage?.count ?? 0;
    if (scansToday >= DAILY_SCAN_LIMIT) {
      return NextResponse.json(
        {
          error: `Je hebt het maximale aantal scans voor vandaag (${DAILY_SCAN_LIMIT}) bereikt. Probeer het morgen opnieuw.`,
        },
        { status: 429 },
      );
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
    }

    const file = formData.get("image");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Geen foto ontvangen." },
        { status: 400 },
      );
    }

    const extension = MIME_EXTENSIONS[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Alleen JPEG, PNG of WebP-foto's zijn toegestaan." },
        { status: 400 },
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "De foto is te groot (max 10 MB)." },
        { status: 400 },
      );
    }

    const imageBuffer = Buffer.from(await file.arrayBuffer());

    const identifyResult = await identifyPlant(imageBuffer, file.type);

    // Count this attempt against the daily cap regardless of outcome: a
    // failed PlantNet call still consumed a unit of the shared quota.
    await admin.from("scan_usage").upsert(
      { user_id: user.id, usage_date: today, count: scansToday + 1 },
      { onConflict: "user_id,usage_date" },
    );

    if (!identifyResult.ok) {
      const failure = FAILURE_MESSAGES[identifyResult.reason];
      return NextResponse.json(
        { error: failure.message },
        { status: failure.status },
      );
    }

    const [best, ...rest] = identifyResult.matches;
    if (!best) {
      return NextResponse.json(
        { error: FAILURE_MESSAGES.no_match.message },
        { status: FAILURE_MESSAGES.no_match.status },
      );
    }
    const alternatives = rest.slice(0, 3);

    const storagePath = `${user.id}/plants/${randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("plant-photos")
      .upload(storagePath, imageBuffer, { contentType: file.type });

    if (uploadError) {
      return NextResponse.json(
        { error: "De foto kon niet worden opgeslagen. Probeer het opnieuw." },
        { status: 502 },
      );
    }

    const bestMatch = toMatch(best);

    const { data: inserted, error: insertError } = await supabase
      .from("plants")
      .insert({
        user_id: user.id,
        common_name: bestMatch.commonName,
        scientific_name: bestMatch.scientificName,
        image_url: storagePath,
        confidence: bestMatch.confidence,
        saved: false,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: "Het scanresultaat kon niet worden opgeslagen." },
        { status: 502 },
      );
    }

    const { data: signedUrlData } = await supabase.storage
      .from("plant-photos")
      .createSignedUrl(storagePath, 60 * 60);

    const response: IdentifySuccessResponse = {
      plantId: inserted.id,
      imageUrl: signedUrlData?.signedUrl ?? "",
      bestMatch,
      alternatives: alternatives.map(toMatch),
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}
