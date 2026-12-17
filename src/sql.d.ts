declare module "sql.js" {
  interface Db {
    exec(query: string): { values: (string | number | null)[][] }[];
    close(): void;
  }
  export default function init(opts: {
    wasmBinary: ArrayBuffer;
  }): Promise<{ Database: new (input: Uint8Array) => Db }>;
}
