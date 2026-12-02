import { NextResponse } from "next/server";
import { connection } from "next/server";
import { githubOAuthIsConfigured } from "@/lib/auth";
import { lexoProfilinAktiv } from "@/lib/lejet";
import { ruajPreferimin } from "@/lib/preferimet";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Kërkesa nuk përmban të dhëna të vlefshme." },
      { status: 400, headers: noStore }
    );
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("udhetimId" in body) ||
    typeof body.udhetimId !== "string" ||
    body.udhetimId.trim().length === 0 ||
    body.udhetimId.length > 100
  ) {
    return NextResponse.json(
      { error: "Zgjidh një udhëtim të vlefshëm." },
      { status: 400, headers: noStore }
    );
  }

  if (!githubOAuthIsConfigured()) {
    return NextResponse.json(
      { error: "Hyr me GitHub për të ruajtur udhëtime." },
      { status: 401, headers: noStore }
    );
  }

  try {
    const profili = await lexoProfilinAktiv();
    if (!profili) {
      return NextResponse.json(
        { error: "Hyr me GitHub për të ruajtur udhëtime." },
        { status: 401, headers: noStore }
      );
    }

    const uRuajt = await ruajPreferimin(
      profili.github_id,
      body.udhetimId.trim()
    );

    if (!uRuajt) {
      return NextResponse.json(
        { error: "Ky udhëtim nuk u gjet." },
        { status: 404, headers: noStore }
      );
    }

    return NextResponse.json({ saved: true }, { headers: noStore });
  } catch (error) {
    console.error("Gabim gjatë ruajtjes së udhëtimit të preferuar:", error);

    return NextResponse.json(
      { error: "Udhëtimi nuk u ruajt. Provo përsëri." },
      { status: 503, headers: noStore }
    );
  }
}
