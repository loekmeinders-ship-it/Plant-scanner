import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapAuthError, toHttpStatus } from "@/lib/auth/errors";

interface LoginRequestBody {
  email: string;
  password: string;
}

function isLoginRequestBody(value: unknown): value is LoginRequestBody {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as LoginRequestBody).email === "string" &&
    typeof (value as LoginRequestBody).password === "string"
  );
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
  }

  if (!isLoginRequestBody(body) || !body.email || !body.password) {
    return NextResponse.json(
      { error: "Vul een e-mailadres en wachtwoord in." },
      { status: 400 },
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: body.email,
      password: body.password,
    });

    if (error) {
      return NextResponse.json(
        { error: mapAuthError(error.message, error.status) },
        { status: toHttpStatus(error.status) },
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: mapAuthError("", undefined) },
      { status: 502 },
    );
  }
}
