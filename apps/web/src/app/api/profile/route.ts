import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface PatchRequestBody {
  displayName: string;
}

function isPatchRequestBody(value: unknown): value is PatchRequestBody {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PatchRequestBody).displayName === "string"
  );
}

export async function PATCH(request: Request): Promise<NextResponse> {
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

    if (!isPatchRequestBody(body) || body.displayName.trim().length === 0) {
      return NextResponse.json(
        { error: "Vul een naam in." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ display_name: body.displayName.trim() })
      .eq("id", user.id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Profiel kon niet worden bijgewerkt." },
        { status: 502 },
      );
    }

    return NextResponse.json({ profile: data });
  } catch {
    return NextResponse.json(
      { error: "Netwerkfout. Probeer het opnieuw." },
      { status: 502 },
    );
  }
}
