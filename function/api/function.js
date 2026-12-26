const STATUS_MAP = {
  1: "Scheduled",
  2: "Active",
  3: "Completed",
  4: "Canceled",
};

const CACHE_TTL_SECONDS = 300; // 5 menit

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;

  if (!env.DISCORD_TOKEN || !env.GUILD_ID) {
    return jsonResponse(
      { error: "DISCORD_TOKEN atau GUILD_ID belum dikonfigurasi." },
      500,
      "no-store"
    );
  }

  const cache = caches.default;
  const cacheKey = new Request(request.url, { method: "GET" });

  // 1. Cek cache dulu
  const cached = await cache.match(cacheKey);
  if (cached) {
    return cached;
  }

  // 2. Jika cache kosong / expired, ambil dari Discord REST API
  const discordUrl = `https://discord.com/api/v10/guilds/${env.GUILD_ID}/scheduled-events?with_user_count=true`;

  let discordRes;
  try {
    discordRes = await fetch(discordUrl, {
      headers: {
        Authorization: `Bot ${env.DISCORD_TOKEN}`,
        "User-Agent": "DiscordBot (van-der-linde, 1.0)",
      },
    });
  } catch {
    return jsonResponse(
      { error: "Gagal terhubung ke Discord API." },
      502,
      "no-store"
    );
  }

  if (!discordRes.ok) {
    return jsonResponse(
      { error: `Discord API error: ${discordRes.status}` },
      502,
      "no-store"
    );
  }

  const rawEvents = await discordRes.json();

  // 3. Bentuk ulang ke kontrak JSON yang bersih untuk frontend
  const events = rawEvents
    .map((ev) => ({
      id: ev.id,
      name: ev.name,
      description: ev.description?.trim() ? ev.description : null,
      status: STATUS_MAP[ev.status] ?? "Unknown",
      start_time: ev.scheduled_start_time,
      end_time: ev.scheduled_end_time ?? null,
      user_count: ev.user_count ?? 0,
      url: `https://discord.com/events/${env.GUILD_ID}/${ev.id}`,
    }))
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time));

  const payload = {
    updated_at: new Date().toISOString(),
    events,
  };

  const response = jsonResponse(
    payload,
    200,
    `public, s-maxage=${CACHE_TTL_SECONDS}, max-age=60`
  );

  // Simpan ke cache edge di background (tidak memperlambat response)
  waitUntil(cache.put(cacheKey, response.clone()));

  return response;
}

function jsonResponse(body, status, cacheControl) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": cacheControl,
    },
  });
}
