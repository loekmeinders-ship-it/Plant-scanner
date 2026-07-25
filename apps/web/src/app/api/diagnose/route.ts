import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdviceForCategory } from "@/lib/diagnose/rules";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface DiagnoseSuccessResponse {
  diagnosisId: string;
  category: string;
  advice: string;
  imageUrl: string | null;
}

export type DiagnoseResponse = DiagnoseSuccessResponse | { error: string };

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Niet ingelogd." }, { status: 401 });
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
    }

    const categoryValue = formData.get("category");
    if (typeof categoryValue !== "string") {
      return NextResponse.json(
        { error: "Kies een symptoomcategorie." },
        { status: 400 },
      );
    }

    const option = getAdviceForCategory(categoryValue);
    if (!option) {
      return NextResponse.json(
        { error: "Onbekende symptoomcategorie." },
        { status: 400 },
      );
    }

    const plantIdValue = formData.get("plantId");
    let plantId: string | null = null;
    if (typeof plantIdValue === "string" && plantIdValue.length > 0) {
      const { data: plant } = await supabase
        .from("plants")
        .select("id")
        .eq("id", plantIdValue)
        .eq("user_id", user.id)
        .single();
      if (!plant) {
        return NextResponse.json(
          { error: "Ongeldige plant geselecteerd." },
          { status: 400 },
        );
      }
      plantId = plant.id;
    }

    const file = formData.get("image");
    let imagePath: string | null = null;
    if (file instanceof File && file.size > 0) {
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

      const buffer = Buffer.from(await file.arrayBuffer());
      imagePath = `${user.id}/diagnoses/${randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("plant-photos")
        .upload(imagePath, buffer, { contentType: file.type });

      if (uploadError) {
        return NextResponse.json(
          { error: "De foto kon niet worden opgeslagen. Probeer het opnieuw." },
          { status: 502 },
        );
      }
    }

    const { data: inserted, error: insertError } = await supabase
      .from("diagnoses")
      .insert({
        user_id: user.id,
        plant_id: plantId,
        symptom_description: option.label,
        image_url: imagePath,
        advice: option.advice,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: "De diagnose kon niet worden opgeslagen." },
        { status: 502 },
      );
    }

    let signedUrl: string | null = null;
    if (imagePath) {
      const { data: signedUrlData } = await supabase.storage
        .from("plant-photos")
        .createSignedUrl(imagePath, 60 * 60);
      signedUrl = signedUrlData?.signedUrl ?? null;
    }

    const response: DiagnoseSuccessResponse = {
      diagnosisId: inserted.id,
      category: option.label,
      advice: option.advice,
      imageUrl: signedUrl,
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}
