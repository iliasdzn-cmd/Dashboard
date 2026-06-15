import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Turn a Supabase/PostgREST error into something written in the app's voice.
export function friendlyError(error: unknown): string {
  if (!error) return "Er ging iets mis. Probeer het opnieuw.";
  const message =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : (error as { message?: string })?.message ?? "";

  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "E-mailadres of wachtwoord klopt niet. Controleer beide en probeer opnieuw.";
  }
  if (lower.includes("email not confirmed")) {
    return "Je account is nog niet bevestigd. Check je inbox voor de bevestigingsmail.";
  }
  if (lower.includes("user already registered")) {
    return "Er bestaat al een account met dit e-mailadres. Log liever in.";
  }
  if (lower.includes("password should be at least")) {
    return "Kies een wachtwoord van minimaal 6 tekens.";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "Geen verbinding met de server. Controleer je internet en probeer opnieuw.";
  }
  return message || "Er ging iets mis. Probeer het opnieuw.";
}
