import { Hono } from "hono";
import { cors } from "hono/cors";
import { eq, and } from "drizzle-orm";
import { rooms, players } from "./database/schema";
import { database } from "./database";
import { nanoid } from "nanoid";

const app = new Hono().basePath("api");

app.use(cors({ origin: "*" }));

// --- Room ---
app.post("/rooms", async (c) => {
  const db = database;
  const { hostName } = await c.req.json<{ hostName: string }>();
  const roomId = nanoid(6).toUpperCase();
  const hostId = nanoid();
  await db.insert(rooms).values({ id: roomId, hostId });
  await db.insert(players).values({ id: hostId, roomId, name: hostName });
  return c.json({ roomId, playerId: hostId }, 200);
});

app.get("/rooms/:roomId", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  const room = await db.select().from(rooms).where(eq(rooms.id, roomId)).get();
  if (!room) return c.json({ error: "Room not found" }, 404);
  const memberList = await db
    .select()
    .from(players)
    .where(eq(players.roomId, roomId));
  return c.json({ room, players: memberList }, 200);
});

// Join room
app.post("/rooms/:roomId/join", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  const { playerName } = await c.req.json<{ playerName: string }>();
  const room = await db.select().from(rooms).where(eq(rooms.id, roomId)).get();
  if (!room) return c.json({ error: "Room not found" }, 404);
  if (room.phase !== "lobby") return c.json({ error: "Game already started" }, 400);
  const playerId = nanoid();
  await db.insert(players).values({ id: playerId, roomId, name: playerName });
  return c.json({ playerId }, 200);
});

// Start game (host only)
app.post("/rooms/:roomId/start", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  const { playerId } = await c.req.json<{ playerId: string }>();
  const room = await db.select().from(rooms).where(eq(rooms.id, roomId)).get();
  if (!room) return c.json({ error: "Room not found" }, 404);
  if (room.hostId !== playerId) return c.json({ error: "Not host" }, 403);
  await db.update(rooms).set({ phase: "story" }).where(eq(rooms.id, roomId));
  return c.json({ ok: true }, 200);
});

// Advance story → individual
app.post("/rooms/:roomId/begin-individual", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  await db.update(rooms).set({ phase: "individual" }).where(eq(rooms.id, roomId));
  return c.json({ ok: true }, 200);
});

// Submit individual ranking
app.post("/rooms/:roomId/submit-individual", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  const { playerId, ranking } = await c.req.json<{
    playerId: string;
    ranking: string[];
  }>();

  const expertOrder = [
    "mirror","coat","water","flashlight","parachute","raincoat",
    "pistol","compass","map","animal_book","vodka","salt",
  ];
  const MAX_RAW = 72;
  let raw = 0;
  ranking.forEach((itemId, idx) => {
    const expertIdx = expertOrder.indexOf(itemId);
    raw += Math.abs(expertIdx - idx);
  });
  const score = Math.round((1 - raw / MAX_RAW) * 100);

  await db
    .update(players)
    .set({
      individualRanking: JSON.stringify(ranking),
      submittedIndividual: true,
      score,
    })
    .where(and(eq(players.id, playerId), eq(players.roomId, roomId)));

  const memberList = await db
    .select()
    .from(players)
    .where(eq(players.roomId, roomId));
  const allDone = memberList.every((p) => p.submittedIndividual);
  if (allDone) {
    await db
      .update(rooms)
      .set({ phase: "group_discuss" })
      .where(eq(rooms.id, roomId));
  }
  return c.json({ score, allDone }, 200);
});

// Submit group ranking
app.post("/rooms/:roomId/submit-group", async (c) => {
  const db = database;
  const roomId = c.req.param("roomId").toUpperCase();
  const { playerId, ranking } = await c.req.json<{
    playerId: string;
    ranking: string[];
  }>();
  const room = await db.select().from(rooms).where(eq(rooms.id, roomId)).get();
  if (!room) return c.json({ error: "Room not found" }, 404);
  if (room.hostId !== playerId) return c.json({ error: "Not host" }, 403);

  const expertOrder = [
    "mirror","coat","water","flashlight","parachute","raincoat",
    "pistol","compass","map","animal_book","vodka","salt",
  ];
  const MAX_RAW = 72;
  let rawGroup = 0;
  ranking.forEach((itemId, idx) => {
    const expertIdx = expertOrder.indexOf(itemId);
    rawGroup += Math.abs(expertIdx - idx);
  });
  const groupScore = Math.round((1 - rawGroup / MAX_RAW) * 100);

  await db
    .update(rooms)
    .set({ phase: "result", groupRanking: JSON.stringify(ranking) })
    .where(eq(rooms.id, roomId));

  await db
    .update(players)
    .set({ groupScore })
    .where(eq(players.roomId, roomId));

  return c.json({ groupScore }, 200);
});

app.get("/ping", (c) => c.json({ message: `Pong! ${Date.now()}` }, 200));

export default app;
export type AppType = typeof app;
