import type { Action } from "../core/language/builtins";
import type { Challenge } from "../core/scoring/score";

export interface Contract extends Challenge {
  /** Used in save files, so it must never change. */
  id: string;
  title: string;
  /** What the client says. Introduces the new idea in a sentence or two. */
  message: string;
  /** Blocks already in place the first time. */
  starter?: readonly Action[];
  /** A program that passes with what earlier contracts unlock. */
  reference: string;
  /** Needed when the reference does not earn both stars. */
  parSolutions?: readonly string[];
}
