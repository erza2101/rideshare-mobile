import "server-only";
import { getSql } from "./db";

export type StatusKerkese = "pending" | "accepted";

export type KerkeseUdhetimi = {
  id: string;
  udhetari: string;
  status: StatusKerkese;
};

export type GjendjaUdhetimit = {
  udhetim: {
    id: string;
    nisja: string;
    destinacioni: string;
    ora: string;
    vendtakimi: string;
    vende: number;
    shofer: string | null;
  };
  kerkesa: KerkeseUdhetimi[];
  githubIdShofer: string | null;
};

type RreshtGjendjeje = GjendjaUdhetimit["udhetim"] & {
  github_id_shofer: string | null;
  kerkesa: KerkeseUdhetimi[] | null;
};

export async function lexoGjendjenUdhetimit(
  udhetimId: string,
  githubId: string,
  roli: "udhetar" | "shofer"
): Promise<GjendjaUdhetimit | undefined> {
  const sql = getSql();
  const shoferiPoLexon = roli === "shofer";
  const rows = await sql`
    SELECT
      u.id::text AS id,
      u.nisja,
      u.destinacioni,
      u.ora,
      u.vendtakimi,
      u.vende,
      u.shofer_id AS github_id_shofer,
      p.emri AS shofer,
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', k.id::text,
              'udhetari', ud.emri,
              'status', k.status
            )
            ORDER BY k.created_at, k.id
          )
          FROM kerkesat_udhetimi k
          JOIN profilet ud ON ud.github_id = k.udhetar_id
          WHERE k.udhetim_id = u.id
            AND (
              (${shoferiPoLexon} AND u.shofer_id = ${githubId})
              OR (NOT ${shoferiPoLexon} AND k.udhetar_id = ${githubId})
            )
        ),
        '[]'::json
      ) AS kerkesa
    FROM udhetimet u
    LEFT JOIN profilet p ON p.github_id = u.shofer_id
    WHERE u.id = ${udhetimId}
    LIMIT 1
  `;
  const row = rows[0] as RreshtGjendjeje | undefined;

  if (!row) {
    return undefined;
  }

  return {
    udhetim: {
      id: row.id,
      nisja: row.nisja,
      destinacioni: row.destinacioni,
      ora: row.ora,
      vendtakimi: row.vendtakimi,
      vende: row.vende,
      shofer: row.shofer,
    },
    kerkesa: row.kerkesa ?? [],
    githubIdShofer: row.github_id_shofer,
  };
}
