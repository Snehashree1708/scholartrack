// Run with the server already running:  npm start   (then in another terminal)  npm test
// Optional: API_URL=http://localhost:5000 npm test
const test = require("node:test");
const assert = require("node:assert/strict");

const BASE = `${process.env.API_URL || "http://localhost:5000"}/api/tasks`;

async function call(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

const sample = { title: "Test task", subject: "Testing 101", due_date: "2030-01-15", priority: "High" };
let createdId;

test("GET /today returns an ISO date", async () => {
  const { status, body } = await call("/today");
  assert.equal(status, 200);
  assert.match(body.today, /^\d{4}-\d{2}-\d{2}$/);
});

test("POST creates a task with defaults", async () => {
  const { status, body } = await call("/", { method: "POST", body: sample });
  assert.equal(status, 201);
  assert.equal(body.title, sample.title);
  assert.equal(body.completed, false);
  assert.ok(body.id);
  assert.equal(body._id, undefined);
  createdId = body.id;
});

test("POST rejects missing title, bad date and bad priority with 400", async () => {
  for (const bad of [
    { ...sample, title: "" },
    { ...sample, due_date: "15/01/2030" },
    { ...sample, priority: "Whenever" },
  ]) {
    const { status, body } = await call("/", { method: "POST", body: bad });
    assert.equal(status, 400);
    assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
  }
});

test("GET lists the created task", async () => {
  const { status, body } = await call("/");
  assert.equal(status, 200);
  assert.ok(body.some((t) => t.id === createdId));
});

test("PUT updates a task", async () => {
  const { status, body } = await call(`/${createdId}`, { method: "PUT", body: { ...sample, title: "Renamed" } });
  assert.equal(status, 200);
  assert.equal(body.title, "Renamed");
});

test("PATCH toggle-complete flips completed both ways", async () => {
  const first = await call(`/${createdId}/toggle-complete`, { method: "PATCH" });
  assert.equal(first.body.completed, true);
  const second = await call(`/${createdId}/toggle-complete`, { method: "PATCH" });
  assert.equal(second.body.completed, false);
});

test("unknown id returns 404 on update, toggle and delete", async () => {
  assert.equal((await call("/nope", { method: "PUT", body: sample })).status, 404);
  assert.equal((await call("/nope/toggle-complete", { method: "PATCH" })).status, 404);
  assert.equal((await call("/nope", { method: "DELETE" })).status, 404);
});

test("DELETE removes the task", async () => {
  assert.equal((await call(`/${createdId}`, { method: "DELETE" })).status, 204);
  const { body } = await call("/");
  assert.ok(!body.some((t) => t.id === createdId));
});
