import type { Location } from "./ast";

/** A problem in the player's program, found before or during a run. */
export interface Issue {
  message: string;
  location: Location;
}

export function formatIssue({ message, location }: Issue): string {
  if (location.kind === "text") return `Line ${location.line}: ${message}`;
  return message.charAt(0).toUpperCase() + message.slice(1);
}

/** Thrown inside the language code to stop at an issue. Never reaches callers. */
export class ProgramError extends Error {
  constructor(readonly issue: Issue) {
    super(issue.message);
  }
}
