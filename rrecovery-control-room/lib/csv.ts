import type { Call } from "./types";
import { LOST_REASONS, NEEDS, OUTCOMES, SOURCES, labelOf } from "./options";
import { formatDate } from "./format";

export const CSV_HEADERS = [
  "Date", "Time", "Caller number", "How they found us", "What they wanted", "Where",
  "Price quoted (€)", "Got the job?", "If not why?", "Asked for a review?",
];

/**
 * Quotes a cell and stops spreadsheets treating it as a formula.
 * Phone numbers like "+353 87 123 4567" are left alone.
 */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  const looksLikeNumber = /^[+-]?[\d\s().-]+$/.test(s);
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !looksLikeNumber)) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function callsToCsv(calls: Call[]): string {
  const rows = calls.map((c) => [
    formatDate(c.date),
    c.time,
    c.caller,
    labelOf(SOURCES, c.source),
    labelOf(NEEDS, c.need),
    c.location,
    c.price ?? "",
    labelOf(OUTCOMES, c.outcome),
    labelOf(LOST_REASONS, c.lost_reason),
    c.review_asked ? "Yes" : "No",
  ]);
  // BOM so Excel opens the euro sign correctly.
  return "﻿" + [CSV_HEADERS, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
