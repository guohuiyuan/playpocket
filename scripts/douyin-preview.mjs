// Windows fallback for CLI versions that only support --selftest-browser on Unix.
// The official CLI still runs the simulator and evaluates the runtime report.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
const [cli, file, scene, edge, folder] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: edge });
try {
  await mkdir(folder, { recursive: true });
  for (const dpr of [1, 2]) {
    const page = await browser.newPage({
      viewport: { width: 1150, height: 960 },
      deviceScaleFactor: dpr,
    });
    const proc = spawn(
      cli,
      ["preview", file, "--scene", scene, "--no-open", "--json"],
      { windowsHide: true },
    );
    const closed = once(proc, "close");
    let stdout = "",
      stderr = "",
      opened;
    proc.stdout.setEncoding("utf8").on("data", (s) => (stdout += s));
    proc.stderr.setEncoding("utf8").on("data", (s) => {
      stderr += s;
      const url = stderr.match(
        /http:\/\/127\.0\.0\.1:\d+\/#cli=[^\s，]+(?=，|\s)/,
      )?.[0];
      if (url && !opened)
        opened = page.goto(url, { timeout: 15000 }).catch(() => null);
    });
    const timer = setTimeout(() => proc.kill(), 55000);
    try {
      const [code] = await closed;
      await opened;
      await page.screenshot({ path: join(folder, dpr + ".png") });
      const report = JSON.parse(stdout);
      await writeFile(
        join(folder, dpr + ".json"),
        JSON.stringify(report, null, 2),
      );
      if (
        !opened ||
        code ||
        !report.ok ||
        !report.report?.started ||
        !report.report.screen_painted ||
        report.report.errors?.length ||
        report.report.unsupported_api?.length
      )
        throw Error(report.error || "Preview failed at " + folder);
      console.log("Verified " + scene + " DPR " + dpr);
    } finally {
      clearTimeout(timer);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
