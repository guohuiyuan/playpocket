import init from "sql.js";
import wasm from "sql.js/dist/sql-wasm.wasm?url";
import { readFile } from "./material";

export const cpTable = [
  "CpStory/cp.db",
  "select story,gong,shou from cp_story order by id",
] as const;

async function sqlite() {
  const response = await fetch(wasm);
  if (!response.ok) throw Error("SQLite unavailable");
  return init({ wasmBinary: await response.arrayBuffer() });
}
export async function readTable(file: string, sql: string) {
  const [SQL, data] = await Promise.all([sqlite(), readFile(file)]);
  const db = new SQL.Database(new Uint8Array(await data.arrayBuffer()));
  try {
    db.exec("PRAGMA trusted_schema=OFF; PRAGMA query_only=ON");
    return db
      .exec(sql)[0]
      .values.map((row) => row.map((v) => String(v ?? "").trim()));
  } finally {
    db.close();
  }
}
