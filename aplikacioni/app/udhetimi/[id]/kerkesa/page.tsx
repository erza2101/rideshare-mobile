import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import GjendjaUdhetimit from "@/lib/components/GjendjaUdhetimit";

type Parametrat = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function FaqjaKerkeses({ params }: Parametrat) {
  const { id } = await params;
  await connection();
  let udhetim;

  try {
    udhetim = await gjejUdhetimin(id);
  } catch (error) {
    console.error("Gabim gjatë leximit të udhëtimit për kërkesën:", error);

    return (
      <main className="p-6">
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }

  if (!udhetim) notFound();

  return (
    <main className="p-6">
      <Link href={`/udhetimi/${id}`}>← Kthehu te detajet</Link>
      <h1>Kërko vend</h1>
      <p>
        {udhetim.nisja} – {udhetim.destinacioni} · {udhetim.ora}
      </p>
      <GjendjaUdhetimit udhetim={udhetim} faqjaKerkeses />
    </main>
  );
}