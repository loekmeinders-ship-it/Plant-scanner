import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapAuthError, toHttpStatus } from "@/lib/auth/errors";

interface RegisterRequestBody {
  email: string;
  password: string;
  displayName: string;
  agreedToTerms: boolean;
}

function isRegisterRequestBody(value: unknown): value is RegisterRequestBody {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as RegisterRequestBody).email === "string" &&
    typeof (value as RegisterRequestBody).password === "string" &&
    typeof (value as RegisterRequestBody).displayName === "string" &&
    typeof (value as RegisterRequestBody).agreedToTerms === "boolean"
  );
}

type RegisterResponseBody = { status: "signed_in" | "confirm_email" };

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
  }

  if (
    !isRegisterRequestBody(body) ||
    !body.email ||
    !body.password ||
    !body.displayName
  ) {
    return NextResponse.json(
      { error: "Vul alle velden in." },
      { status: 400 },
    );
  }

  if (body.password.length < 6) {
    return NextResponse.json(
      { error: "Wachtwoord moet minimaal 6 tekens bevatten." },
      { status: 400 },
    );
  }

  if (!body.agreedToTerms) {
    return NextResponse.json(
      {
        error:
          "Ga akkoord met de privacyverklaring en gebruiksvoorwaarden om door te gaan.",
      },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const origin = new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: {
        data: { display_name: body.displayName },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      return NextResponse.json(
        { error: mapAuthError(error.message, error.status) },
        { status: toHttpStatus(error.status) },
      );
    }

    const responseBody: RegisterResponseBody = {
      status: data.session ? "signed_in" : "confirm_email",
    };

    return NextResponse.json(responseBody);
  } catch {
    return NextResponse.json(
      { error: mapAuthError("", undefined) },
      { status: 502 },
    );
  }
}
