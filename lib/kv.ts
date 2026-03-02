import { Redis } from '@upstash/redis';

const TTL = 600; // 10 minutes in seconds

export type FileMeta = { fileName: string; fileSize: number; fileType: string };

// ─── In-memory fallback for local dev (no Redis configured) ──────────────────
const store = new Map<string, { value: string; expiresAt: number }>();

function memSet(key: string, value: string, ttl: number) {
  store.set(key, { value, expiresAt: Date.now() + ttl * 1000 });
}

function memGet(key: string): string | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { store.delete(key); return null; }
  return entry.value;
}

function memDel(...keys: string[]) {
  keys.forEach((k) => store.delete(k));
}

// ─── Redis or in-memory ───────────────────────────────────────────────────────
const hasRedis =
  typeof process.env.UPSTASH_REDIS_REST_URL === 'string' &&
  process.env.UPSTASH_REDIS_REST_URL.startsWith('https://') &&
  typeof process.env.UPSTASH_REDIS_REST_TOKEN === 'string' &&
  process.env.UPSTASH_REDIS_REST_TOKEN.length > 10;

let redis: Redis | null = null;
if (hasRedis) {
  redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

async function kvSet(key: string, value: string): Promise<void> {
  if (redis) {
    await redis.set(key, value, { ex: TTL });
  } else {
    memSet(key, value, TTL);
  }
}

async function kvGet(key: string): Promise<string | null> {
  if (redis) {
    const v = await redis.get<string>(key);
    if (!v) return null;
    return typeof v === 'string' ? v : JSON.stringify(v);
  }
  return memGet(key);
}

async function kvExists(key: string): Promise<boolean> {
  if (redis) return (await redis.exists(key)) === 1;
  return memGet(key) !== null;
}

async function kvDel(...keys: string[]): Promise<void> {
  if (redis) await redis.del(...keys);
  else memDel(...keys);
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function createRoom(code: string, meta: FileMeta): Promise<void> {
  await kvSet(`room:${code}:meta`, JSON.stringify(meta));
}

export async function roomExists(code: string): Promise<boolean> {
  return kvExists(`room:${code}:meta`);
}

export async function getMeta(code: string): Promise<FileMeta | null> {
  const v = await kvGet(`room:${code}:meta`);
  return v ? (JSON.parse(v) as FileMeta) : null;
}

export async function setOffer(code: string, offer: RTCSessionDescriptionInit): Promise<void> {
  await kvSet(`room:${code}:offer`, JSON.stringify(offer));
}

export async function getOffer(code: string): Promise<RTCSessionDescriptionInit | null> {
  const v = await kvGet(`room:${code}:offer`);
  return v ? (JSON.parse(v) as RTCSessionDescriptionInit) : null;
}

export async function setAnswer(code: string, answer: RTCSessionDescriptionInit): Promise<void> {
  await kvSet(`room:${code}:answer`, JSON.stringify(answer));
}

export async function getAnswer(code: string): Promise<RTCSessionDescriptionInit | null> {
  const v = await kvGet(`room:${code}:answer`);
  return v ? (JSON.parse(v) as RTCSessionDescriptionInit) : null;
}

export async function deleteRoom(code: string): Promise<void> {
  await kvDel(
    `room:${code}:meta`,
    `room:${code}:offer`,
    `room:${code}:answer`
  );
}

export function isUsingMemoryFallback(): boolean {
  return !hasRedis;
}
