const SITE_KEY = "uslearn.clerindev.com";
const WRITE_CACHE_TTL_SECONDS = 60 * 60;
const READ_CACHE_TTL_SECONDS = 60 * 10;
const SITE_ID_CACHE_TTL_SECONDS = 60 * 60 * 24;
const SITE_ID_CACHE_URL = `https://sc.local/meta/site-id/${encodeURIComponent(SITE_KEY)}`;

let inMemorySiteId = null;

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return jsonError(
      { error: "Method Not Allowed", message: "GET method is required." },
      405,
      { Allow: "GET" },
    );
  }

  const db = resolveDatabase(context.env);
  if (!db) {
    return jsonError(
      {
        error: "D1 binding not found",
        message:
          "Configure one of these D1 bindings in Cloudflare Pages: CLERIN_SITE, SITE_COUNTER, DB, site_counter, or site-counter.",
      },
      500,
    );
  }

  try {
    const siteId = await resolveSiteIdWithCache(db);

    const ip = extractClientIp(context.request);
    const ipHash = await sha256Hex(ip);

    const writeCacheRequest = new Request(
      `https://sc.local/write/${encodeURIComponent(SITE_KEY)}/${ipHash}`,
      { method: "GET" },
    );
    const readCacheRequest = new Request(
      `https://sc.local/read/${encodeURIComponent(SITE_KEY)}/${ipHash}`,
      { method: "GET" },
    );

    let writeCacheState = "miss";
    let counted = false;

    const writeCacheHit = await caches.default.match(writeCacheRequest);
    if (writeCacheHit) {
      writeCacheState = "hit";
    } else {
      await incrementCounters(db, siteId);
      counted = true;
      await caches.default.put(
        writeCacheRequest,
        new Response("1", {
          headers: {
            "Cache-Control": `public, max-age=${WRITE_CACHE_TTL_SECONDS}`,
          },
        }),
      );
    }

    let readCacheState = counted ? "bypass" : "miss";
    let snapshot = null;

    if (!counted) {
      const readCacheHit = await caches.default.match(readCacheRequest);
      if (readCacheHit) {
        const cachedPayload = await safeJson(readCacheHit);
        if (cachedPayload) {
          readCacheState = "hit";
          snapshot = cachedPayload;
        }
      }
    }

    if (!snapshot) {
      snapshot = await readCounterSnapshot(db, siteId);
      await caches.default.put(
        readCacheRequest,
        new Response(JSON.stringify(snapshot), {
          headers: {
            "Cache-Control": `public, max-age=${READ_CACHE_TTL_SECONDS}`,
            "Content-Type": "application/json; charset=utf-8",
          },
        }),
      );
    }

    const payload = {
      siteKey: SITE_KEY,
      day: snapshot.day,
      dailyVisits: snapshot.dailyVisits,
      totalVisits: snapshot.totalVisits,
      counted,
      cache: {
        write: writeCacheState,
        read: readCacheState,
      },
      updatedAt: snapshot.updatedAt,
    };

    return jsonOk(payload, writeCacheState, readCacheState);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonError(
      {
        error: "Failed to process site counter",
        message,
      },
      500,
    );
  }
}

function resolveDatabase(env) {
  return (
    env?.CLERIN_SITE ??
    env?.SITE_COUNTER ??
    env?.DB ??
    env?.site_counter ??
    env?.["site-counter"] ??
    null
  );
}

async function resolveSiteIdWithCache(db) {
  if (Number.isInteger(inMemorySiteId) && inMemorySiteId > 0) {
    return inMemorySiteId;
  }

  const siteIdCacheRequest = new Request(SITE_ID_CACHE_URL, { method: "GET" });
  const cached = await caches.default.match(siteIdCacheRequest);
  if (cached) {
    const raw = (await cached.text()).trim();
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed > 0) {
      inMemorySiteId = parsed;
      return parsed;
    }
  }

  const siteId = await ensureSiteId(db, SITE_KEY);
  inMemorySiteId = siteId;
  await caches.default.put(
    siteIdCacheRequest,
    new Response(String(siteId), {
      headers: {
        "Cache-Control": `public, max-age=${SITE_ID_CACHE_TTL_SECONDS}`,
      },
    }),
  );
  return siteId;
}

