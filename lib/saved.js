import { readFile, writeFile } from "node:fs/promises";

export async function loadSavedIds(path) {
  try {
    const raw = await readFile(path, "utf8");
    const ids = JSON.parse(raw);
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
      throw new Error("Saved jobs file must contain an array of job ids");
    }
    return ids;
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export function updateSavedIds(path, update) {
  const previous = writeQueues.get(path) ?? Promise.resolve();
  const operation = previous.then(async () => {
    const ids = await loadSavedIds(path);
    const updatedIds = update(ids);
    await writeFile(path, `${JSON.stringify(updatedIds, null, 2)}\n`, "utf8");
    return updatedIds;
  });
  writeQueues.set(path, operation.catch(() => {}));
  return operation;
}

const writeQueues = new Map();
