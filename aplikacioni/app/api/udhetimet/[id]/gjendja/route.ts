import { NextResponse } from "next/server";
import { githubOAuthIsConfigured } from "@/lib/auth";
import { lexoProfilinAktiv } from "@/lib/lejet";
import { lexoGjendjenUdhetimit } from "@/lib/kerkesat";

const noStore = { "Cache-Control": "no-store" };
const idValide = /^[1-9]\d{0,8}$/;

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!idValide.test(id)) {
    return NextResponse.json(
      { error: "ID-ja e udhëtimit nuk është e vlefshme." },
      { status: 400, headers: noStore }
    );
  }

  if (!githubOAuthIsConfigured()) {
    return NextResponse.json(
      { error: "Hyr me GitHub për të parë gjendjen e udhëtimit." },
      { status: 401, headers: noStore }
    );
  }

  try {
    const profili = await lexoProfilinAktiv();
    if (!profili) {
      return NextResponse.json(
        { error: "Hyr me GitHub për të parë gjendjen e udhëtimit." },
        { status: 401, headers: noStore }
      );
    }

    const gjendja = await lexoGjendjenUdhetimit(
      id,
      profili.github_id,
      profili.roli
    );

    if (!gjendja) {
      return NextResponse.json(
        { error: "Udhëtimi nuk u gjet." },
        { status: 404, headers: noStore }
      );
    }

    if (
      profili.roli === "shofer" &&
      gjendja.githubIdShofer !== profili.github_id
    ) {
      return NextResponse.json(
        { error: "Vetëm shoferi pronar mund t’i shohë kërkesat." },
        { status: 403, headers: noStore }
      );
    }

    return NextResponse.json(
      {
        udhetim: gjendja.udhetim,
        kerkesa: gjendja.kerkesa,
        roli: profili.roli,
      },
      { headers: noStore }
    );
  } catch (error) {
    console.error("Gabim gjatë leximit të gjendjes së udhëtimit:", error);
    return NextResponse.json(
      { error: "Gjendja nuk u lexua. Provo përsëri." },
      { status: 503, headers: noStore }
    );
  }
}
