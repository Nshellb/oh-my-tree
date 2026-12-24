import { connection } from "next/server";

/** The server's clock, which hosting providers keep in sync with internet time. */
export async function GET() {
  await connection();
  return Response.json(
    { now: Date.now() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
