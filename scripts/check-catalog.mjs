import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
const json = async file => JSON.parse(await readFile(file, "utf8"));
const ids = new Set();
const documents = await json("public/data/library.json");
const { resources } = await json("public/data/curation/interactive.json");
for (const doc of documents) {
  assert(doc.document_id && !ids.has(doc.document_id), "Missing or duplicate document ID");
  ids.add(doc.document_id);
  await access(doc.public_file_path);
}
for (const entry of resources) {
  const meta = await json(entry.meta_path);
  assert.equal(meta.id, entry.asset_id);
  assert.equal(meta.status, "ready");
  assert(meta.id && !ids.has(meta.id), "Missing or duplicate interactive ID");
  ids.add(meta.id);
  await access(entry.href + meta.entry_file);
}
console.log(documents.length, "documents and", resources.length, "interactive entries checked");
