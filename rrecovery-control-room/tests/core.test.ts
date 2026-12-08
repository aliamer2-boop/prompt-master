import { describe, expect, it } from "vitest";
import { dublinNow, formatDate, addDays, startOfWeek, euro, parseMoney } from "@/lib/format";
import { summarise, costPerRealCall, costPerConversion, statusLine } from "@/lib/stats";
import { csvCell, callsToCsv } from "@/lib/csv";
import type { Call } from "@/lib/types";

const call = (o: Partial<Call>): Call => ({
  id: 1, date: "2026-12-08", time: "10:00", caller: "087 123 4567", source: "google_ad",
  need: "breakdown", location: "Naas", price: 120, outcome: "pending", lost_reason: null,
  review_asked: false, ...o,
});

describe("format", () => {
  it("uses Dublin time, not UTC", () => {
    // 23:30 UTC on 30/06 is 00:30 on 01/07 in Dublin (summer time).
    expect(dublinNow(new Date("2026-06-30T23:30:00Z"))).toEqual({ date: "2026-07-01", time: "00:30" });
    // In winter Dublin equals UTC.
    expect(dublinNow(new Date("2026-12-08T23:30:00Z"))).toEqual({ date: "2026-12-08", time: "23:30" });
  });
  it("formats DD/MM/YYYY", () => expect(formatDate("2026-11-17")).toBe("17/11/2026"));
  it("handles dates across month ends", () => expect(addDays("2026-11-30", 1)).toBe("2026-12-01"));
  it("weeks start on Monday", () => {
    expect(startOfWeek("2026-12-08")).toBe("2026-12-07"); // Tuesday -> Monday
    expect(startOfWeek("2026-12-13")).toBe("2026-12-07"); // Sunday -> Monday
  });
  it("formats euros", () => {
    expect(euro(40)).toBe("€40");
    expect(euro(35.33)).toBe("€35.33");
    expect(euro(null)).toBe("");
  });
  it("parses typed prices", () => {
    expect(parseMoney("€120")).toBe(120);
    expect(parseMoney("120,50")).toBe(120.5);
    expect(parseMoney("")).toBeNull();
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("-5")).toBeNull();
  });
});

describe("stats", () => {
  it("is sane with no calls", () => {
    const s = summarise([]);
    expect(s.total).toBe(0);
    expect(s.winRate).toBeNull();
  });
  it("win rate ignores pending, missed means no answer", () => {
    const s = summarise([
      call({ outcome: "yes" }),
      call({ outcome: "no", lost_reason: "no_answer" }),
      call({ outcome: "no", lost_reason: "too_far" }),
      call({ outcome: "pending" }),
    ]);
    expect(s).toMatchObject({ total: 4, won: 1, lost: 2, pending: 1, missed: 1, winRate: 33 });
  });
  it("cost per real call counts only Google ad calls since the snapshot date", () => {
    const snap = { spend: 530, since_date: "2026-11-17" };
    expect(costPerRealCall(snap, [])).toEqual({ value: null, adCalls: 0 });
    const calls = [
      call({ source: "google_ad", date: "2026-11-20" }),
      call({ source: "google_ad", date: "2026-11-01" }), // before window
      call({ source: "word_of_mouth", date: "2026-11-20" }),
      call({ source: "google_ad", date: "2026-12-01" }),
    ];
    expect(costPerRealCall(snap, calls)).toEqual({ value: 265, adCalls: 2 });
    expect(costPerRealCall(null, calls).value).toBeNull();
  });
  it("Google cost per conversion", () => {
    expect(costPerConversion({ spend: 530, conversions: 15 })).toBe(35.33);
    expect(costPerConversion({ spend: 530, conversions: 0 })).toBeNull();
  });
  it("writes the status line", () => {
    expect(statusLine({ ads_status: "paused", daily_budget: 40 }, summarise([]))).toBe(
      "Ads are paused. No calls logged yet this week.",
    );
    expect(
      statusLine({ ads_status: "live", daily_budget: 40 }, summarise([call({ outcome: "yes" }), call({})])),
    ).toBe("Ads are live at €40 a day. 2 calls logged this week, 1 job won. 1 still pending.");
  });
});

describe("csv", () => {
  it("escapes commas and quotes", () => expect(csvCell('Naas, "M7"')).toBe('"Naas, ""M7"""'));
  it("blocks formulas but keeps phone numbers", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell("+353 87 123 4567")).toBe("+353 87 123 4567");
    expect(csvCell("-cmd")).toBe("'-cmd");
  });
  it("exports headers matching the sheet", () => {
    const out = callsToCsv([call({ outcome: "no", lost_reason: "too_far", review_asked: true })]);
    const lines = out.replace("﻿", "").trim().split("\r\n");
    expect(lines[0]).toBe(
      "Date,Time,Caller number,How they found us,What they wanted,Where,Price quoted (€),Got the job?,If not why?,Asked for a review?",
    );
    expect(lines[1]).toBe("08/12/2026,10:00,087 123 4567,Google ad,Breakdown,Naas,120,No,Too far,Yes");
  });
});
