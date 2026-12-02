import { NextResponse } from "next/server";

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  return NextResponse.json(
    { saved: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
