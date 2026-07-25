const KNOWN_MESSAGES: Record<string, string> = {
  "Invalid login credentials": "E-mailadres of wachtwoord is onjuist.",
  "Email not confirmed":
    "Bevestig eerst je e-mailadres via de link die we je gestuurd hebben.",
  "User already registered": "Dit e-mailadres is al geregistreerd.",
  "Password should be at least 6 characters.":
    "Wachtwoord moet minimaal 6 tekens bevatten.",
  "Unable to validate email address: invalid format":
    "Dit e-mailadres is ongeldig.",
};

/** Maps a raw Supabase Auth error to a friendly Dutch message. */
export function mapAuthError(message: string, status?: number): string {
  if (status === 429) {
    return "Te veel pogingen. Probeer het over een paar minuten opnieuw.";
  }
  // Network/DNS failures surface from supabase-js without a real HTTP
  // status (undefined or 0), as opposed to API errors like 400/422.
  if (!status) {
    return "Netwerkfout. Controleer je internetverbinding en probeer het opnieuw.";
  }
  return KNOWN_MESSAGES[message] ?? "Er is iets misgegaan. Probeer het opnieuw.";
}

/** Clamps a Supabase Auth error status to a valid HTTP error status. */
export function toHttpStatus(status: number | undefined): number {
  return status && status >= 400 && status <= 599 ? status : 400;
}
