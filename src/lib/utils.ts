/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Splits Marathi/Devanagari text into its constituent aksharas (grapheme clusters).
 * This ensures that conjuncts (jodakshar) stay together in a single "box".
 */
export function splitMarathiText(text: string): string[] {
  if (!text) return [];
  
  // Use Intl.Segmenter for grapheme cluster splitting if available
  // This is the most robust way to handle Devanagari conjuncts
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    try {
      const segmenter = new Intl.Segmenter('mr', { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (s) => s.segment);
    } catch (e) {
      console.warn("Intl.Segmenter failed, falling back to regex", e);
    }
  }

  // Fallback regex for Devanagari grapheme clusters if Intl.Segmenter is not available
  // This regex matches a base character followed by any number of marks (matras, virama, etc.)
  // and handles virama-connected conjuncts.
  // Note: This is a simplified version but covers most common Marathi cases.
  const devanagariRegex = /[\u0900-\u097F][\u093E-\u094D\u0901-\u0903\u0951-\u0954\u0962-\u0963]*|./g;
  return text.match(devanagariRegex) || [];
}
