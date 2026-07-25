import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(): Promise<NextResponse> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Signing out clears the local session cookie either way; if the
    // network call to invalidate it server-side fails, the client still
    // proceeds to /login.
  }
  return NextResponse.json({ success: true });
}