async function ensureSiteId(db, siteKey) {
  await db
    .prepare(
      `
      INSERT INTO site_table (site_key)
      VALUES (?)
      ON CONFLICT(site_key) DO NOTHING
      `,
    )
    .bind(siteKey)
    .run();

  const row = await db
    .prepare(
      `
      SELECT id
      FROM site_table
      WHERE site_key = ?
      `,
    )
    .bind(siteKey)
    .first();

  const siteId = Number(row?.id);
  if (!Number.isInteger(siteId) || siteId <= 0) {
    throw new Error("Unable to resolve site_table.id for site_key.");
  }
  return siteId;
}

async function incrementCounters(db, siteId) {
  await db.batch([
    db.prepare(
      `
      INSERT INTO site_counter_total (site_id, total_visits)
      VALUES (?, 1)
      ON CONFLICT(site_id) DO UPDATE SET
        total_visits = total_visits + 1,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      `,
    ).bind(siteId),
    db.prepare(
      `
      INSERT INTO site_counter_daily (site_id, day, visits)
      VALUES (?, date('now', '+9 hours'), 1)
      ON CONFLICT(site_id, day) DO UPDATE SET
        visits = visits + 1,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      `,
    ).bind(siteId),
  ]);
}

async function readCounterSnapshot(db, siteId) {
  const row = await db
    .prepare(
      `
      SELECT
        COALESCE(t.total_visits, 0) AS total_visits,
        COALESCE(d.visits, 0) AS daily_visits,
        COALESCE(d.day, date('now', '+9 hours')) AS day,
        COALESCE(
          d.updated_at,
          t.updated_at,
          strftime('%Y-%m-%dT%H:%M:%fZ','now')
        ) AS updated_at
      FROM (SELECT ? AS site_id) s
      LEFT JOIN site_counter_total t
        ON t.site_id = s.site_id
      LEFT JOIN site_counter_daily d
        ON d.site_id = s.site_id
       AND d.day = date('now', '+9 hours')
      `,
    )
    .bind(siteId)
    .first();

  const nowIso = new Date().toISOString();
  if (!row) {
    return {
      day: kstDayString(),
      dailyVisits: 0,
      totalVisits: 0,
      updatedAt: nowIso,
    };
  }

  return {
    day: String(row.day ?? kstDayString()),
    dailyVisits: toNonNegativeInteger(row.daily_visits),
    totalVisits: toNonNegativeInteger(row.total_visits),
    updatedAt: String(row.updated_at ?? nowIso),
  };
}

function extractClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp && cfIp.trim()) return cfIp.trim();

  const xff = request.headers.get("x-forwarded-for");
  if (xff && xff.trim()) {
    const [first] = xff.split(",");
    if (first && first.trim()) return first.trim();
  }

  return "unknown";
}

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function kstDayString() {
  const now = new Date();
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kst = new Date(now.getTime() + kstOffsetMs);
  return kst.toISOString().slice(0, 10);
}

function toNonNegativeInteger(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.trunc(number);
}

async function safeJson(response) {
  try {
    const parsed = await response.json();
    if (!parsed || typeof parsed !== "object") return null;
    const day = String(parsed.day ?? "");
    const dailyVisits = toNonNegativeInteger(parsed.dailyVisits);
    const totalVisits = toNonNegativeInteger(parsed.totalVisits);
    const updatedAt = String(parsed.updatedAt ?? "");
    if (!day || !updatedAt) return null;
    return { day, dailyVisits, totalVisits, updatedAt };
  } catch {
    return null;
  }
}

function jsonOk(payload, writeCacheState, readCacheState) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-SiteCounter-Write": writeCacheState,
      "X-SiteCounter-Read": readCacheState,
    },
  });
}

function jsonError(payload, status, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}
