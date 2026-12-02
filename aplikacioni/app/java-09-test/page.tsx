import { notFound } from "next/navigation";
import ListaUdhetimeve from "@/lib/components/ListaUdhetimeve";
import type { Udhetim } from "@/lib/udhetimet";

const udhetimetFiktive: Udhetim[] = [
  {
    id: "java-09-demo-1",
    nisja: "Ferizaj",
    destinacioni: "AAB",
    ora: "08:15",
    vendtakimi: "Stacioni kryesor",
    vende: 2,
  },
];

export default function TestiJava09() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <main className="p-6">
      <p>Simulim për klasë · udhëtim fiktiv · pa ruajtje në Neon</p>
      <h1>RideShare · Testi i Java 9</h1>
      <ListaUdhetimeve
        udhetimet={udhetimetFiktive}
        preferimetFillestare={[]}
        eshteKycur
        endpoint="/api/java-09-test/preferimet"
      />
    </main>
  );
}
