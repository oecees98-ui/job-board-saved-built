import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createApp } from "../server.js";

// Each test gets its own empty saved file, so real data is never touched.
async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), "saved-"));
  const savedFile = pathToFileURL(join(dir, "saved.json"));
  const servers = [];
  t.after(async () => {
    servers.forEach((s) => s.close());
    await rm(dir, { recursive: true });
  });
  async function start() {
    const server = createApp({ savedFile });
    servers.push(server);
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://localhost:${server.address().port}/api/saved`;
    return {
      save: (body) => fetch(base, { method: "POST", body }),
      remove: (id) => fetch(`${base}/${id}`, { method: "DELETE" }),
      ids: async () => (await (await fetch(base)).json()).map((job) => job.id),
    };
  }
  return start;
}

const body = (jobId) => JSON.stringify({ jobId });

test("saves, lists and removes a job", async (t) => {
  const api = await (await setup(t))();
  assert.deepEqual(await api.ids(), []);
  assert.equal((await api.save(body("j2"))).status, 201);
  assert.deepEqual(await api.ids(), ["j2"]);
  assert.equal((await api.remove("j2")).status, 204);
  assert.deepEqual(await api.ids(), []);
  assert.equal((await api.remove("j2")).status, 204);
});

test("saving twice keeps one copy", async (t) => {
  const api = await (await setup(t))();
  await api.save(body("j1"));
  assert.equal((await api.save(body("j1"))).status, 200);
  assert.deepEqual(await api.ids(), ["j1"]);
});

test("rejects unknown ids and bad requests", async (t) => {
  const api = await (await setup(t))();
  const unknown = await api.save(body("nope"));
  assert.equal(unknown.status, 404);
  assert.match((await unknown.json()).error, /nope/);
  assert.equal((await api.remove("nope")).status, 404);
  for (const bad of ["not json", "null", "{}", '{"jobId":1}', body("x".repeat(20_000))]) {
    assert.equal((await api.save(bad)).status, 400, bad.slice(0, 20));
  }
  assert.deepEqual(await api.ids(), []);
});

test("saved jobs survive a server restart", async (t) => {
  const start = await setup(t);
  await (await start()).save(body("j3"));
  assert.deepEqual(await (await start()).ids(), ["j3"]);
});
