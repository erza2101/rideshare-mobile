import { NextResponse } from "next/server";
import { githubOAuthIsConfigured } from "@/lib/auth";
import { lexoProfilinAktiv } from "@/lib/lejet";
import { getSql } from "@/lib/db";

const noStore = { "Cache-Control": "no-store" };
const idValide = /^[1-9]\d{0,18}$/;

type RouteContext = {
  params: Promise<{ id: string }>;
};

type KerkeseRow = {
  id: string;
  status: "pending" | "accepted";
};

export async function POST(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!idValide.test(id)) {
    return NextResponse.json(
      { error: "ID-ja e kërkesës nuk është e vlefshme." },
      { status: 400, headers: noStore }
    );
  }

  if (!githubOAuthIsConfigured()) {
    return NextResponse.json(
      { error: "Hyr me GitHub për të pranuar kërkesën." },
      { status: 401, headers: noStore }
    );
  }

  try {
    const profili = await lexoProfilinAktiv();
    if (!profili) {
      return NextResponse.json(
        { error: "Hyr me GitHub për të pranuar kërkesën." },
        { status: 401, headers: noStore }
      );
    }
    if (profili.roli !== "shofer") {
      return NextResponse.json(
        { error: "Vetëm shoferi mund të pranojë kërkesën." },
        { status: 403, headers: noStore }
      );
    }

    const sql = getSql();
    const accepted = await sql`
      WITH pending AS MATERIALIZED (
        SELECT k.id, k.udhetim_id
        FROM kerkesat_udhetimi k
        JOIN udhetimet u ON u.id = k.udhetim_id
        WHERE k.id = ${id}
          AND k.status = 'pending'
          AND u.shofer_id = ${profili.github_id}
        FOR UPDATE OF k
      ),
      decremented AS (
        UPDATE udhetimet u
        SET vende = u.vende - 1
        FROM pending p
        WHERE u.id = p.udhetim_id
          AND u.vende > 0
        RETURNING u.id
      ),
      changed AS (
        UPDATE kerkesat_udhetimi k
        SET status = 'accepted',
            updated_at = CURRENT_TIMESTAMP
        FROM pending p
        JOIN decremented d ON d.id = p.udhetim_id
        WHERE k.id = p.id
          AND k.status = 'pending'
        RETURNING k.id::text AS id, k.status
      )
      SELECT id, status
      FROM changed
    `;
    const kerkesa = accepted[0] as KerkeseRow | undefined;

    if (kerkesa) {
      return NextResponse.json(
        { kerkesa, changed: true },
        { headers: noStore }
      );
    }

    const existing = await sql`
      SELECT k.id::text AS id, k.status, u.vende
      FROM kerkesat_udhetimi k
      JOIN udhetimet u ON u.id = k.udhetim_id
      WHERE k.id = ${id}
        AND u.shofer_id = ${profili.github_id}
      LIMIT 1
    `;
    const current = existing[0] as
      | (KerkeseRow & { vende: number })
      | undefined;

    if (!current) {
      return NextResponse.json(
        { error: "Kërkesa nuk u gjet për udhëtimin tënd." },
        { status: 404, headers: noStore }
      );
    }

    if (current.status === "accepted") {
      return NextResponse.json(
        {
          kerkesa: { id: current.id, status: current.status },
          changed: false,
        },
        { headers: noStore }
      );
    }

    return NextResponse.json(
      { error: "Nuk ka vende të lira për ta pranuar kërkesën." },
      { status: 409, headers: noStore }
    );
  } catch (error) {
    console.error("Gabim gjatë pranimit të kërkesës së udhëtimit:", error);
    return NextResponse.json(
      { error: "Kërkesa nuk u pranua. Provo përsëri." },
      { status: 503, headers: noStore }
    );
  }
}
