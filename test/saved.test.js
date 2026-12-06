import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server.js";

async function startApp(savedJobsPath) {
  const server = createApp({ savedJobsPath });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => {
      if (!server.listening) return Promise.resolve();
      return new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    },
  };
}

test("saved jobs can be created, listed, persisted and removed through the API", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-"));
  const savedJobsPath = join(directory, "saved-jobs.json");
  t.after(() => rm(directory, { recursive: true, force: true }));

  const app = await startApp(savedJobsPath);
  t.after(() => app.close());

  const save = await fetch(`${app.baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "j2" }),
  });
  assert.equal(save.status, 200);
  assert.equal((await save.json()).job.id, "j2");

  const duplicate = await fetch(`${app.baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "j2" }),
  });
  assert.equal(duplicate.status, 200);
  assert.deepEqual(JSON.parse(await readFile(savedJobsPath, "utf8")), ["j2"]);

  const listed = await fetch(`${app.baseUrl}/api/saved`);
  assert.deepEqual((await listed.json()).map((job) => job.id), ["j2"]);

  const unknown = await fetch(`${app.baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "missing" }),
  });
  assert.equal(unknown.status, 404);
  assert.match((await unknown.json()).error, /Job not found/);

  await app.close();
  const restartedApp = await startApp(savedJobsPath);
  t.after(() => restartedApp.close());
  const persisted = await fetch(`${restartedApp.baseUrl}/api/saved`);
  assert.deepEqual((await persisted.json()).map((job) => job.id), ["j2"]);

  const removed = await fetch(`${restartedApp.baseUrl}/api/saved/j2`, { method: "DELETE" });
  assert.equal(removed.status, 200);
  assert.deepEqual(await (await fetch(`${restartedApp.baseUrl}/api/saved`)).json(), []);
});

test("saving requires a job id", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "job-board-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const app = await startApp(join(directory, "saved-jobs.json"));
  t.after(() => app.close());

  const response = await fetch(`${app.baseUrl}/api/saved`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  assert.equal(response.status, 400);
});
