// node email-signature/src/build.mjs
// Writes the signature strip, the generator page and the PDF guide. Needs Google Chrome.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BURST_SVG, headerJpg, HORNS_SVG, stripPng, TEAR_SVG } from "./art.mjs";

const SRC = import.meta.dirname;
const OUT = join(SRC, "..");
const CHROME =
  process.env.CHROME ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const read = (file) => readFileSync(join(SRC, file), "utf8");
const dataUri = (type, buffer) =>
  `data:${type};base64,${buffer.toString("base64")}`;
const font = (family, weight, file) =>
  `@font-face{font-family:"${family}";font-weight:${weight};src:url(${dataUri("font/woff2", readFileSync(join(SRC, "fonts", file)))}) format("woff2")}`;

const [strip, header] = await Promise.all([stripPng(), headerJpg()]);
writeFileSync(join(OUT, "../public/assets/signature/zomaar-zomert.png"), strip);

const parts = {
  FONTS:
    font("Oswald", 700, "oswald-700-latin.woff2") +
    font("Open Sans", "300 800", "open-sans-latin.woff2"),
  STRIP: dataUri("image/png", strip),
  HEADER: dataUri("image/jpeg", header),
  TEAR: TEAR_SVG,
  HORNS: HORNS_SVG,
  BURST: BURST_SVG,
  SIGNATURE_JS: read("signature.js"),
};
const fill = (file) =>
  read(file).replace(/\{\{(\w+)\}\}/g, (_, key) => parts[key]);

writeFileSync(
  join(OUT, "zomaar-zomert-handtekening.html"),
  fill("generator.html"),
);

const tmp = mkdtempSync(join(tmpdir(), "zz-signature-"));
writeFileSync(join(tmp, "guide.html"), fill("guide.html"));
execFileSync(
  CHROME,
  [
    "--headless=new",
    `--user-data-dir=${join(tmp, "chrome")}`,
    "--no-pdf-header-footer",
    "--generate-pdf-document-outline",
    `--print-to-pdf=${join(OUT, "zomaar-zomert-handtekening-installeren.pdf")}`,
    join(tmp, "guide.html"),
  ],
  { stdio: "ignore" },
);
