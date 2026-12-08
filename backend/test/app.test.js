const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { Client } = require("pg");
const { test } = require("node:test");

const root = path.resolve(__dirname, "../..");

test("accounts and appointments are protected and double bookings are rejected", {
  skip: !process.env.DATABASE_URL && "Set DATABASE_URL to run PostgreSQL integration tests.",
}, async () => {
  const port = 31000 + Math.floor(Math.random() * 20000);
  const baseUrl = `http://127.0.0.1:${port}`;
  const prefix = `carepoint-test-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const emailA = `${prefix}-one@example.test`;
  const emailB = `${prefix}-two@example.test`;
  const server = spawn(process.execPath, ["src/server.js"], {
    cwd: path.join(root, "backend"),
    env: { ...process.env, PORT: String(port), SESSION_SECRET: "integration-test-secret" },
    stdio: "ignore",
  });

  async function stopServer() {
    if (server.exitCode === null && server.signalCode === null) {
      server.kill();
      await new Promise((resolve) => server.once("exit", resolve));
    }
  }

  async function request(pathname, method = "GET", body, cookie) {
    const response = await fetch(`${baseUrl}${pathname}`, {
      method,
      headers: {
        ...(body ? { "content-type": "application/json" } : {}),
        ...(cookie ? { cookie } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return {
      status: response.status,
      data: await response.json(),
      cookie: response.headers.get("set-cookie")?.split(";")[0] || cookie,
    };
  }

  async function waitForServer() {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      if (server.exitCode !== null) throw new Error(`Test server exited with code ${server.exitCode}.`);
      try {
        const response = await fetch(`${baseUrl}/api/doctors`);
        if (response.ok) return;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error("Test server did not start.");
  }

  try {
    await waitForServer();

    const directory = await request("/api/doctors");
    assert.equal(directory.data.doctors.length, 10);
    assert.equal(directory.data.specializations.length, 5);
    assert.equal((await request("/api/appointments")).status, 401);

    const userA = await request("/api/signup", "POST", {
      name: "Test User One",
      email: emailA,
      password: "securepass123",
    });
    const duplicateEmail = await request("/api/signup", "POST", {
      name: "Duplicate User",
      email: emailA.toUpperCase(),
      password: "securepass123",
    });
    const userB = await request("/api/signup", "POST", {
      name: "Test User Two",
      email: emailB,
      password: "securepass456",
    });
    assert.equal(userA.status, 201);
    assert.equal(duplicateEmail.status, 409);
    assert.equal(userB.status, 201);

    const date = new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const initialAvailability = await request(`/api/availability?doctorId=1&date=${date}`);
    assert.ok(initialAvailability.data.slots.includes("09:00"));
    const booking = await request("/api/appointments", "POST", {
      doctorId: 1,
      date,
      time: "09:00",
    }, userA.cookie);
    assert.equal(booking.status, 201);

    const updatedAvailability = await request(`/api/availability?doctorId=1&date=${date}`);
    assert.ok(!updatedAvailability.data.slots.includes("09:00"));
    const collision = await request("/api/appointments", "POST", {
      doctorId: 1,
      date,
      time: "09:00",
    }, userB.cookie);
    assert.equal(collision.status, 409);

    const appointmentsA = await request("/api/appointments", "GET", undefined, userA.cookie);
    const appointmentsB = await request("/api/appointments", "GET", undefined, userB.cookie);
    assert.equal(appointmentsA.data.appointments.length, 1);
    assert.equal(appointmentsB.data.appointments.length, 0);

    const forbiddenCancel = await request(`/api/appointments/${booking.data.appointment.id}/cancel`, "PATCH", {}, userB.cookie);
    assert.equal(forbiddenCancel.status, 404);
    const cancel = await request(`/api/appointments/${booking.data.appointment.id}/cancel`, "PATCH", {}, userA.cookie);
    assert.equal(cancel.status, 200);
    const availabilityAfterCancellation = await request(`/api/availability?doctorId=1&date=${date}`);
    assert.ok(availabilityAfterCancellation.data.slots.includes("09:00"));

    const rebook = await request("/api/appointments", "POST", {
      doctorId: 1,
      date,
      time: "09:00",
    }, userB.cookie);
    assert.equal(rebook.status, 201);
    assert.equal((await request("/api/logout", "POST", {}, userA.cookie)).status, 200);
    assert.equal((await request("/api/appointments", "GET", undefined, userA.cookie)).status, 401);
  } finally {
    await stopServer();
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      const users = await client.query("SELECT id FROM users WHERE email = ANY($1::text[])", [[emailA, emailB]]);
      const ids = users.rows.map((row) => row.id);
      if (ids.length) {
        await client.query("DELETE FROM sessions WHERE sess ->> 'userId' = ANY($1::text[])", [ids.map(String)]);
        await client.query("DELETE FROM appointments WHERE user_id = ANY($1::bigint[])", [ids]);
        await client.query("DELETE FROM users WHERE id = ANY($1::bigint[])", [ids]);
      }
    } finally {
      await client.end();
    }
  }
});
