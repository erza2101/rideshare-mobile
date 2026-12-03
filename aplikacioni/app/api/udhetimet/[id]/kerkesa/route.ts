import { NextResponse } from "next/server";
import { githubOAuthIsConfigured } from "@/lib/auth";
import { lexoProfilinAktiv } from "@/lib/lejet";
import { getSql } from "@/lib/db";

const noStore = { "Cache-Control": "no-store" };
const idValide = /^[1-9]\d{0,8}$/;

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
      { error: "ID-ja e udhëtimit nuk është e vlefshme." },
      { status: 400, headers: noStore }
    );
  }

  if (!githubOAuthIsConfigured()) {
    return NextResponse.json(
      { error: "Hyr me GitHub për të kërkuar një vend." },
      { status: 401, headers: noStore }
    );
  }

  try {
    const profili = await lexoProfilinAktiv();
    if (!profili) {
      return NextResponse.json(
        { error: "Hyr me GitHub për të kërkuar një vend." },
        { status: 401, headers: noStore }
      );
    }
    if (profili.roli !== "udhetar") {
      return NextResponse.json(
        { error: "Vetëm udhëtarët mund të dërgojnë kërkesa." },
        { status: 403, headers: noStore }
      );
    }

    const sql = getSql();
    const rows = await sql`
      INSERT INTO kerkesat_udhetimi (udhetim_id, udhetar_id, status)
      SELECT u.id, ${profili.github_id}, 'pending'
      FROM udhetimet u
      WHERE u.id = ${id}
        AND u.vende > 0
      ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
      RETURNING id::text AS id, status
    `;
    let kerkesa = rows[0] as KerkeseRow | undefined;

    if (!kerkesa) {
      const existing = await sql`
        SELECT k.id::text AS id, k.status
        FROM kerkesat_udhetimi k
        JOIN udhetimet u ON u.id = k.udhetim_id
        WHERE u.id = ${id}
          AND k.udhetar_id = ${profili.github_id}
        LIMIT 1
      `;
      kerkesa = existing[0] as KerkeseRow | undefined;
    }

    if (kerkesa) {
      return NextResponse.json(
        { kerkesa },
        { headers: noStore }
      );
    }

    const udhetimi = await sql`
      SELECT id
      FROM udhetimet
      WHERE id = ${id}
      LIMIT 1
    `;
    if (udhetimi.length === 0) {
      return NextResponse.json(
        { error: "Udhëtimi nuk u gjet." },
        { status: 404, headers: noStore }
      );
    }

    return NextResponse.json(
      { error: "Nuk ka vende të lira për këtë udhëtim." },
      { status: 409, headers: noStore }
    );
  } catch (error) {
    console.error("Gabim gjatë dërgimit të kërkesës për udhëtim:", error);
    return NextResponse.json(
      { error: "Kërkesa nuk u ruajt. Provo përsëri." },
      { status: 503, headers: noStore }
    );
  }
}
