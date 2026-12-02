"use client";

import { useState } from "react";

type GjendjaVendndodhjes =
  | "idle"
  | "loading"
  | "success"
  | "denied"
  | "timeout"
  | "unavailable";

const mesazhetVendndodhjes: Record<GjendjaVendndodhjes, string> = {
  idle: "",
  loading: "Po kërkojmë vendndodhjen…",
  success:
    "Pozicioni u mor. Vendtakimin zgjidhe vetë duke e shkruar më sipër.",
  denied: "Leja u refuzua. Shkruaj vendtakimin vetë.",
  timeout: "Koha mbaroi. Provo sërish ose shkruaj vendtakimin vetë.",
  unavailable:
    "Vendndodhja nuk mund të lexohet në këtë pajisje. Shkruaj vendtakimin vetë.",
};

export default function Vendtakimi() {
  const [teksti, setTeksti] = useState("");
  const [vendtakimi, setVendtakimi] = useState("");
  const [gabimi, setGabimi] = useState("");
  const [gjendja, setGjendja] = useState<GjendjaVendndodhjes>("idle");
  const [saktesia, setSaktesia] = useState<number | null>(null);

  function konfirmoVendtakimin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const zgjedhja = teksti.trim();

    if (!zgjedhja) {
      setGabimi("Shkruaj vendtakimin para se ta konfirmosh.");
      return;
    }

    setVendtakimi(zgjedhja);
    setGabimi("");
  }

  function perdorVendndodhjen() {
    setSaktesia(null);

    if (!navigator.geolocation) {
      setGjendja("unavailable");
      return;
    }

    setGjendja("loading");

    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setSaktesia(Math.round(position.coords.accuracy));
          setGjendja("success");
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setGjendja("denied");
          } else if (error.code === error.TIMEOUT) {
            setGjendja("timeout");
          } else {
            setGjendja("unavailable");
          }
        },
        { timeout: 10000 }
      );
    } catch (error) {
      console.error("Leximi i vendndodhjes nuk mund të nisej:", error);
      setGjendja("unavailable");
    }
  }

  return (
    <section aria-labelledby="titulli-vendtakimit">
      <h2 id="titulli-vendtakimit">Zgjidh vendtakimin tënd</h2>
      <form onSubmit={konfirmoVendtakimin}>
        <label htmlFor="meeting-input">Shkruaj vendtakimin</label>
        <input
          id="meeting-input"
          data-testid="meeting-input"
          type="text"
          value={teksti}
          onChange={(event) => {
            setTeksti(event.target.value);
            setGabimi("");
          }}
          autoComplete="off"
        />
        <button data-testid="confirm-meeting" type="submit">
          Konfirmo në telefon
        </button>
      </form>

      <p data-testid="meeting-error" role="alert">
        {gabimi}
      </p>
      <p>
        Vendtakimi i konfirmuar:{" "}
        <strong data-testid="confirmed-meeting">
          {vendtakimi || "Ende pa zgjedhje"}
        </strong>
      </p>

      <button
        data-testid="locate-me"
        type="button"
        onClick={perdorVendndodhjen}
        disabled={gjendja === "loading"}
      >
        {gjendja === "loading"
          ? "Po kërkojmë vendndodhjen…"
          : "Përdor vendndodhjen time"}
      </button>
      <p data-testid="location-status" data-state={gjendja} role="status">
        {mesazhetVendndodhjes[gjendja]}
      </p>
      <p data-testid="location-accuracy" aria-live="polite">
        {saktesia === null ? "" : `Saktësia: ${saktesia} m`}
      </p>
      <p>Vendtakimi ruhet vetëm në këtë faqe; nuk i dërgohet shoferit.</p>
    </section>
  );
}
