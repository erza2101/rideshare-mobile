import "server-only";
import { getSql } from "./db";

export async function lexoPreferimet(githubId: string): Promise<string[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT udhetim_id::text AS udhetim_id
    FROM preferimet
    WHERE github_id = ${githubId}
    ORDER BY created_at DESC
  `;

  return rows.map((row) => String(row.udhetim_id));
}

export async function ruajPreferimin(
  githubId: string,
  udhetimId: string
): Promise<boolean> {
  if (!/^\d+$/.test(udhetimId)) {
    return false;
  }

  const numerId = Number(udhetimId);
  if (!Number.isSafeInteger(numerId) || numerId <= 0) {
    return false;
  }

  const sql = getSql();
  const udhetimet = await sql`
    SELECT id
    FROM udhetimet
    WHERE id = ${numerId}
    LIMIT 1
  `;

  if (udhetimet.length === 0) {
    return false;
  }

  await sql`
    INSERT INTO preferimet (github_id, udhetim_id)
    VALUES (${githubId}, ${numerId})
    ON CONFLICT (github_id, udhetim_id) DO NOTHING
  `;

  return true;
}
