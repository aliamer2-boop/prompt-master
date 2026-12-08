import { cookies } from "next/headers";
import { listCalls } from "@/lib/calls";
import { callsToCsv } from "@/lib/csv";
import { dublinNow } from "@/lib/format";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value))) {
    return new Response("Not logged in", { status: 401 });
  }
  const p = new URL(req.url).searchParams;
  const calls = await listCalls({
    from: p.get("from") ?? undefined, to: p.get("to") ?? undefined,
    outcome: p.get("outcome") ?? undefined, source: p.get("source") ?? undefined,
  });
  return new Response(callsToCsv(calls), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rrecovery-calls-${dublinNow().date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
