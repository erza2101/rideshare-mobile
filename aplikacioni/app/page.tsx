import Link from "next/link";
import { connection } from "next/server";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";
import { githubOAuthIsConfigured } from "@/lib/auth";
import { lexoProfilinAktiv } from "@/lib/lejet";
import { lexoPreferimet } from "@/lib/preferimet";
import ListaUdhetimeveClient from "@/lib/components/ListaUdhetimeve";
import Hyrja from "@/lib/components/Hyrja";

export const instant = false;

export default async function Home() {
  await connection();
  const hyrja = await Hyrja();
  const listaUdhetimeve = await ListaUdhetimeve();

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p>Zgjidh një nisje dhe lexo detajet para kërkesës.</p>

      {hyrja}
      <p>
        <Link href="/panel">Paneli i shoferit</Link>
      </p>

      {listaUdhetimeve}
    </main>
  );
}

async function ListaUdhetimeve() {
  let udhetimet: Udhetim[];
  let preferimet: string[] = [];
  let eshteKycur = false;

  try {
    udhetimet = await lexoUdhetimet();
    if (githubOAuthIsConfigured()) {
      const profili = await lexoProfilinAktiv();
      if (profili) {
        preferimet = await lexoPreferimet(profili.github_id);
        eshteKycur = true;
      }
    }
  } catch (error) {
    console.error("Gabim gjatë leximit të udhëtimeve ose preferimeve:", error);

    return (
      <section>
        <p role="alert">
          Udhëtimet ose preferimet nuk u ngarkuan. Kontrollo lidhjen me Neon dhe
          që skema e Java 9 është ekzekutuar; pastaj provo përsëri.
        </p>
        <Link href="/">Provo përsëri</Link>
      </section>
    );
  }

  if (udhetimet.length === 0) {
    return <p>Nuk ka udhëtime për momentin.</p>;
  }

  return (
    <ListaUdhetimeveClient
      udhetimet={udhetimet}
      preferimetFillestare={preferimet}
      eshteKycur={eshteKycur}
    />
  );
}
