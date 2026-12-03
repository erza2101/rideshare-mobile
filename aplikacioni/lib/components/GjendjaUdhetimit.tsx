"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import HyrjaButton from "@/components/HyrjaButton";
import type { Udhetim } from "../udhetimet";

type Kerkese = {
  id: string;
  udhetari: string;
  status: "pending" | "accepted";
};

type Snapshot = {
  udhetim: Udhetim & { shofer: string | null };
  kerkesa: Kerkese[];
  roli: "udhetar" | "shofer";
};

type GabimApi = Error & { status?: number };
const kohaMaksimaleLeximit = 10_000;

function lexoSnapshot(vlera: unknown): Snapshot | null {
  if (typeof vlera !== "object" || vlera === null) return null;

  const data = vlera as Record<string, unknown>;
  const udhetim = data.udhetim;
  const kerkesa = data.kerkesa;
  const roli = data.roli;
  if (
    typeof udhetim !== "object" ||
    udhetim === null ||
    (roli !== "udhetar" && roli !== "shofer") ||
    !Array.isArray(kerkesa)
  ) {
    return null;
  }

  const u = udhetim as Record<string, unknown>;
  if (
    typeof u.id !== "string" ||
    typeof u.nisja !== "string" ||
    typeof u.destinacioni !== "string" ||
    typeof u.ora !== "string" ||
    typeof u.vendtakimi !== "string" ||
    typeof u.vende !== "number" ||
    !(typeof u.shofer === "string" || u.shofer === null)
  ) {
    return null;
  }

  const kerkesat: Kerkese[] = [];
  for (const item of kerkesa) {
    if (typeof item !== "object" || item === null) return null;
    const k = item as Record<string, unknown>;
    if (
      typeof k.id !== "string" ||
      typeof k.udhetari !== "string" ||
      (k.status !== "pending" && k.status !== "accepted")
    ) {
      return null;
    }
    kerkesat.push({
      id: k.id,
      udhetari: k.udhetari,
      status: k.status,
    });
  }

  return {
    roli,
    kerkesa: kerkesat,
    udhetim: {
      id: u.id,
      nisja: u.nisja,
      destinacioni: u.destinacioni,
      ora: u.ora,
      vendtakimi: u.vendtakimi,
      vende: u.vende,
      shofer: u.shofer,
    },
  };
}

async function mesazhiNgaPergjigjja(
  response: Response,
  fallback: string
): Promise<GabimApi> {
  let message = fallback;
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    ) {
      message = body.error;
    }
  } catch (error) {
    console.error("Përgjigjja e serverit nuk ishte JSON i vlefshëm:", error);
  }

  return Object.assign(new Error(message), { status: response.status });
}

function etiketaStatusit(status: Kerkese["status"]) {
  return status === "accepted" ? "U pranua" : "Në pritje";
}

