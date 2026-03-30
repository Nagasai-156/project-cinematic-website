/**
 * Archetype dispatcher — routes to the correct builder from all 30 archetypes.
 */

import { ARCHETYPES } from "./all-archetypes.js";

export type ExperienceType = string;

export function buildArchetype(
  experience: ExperienceType,
  doc: any,
  framesBase: string
): string {
  const builder = ARCHETYPES[experience] || ARCHETYPES["classic-pro"];
  return builder(doc, framesBase);
}
