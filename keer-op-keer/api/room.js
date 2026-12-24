// Vercel Function: POST /api/room. Logica staat in server/room.js.
import { Redis } from '@upstash/redis';
import { respond, TTL_SECONDS } from '../server/room.js';

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

/** @type {import('../server/room.js').Store | null} */
const store = redis && {
  read: (key) => redis.hgetall(key),
  create: async (key, { game, ...players }) => {
    if (!(await redis.hsetnx(key, 'game', game))) return false;
    await redis.pipeline().hset(key, players).expire(key, TTL_SECONDS).exec();
    return true;
  },
  write: async (key, fields) => {
    await redis.pipeline().hset(key, fields).expire(key, TTL_SECONDS).exec();
  },
  remove: async (key, field) => {
    await redis.hdel(key, field);
  },
};

/** @param {Request} request */
export async function POST(request) {
  if (!store)
    return Response.json(
      { error: 'Samen spelen is op deze server nog niet ingesteld.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  return respond(request, store);
}