export default function GjendjaUdhetimit({
  udhetim,
  faqjaKerkeses = false,
}: {
  udhetim: Udhetim;
  faqjaKerkeses?: boolean;
}) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [poRilidhet, setPoRilidhet] = useState(false);
  const [gabimLeximi, setGabimLeximi] = useState("");
  const [gabimVeprimi, setGabimVeprimi] = useState("");
  const [veprimAktiv, setVeprimAktiv] = useState<string | null>(null);
  const kerkesatNeFluturim = useRef(new Map<string, Promise<void>>());
  const kontrolluesi = useRef<AbortController | null>(null);
  const numerKerkese = useRef(0);
  const eshteMontuar = useRef(false);

  const rifresko = useCallback((): Promise<void> => {
    const aktive = kerkesatNeFluturim.current.get(udhetim.id);
    if (aktive) return aktive;

    const controller = new AbortController();
    kontrolluesi.current = controller;
    const numer = ++numerKerkese.current;
    const kerkesa = (async () => {
      let kohaMbaroi = false;
      const timerKohe = window.setTimeout(() => {
        kohaMbaroi = true;
        controller.abort();
      }, kohaMaksimaleLeximit);

      try {
        const response = await fetch(
          `/api/udhetimet/${encodeURIComponent(udhetim.id)}/gjendja`,
          { cache: "no-store", signal: controller.signal }
        );
        if (!response.ok) {
          throw await mesazhiNgaPergjigjja(
            response,
            "Gjendja nuk u lexua. Provo përsëri."
          );
        }

        const eRe = lexoSnapshot(await response.json());
        if (!eRe) {
          throw new Error("Serveri ktheu një gjendje të pavlefshme.");
        }

        if (eshteMontuar.current && numer === numerKerkese.current) {
          setSnapshot(eRe);
          setPoRilidhet(false);
          setGabimLeximi("");
        }
      } catch (error) {
        const gabim = error as GabimApi;
        if (controller.signal.aborted) {
          if (
            kohaMbaroi &&
            eshteMontuar.current &&
            numer === numerKerkese.current
          ) {
            setPoRilidhet(true);
            setGabimLeximi("Serveri nuk u përgjigj në kohë.");
          }
          return;
        }

        if (eshteMontuar.current && numer === numerKerkese.current) {
          if (gabim.status === 401 || gabim.status === 403 || gabim.status === 404) {
            setGabimLeximi(gabim.message);
            setPoRilidhet(false);
          } else {
            setPoRilidhet(true);
            setGabimLeximi(gabim.message);
          }
        }
      } finally {
        window.clearTimeout(timerKohe);
      }
    })();

    kerkesatNeFluturim.current.set(udhetim.id, kerkesa);
    void kerkesa.finally(() => {
      if (kerkesatNeFluturim.current.get(udhetim.id) === kerkesa) {
        kerkesatNeFluturim.current.delete(udhetim.id);
      }
      if (kontrolluesi.current === controller) {
        kontrolluesi.current = null;
      }
    });
    return kerkesa;
  }, [udhetim.id]);

  useEffect(() => {
    const pendingRequests = kerkesatNeFluturim.current;
    function rifreskoPasRilidhjes() {
      const aktive = pendingRequests.get(udhetim.id);
      if (aktive) {
        void aktive.then(() => {
          if (navigator.onLine && eshteMontuar.current) {
            void rifresko();
          }
        });
      } else {
        void rifresko();
      }
    }

    eshteMontuar.current = true;
    void rifresko();
    const timer = window.setInterval(() => {
      void rifresko();
    }, 5000);
    window.addEventListener("online", rifreskoPasRilidhjes);

    return () => {
      eshteMontuar.current = false;
      window.clearInterval(timer);
      window.removeEventListener("online", rifreskoPasRilidhjes);
      numerKerkese.current += 1;
      kontrolluesi.current?.abort();
      kontrolluesi.current = null;
      pendingRequests.clear();
    };
  }, [rifresko, udhetim.id]);

  async function dergoVeprimin(
    kyci: string,
    url: string,
    method: "POST"
  ) {
    if (poRilidhet || veprimAktiv) return;
    setVeprimAktiv(kyci);
    setGabimVeprimi("");

    try {
      const response = await fetch(url, {
        method,
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw await mesazhiNgaPergjigjja(
          response,
          "Veprimi nuk u ruajt. Provo përsëri."
        );
      }

      await response.json();
      await rifresko();
      await rifresko();
    } catch (error) {
      const gabim = error as GabimApi;
      console.error("Veprimi i kërkesës së udhëtimit dështoi:", error);
      setGabimVeprimi(gabim.message || "Veprimi nuk u ruajt. Provo përsëri.");
      if (gabim.status === undefined || gabim.status >= 500) {
        setPoRilidhet(true);
        setGabimLeximi(gabim.message || "Serveri nuk u përgjigj.");
      }
    } finally {
      setVeprimAktiv(null);
    }
  }

  const kerkesaIme =
    snapshot?.roli === "udhetar" ? snapshot.kerkesa[0] : undefined;

  return (
    <section aria-label="Gjendja e udhëtimit">
      <h2>Gjendja e udhëtimit</h2>
      <p>Vende të lira: {snapshot?.udhetim.vende ?? udhetim.vende}</p>
      <p>Shoferi: {snapshot?.udhetim.shofer ?? "Ende pa shofer të caktuar"}</p>

      {!snapshot && !gabimLeximi && <p>Po lexohet gjendja nga serveri…</p>}
      {gabimLeximi && !snapshot && (
        <div role="alert">
          <p>{gabimLeximi}</p>
          {gabimLeximi.toLowerCase().includes("hyr") && <HyrjaButton />}
          <button type="button" onClick={() => void rifresko()}>
            Provo përsëri
          </button>
        </div>
      )}
      {gabimLeximi && snapshot && !poRilidhet && (
        <div role="alert">
          <p>{gabimLeximi}</p>
          {gabimLeximi.toLowerCase().includes("hyr") && <HyrjaButton />}
        </div>
      )}
      {poRilidhet && (
        <p role="status" aria-live="polite">
          Po rilidhemi · të dhënat e fundit mund të jenë të vjetra.
        </p>
      )}
      {gabimVeprimi && (
        <div role="alert">
          <p>{gabimVeprimi}</p>
          {gabimVeprimi.toLowerCase().includes("hyr") && <HyrjaButton />}
        </div>
      )}

      {snapshot?.roli === "udhetar" && (
        <div>
          <h3>Kërkesa ime</h3>
          <p>{kerkesaIme ? etiketaStatusit(kerkesaIme.status) : "Pa kërkesë"}</p>
          {faqjaKerkeses &&
            (kerkesaIme ? (
              <p>
                {kerkesaIme.status === "accepted"
                  ? "Vendi u konfirmua."
                  : "Kërkesa u dërgua; prit përgjigjen e shoferit."}
              </p>
            ) : (
              <button
                type="button"
                disabled={
                  Boolean(veprimAktiv) ||
                  Boolean(gabimLeximi) ||
                  poRilidhet ||
                  snapshot.udhetim.vende <= 0
                }
                onClick={() =>
                  void dergoVeprimin(
                    "request",
                    `/api/udhetimet/${encodeURIComponent(udhetim.id)}/kerkesa`,
                    "POST"
                  )
                }
              >
                {veprimAktiv === "request"
                  ? "Po dërgohet…"
                  : snapshot.udhetim.vende > 0
                    ? "Dërgo kërkesën"
                    : "Nuk ka vende të lira"}
              </button>
            ))}
        </div>
      )}

      {snapshot?.roli === "shofer" && (
        <div>
          <h3>Kërkesat për udhëtimin tënd</h3>
          {snapshot.kerkesa.length === 0 ? (
            <p>Ende nuk ka kërkesa.</p>
          ) : (
            <ul>
              {snapshot.kerkesa.map((kerkesa) => (
                <li key={kerkesa.id}>
                  <p>
                    {kerkesa.udhetari}: {etiketaStatusit(kerkesa.status)}
                  </p>
                  {kerkesa.status === "pending" && (
                    <button
                      type="button"
                      disabled={
                        Boolean(veprimAktiv) ||
                        Boolean(gabimLeximi) ||
                        poRilidhet ||
                        snapshot.udhetim.vende <= 0
                      }
                      onClick={() =>
                        void dergoVeprimin(
                          kerkesa.id,
                          `/api/kerkesat/${encodeURIComponent(kerkesa.id)}/prano`,
                          "POST"
                        )
                      }
                    >
                      {veprimAktiv === kerkesa.id
                        ? "Po pranohet…"
                        : snapshot.udhetim.vende > 0
                          ? "Prano kërkesën"
                          : "Nuk ka vende të lira"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {snapshot && (
        <p aria-live="polite">
          Gjendja u lexua nga serveri · përditësim automatik çdo 5 sekonda.
        </p>
      )}
      {!faqjaKerkeses && (
        <Link href={`/udhetimi/${encodeURIComponent(udhetim.id)}/kerkesa`}>
          Kërko vend
        </Link>
      )}
    </section>
  );
}
