import { createServer } from "node:http";
import { readFile, realpath } from "node:fs/promises";
import { extname, sep } from "node:path";
import { pathToFileURL } from "node:url";

const root = await realpath(".");
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".md": "text/plain",
  ".woff2": "font/woff2",
};
export async function siteFile(url) {
  const name = decodeURIComponent(new URL(url, "http://localhost").pathname)
    .slice(1)
    .replace(/(^|\/)$/, "$1index.html");
  const type = types[extname(name)];
  if (
    !type ||
    !/^(?:(?:a2|as|interactive|public|styles|ui)\/|(?:index.html|app.js|document.html|document.js|stage.js|theme.js|favicon.svg)$)/.test(
      name
    ) ||
    /(^|\/)\.|\\/.test(name)
  )
    throw Error("Unknown path");
  const file = await realpath(name);
  if (file !== root + sep + name) throw Error("Unexpected path");
  return { contentType: type, body: await readFile(file) };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createServer(async (req, res) => {
    try {
      const { contentType, body } = await siteFile(req.url);
      res.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(4173, "127.0.0.1", () => console.log("Preview http://127.0.0.1:4173/"));
}
