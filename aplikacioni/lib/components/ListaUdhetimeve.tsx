"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Udhetim } from "../udhetimet";

type Props = {
  udhetimet: Udhetim[];
  preferimetFillestare: string[];
  eshteKycur: boolean;
  endpoint?: string;
};

export default function ListaUdhetimeve({
  udhetimet,
  preferimetFillestare,
  eshteKycur,
  endpoint = "/api/preferimet",
}: Props) {
  const [preferimet, setPreferimet] = useState(
    () => new Set(preferimetFillestare)
  );
  const [nePritje, setNePritje] = useState(() => new Set<string>());
  const [gabimet, setGabimet] = useState<Record<string, string>>({});
  const kerkesatAktive = useRef(new Set<string>());

  async function ruajPreferimin(udhetimId: string) {
    if (
      !eshteKycur ||
      preferimet.has(udhetimId) ||
      kerkesatAktive.current.has(udhetimId)
    ) {
      return;
    }

    kerkesatAktive.current.add(udhetimId);
    setNePritje((aktuale) => new Set(aktuale).add(udhetimId));
    setPreferimet((aktuale) => new Set(aktuale).add(udhetimId));
    setGabimet((aktuale) => {
      const eRe = { ...aktuale };
      delete eRe[udhetimId];
      return eRe;
    });

    try {
      const pergjigjja = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ udhetimId }),
      });

      if (!pergjigjja.ok) {
        throw new Error("Ruajtja e preferimit dështoi.");
      }
    } catch (error) {
      console.error("Nuk u ruajt udhëtimi i preferuar:", error);
      setPreferimet((aktuale) => {
        const eRe = new Set(aktuale);
        eRe.delete(udhetimId);
        return eRe;
      });
      setGabimet((aktuale) => ({
        ...aktuale,
        [udhetimId]: "Nuk u ruajt. Provo përsëri.",
      }));
    } finally {
      kerkesatAktive.current.delete(udhetimId);
      setNePritje((aktuale) => {
        const eRe = new Set(aktuale);
        eRe.delete(udhetimId);
        return eRe;
      });
    }
  }

  return (
    <section aria-label="Udhëtimet drejt AAB">
      <p>
        Të preferuarat{" "}
        <strong data-testid="favorites-count">{preferimet.size}</strong>
      </p>
      <p>Preferim personal · jo rezervim</p>
      <div className="trip-list">
        {udhetimet.map((udhetim) => {
          const eshtePreferuar = preferimet.has(udhetim.id);
          const poRuhet = nePritje.has(udhetim.id);
          const gabimi = gabimet[udhetim.id];

          return (
            <article key={udhetim.id}>
              <h2>
                {udhetim.nisja} – {udhetim.destinacioni}
              </h2>
              <p>Ora: {udhetim.ora}</p>
              <p>Vende të lira: {udhetim.vende}</p>
              <p>Vendtakimi: {udhetim.vendtakimi}</p>
              <button
                type="button"
                data-testid={`favorite-${udhetim.id}`}
                disabled={!eshteKycur || eshtePreferuar || poRuhet}
                onClick={() => void ruajPreferimin(udhetim.id)}
              >
                {eshtePreferuar
                  ? poRuhet
                    ? "★ Po ruhet…"
                    : "★ I ruajtur"
                  : gabimi
                    ? "☆ Provo përsëri"
                    : eshteKycur
                      ? "☆ Ruaj udhëtimin"
                      : "☆ Hyr për të ruajtur"}
              </button>
              <p role="status" aria-live="polite">
                {poRuhet
                  ? "Po presim konfirmimin e serverit."
                  : gabimi
                    ? gabimi
                    : eshtePreferuar
                      ? "U ruajt te të preferuarat."
                      : !eshteKycur
                        ? "Hyr me GitHub për të ruajtur udhëtime."
                        : "Nuk është te të preferuarat."}
              </p>
              <Link href={`/udhetimi/${udhetim.id}`}>Shiko detajet</Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
