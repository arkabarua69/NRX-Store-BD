import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const FreeFireAPI = require("@pure0cd/freefire-api");

const FREE_FIRE_UID_MIN_LENGTH = 6;
const FREE_FIRE_UID_MAX_LENGTH = 12;
const FALLBACK_PROVIDER_ERROR = "Invalid UID or verification service unavailable.";

function pickEnv(...keys) {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) {
      return value;
    }
  }

  return "";
}

function sanitizeUid(value) {
  return String(value || "").replace(/[^\d]/g, "").trim();
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toStringValue(value) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

function getTimeoutMs() {
  const timeoutMs = Number(pickEnv("FREE_FIRE_VERIFICATION_TIMEOUT_MS"));
  return Number.isFinite(timeoutMs) && timeoutMs > 1000 ? timeoutMs : 8000;
}

function getRateLimitConfig() {
  const maxRequests = Number(pickEnv("FREE_FIRE_VERIFICATION_RATE_LIMIT_PER_MINUTE"));
  const windowMs = Number(pickEnv("FREE_FIRE_VERIFICATION_RATE_LIMIT_WINDOW_MS"));

  return {
    maxRequests: Number.isFinite(maxRequests) && maxRequests > 0 ? maxRequests : 15,
    windowMs: Number.isFinite(windowMs) && windowMs > 0 ? windowMs : 60_000,
  };
}

function getPackageCredentials() {
  const uid = pickEnv("FREE_FIRE_PACKAGE_UID", "FREE_FIRE_VERIFICATION_PACKAGE_UID");
  const password = pickEnv("FREE_FIRE_PACKAGE_PASSWORD", "FREE_FIRE_VERIFICATION_PACKAGE_PASSWORD");

  return {
    uid,
    password,
  };
}

function buildHeaders(provider) {
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  if (provider.apiKey) {
    headers.Authorization = `Bearer ${provider.apiKey}`;
    headers["x-api-key"] = provider.apiKey;
  }

  if (provider.headersJson) {
    try {
      const parsed = JSON.parse(provider.headersJson);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        for (const [key, value] of Object.entries(parsed)) {
          if (typeof value === "string") {
            headers[key] = value;
          }
        }
      }
    } catch {
      // Ignore malformed JSON header overrides.
    }
  }

  return headers;
}

function buildProviderConfig(kind) {
  const upper = kind.toUpperCase();

  return {
    name: kind.toLowerCase(),
    url: pickEnv(`FREE_FIRE_VERIFICATION_${upper}_URL`, `FREE_FIRE_${upper}_VERIFY_URL`),
    method: pickEnv(`FREE_FIRE_VERIFICATION_${upper}_METHOD`, `FREE_FIRE_${upper}_METHOD`) || "POST",
    apiKey: pickEnv(`FREE_FIRE_VERIFICATION_${upper}_API_KEY`, `FREE_FIRE_${upper}_API_KEY`),
    headersJson: pickEnv(`FREE_FIRE_VERIFICATION_${upper}_HEADERS_JSON`, `FREE_FIRE_${upper}_HEADERS_JSON`),
  };
}

function withTimeout(task, timeoutMs) {
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error("Verification request timed out."));
    }, timeoutMs);
  });

  return Promise.race([
    Promise.resolve(task).finally(() => clearTimeout(timeoutId)),
    timeoutPromise.finally(() => clearTimeout(timeoutId)),
  ]);
}

function extractPackageProfile(profile, uid) {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    return null;
  }

  const basicInfo = profile.basicinfo || profile.basicInfo || {};
  const clanInfo = profile.claninfo || profile.clanInfo || {};
  const profileInfo = profile.profileinfo || profile.profileInfo || {};

  const name = toStringValue(
    basicInfo.nickname ||
      profile.nickname ||
      profile.name ||
      profile.display_name ||
      profileInfo.nickname ||
      profileInfo.name,
  );

  const normalizedUid = sanitizeUid(basicInfo.accountid || basicInfo.uid || profile.accountid || profile.uid || uid);
  const region = toStringValue(basicInfo.region || profile.region || profile.server || profileInfo.region) || "Unknown";
  const level = toNumber(basicInfo.level ?? profile.level ?? profileInfo.level);
  const rank = toStringValue(profile.rankinfo?.name || profile.rank || profile.tier || profileInfo.rank) || null;
  const avatar = toStringValue(
    basicInfo.avatar ||
      basicInfo.avatarUrl ||
      basicInfo.headpic ||
      basicInfo.headPic ||
      profile.avatar ||
      profile.avatarUrl ||
      profile.picture,
  ) || null;
  const guild = toStringValue(clanInfo.clanname || clanInfo.name || profile.guild || profile.guild_name) || null;

  if (!name) {
    return null;
  }

  return {
    success: true,
    player: {
      name,
      uid: normalizedUid || uid,
      region,
      level,
      rank,
      avatar,
      guild,
    },
    provider: "primary",
  };
}

function isProbablyInvalid(data, statusCode) {
  if (statusCode === 404 || statusCode === 400) {
    return true;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }

  const tokens = [data.error, data.message, data.detail, data.reason, data.error_message, data.msg]
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());

  return tokens.some((message) => /not\s*found|invalid|unknown|missing|does not exist|unavailable/.test(message));
}

async function requestProvider(provider, uid) {
  if (!provider.url) {
    return null;
  }

  const timeoutMs = getTimeoutMs();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const method = provider.method.toUpperCase() === "GET" ? "GET" : "POST";

  try {
    const requestUrl = new URL(provider.url);
    const init = {
      method,
      headers: buildHeaders(provider),
      signal: controller.signal,
    };

    if (method === "GET") {
      requestUrl.searchParams.set("uid", uid);
    } else {
      init.body = JSON.stringify({ uid });
    }

    const response = await fetch(requestUrl, init);
    const rawText = await response.text();
    let data = rawText;

    try {
      data = JSON.parse(rawText);
    } catch {
      // Keep text fallback.
    }

    const candidate = data && typeof data === "object" && !Array.isArray(data) ? data.player || data.data?.player || data.data || data.result || data.profile || data.account || data.user || data : null;
    if (!candidate || typeof candidate !== "object") {
      return null;
    }

    const normalizedUid = sanitizeUid(candidate.uid || candidate.id || candidate.player_id || candidate.user_id || candidate.playerUid || uid);
    const name = toStringValue(candidate.name || candidate.player_name || candidate.nickname || candidate.username || candidate.display_name);
    const region = toStringValue(candidate.region || candidate.server || candidate.server_name || candidate.zone || candidate.country || candidate.realm) || "Unknown";
    const level = toNumber(candidate.level ?? candidate.player_level ?? candidate.lv ?? candidate.rank_level);
    const rank = toStringValue(candidate.rank || candidate.tier || candidate.current_tier || candidate.league) || null;
    const avatar = toStringValue(candidate.avatar || candidate.avatar_url || candidate.profile_picture || candidate.picture || candidate.photo) || null;
    const guild = toStringValue(candidate.guild || candidate.guild_name || candidate.clan || candidate.clan_name) || null;

    if (name) {
      return {
        success: true,
        player: {
          name,
          uid: normalizedUid || uid,
          region,
          level,
          rank,
          avatar,
          guild,
        },
        provider: provider.name,
      };
    }

    if (isProbablyInvalid(data, response.status)) {
      return null;
    }

    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function buildSuccessResponse(baseResult, providerName, startedAt) {
  const nowIso = new Date().toISOString();
  const durationMs = Math.max(0, Date.now() - startedAt);

  return {
    ...baseResult,
    provider: providerName,
    meta: {
      realtime: true,
      fetchedAt: nowIso,
      durationMs,
    },
  };
}

async function requestPackageProfile(uid) {
  const timeoutMs = getTimeoutMs();
  const credentials = getPackageCredentials();

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const api = new FreeFireAPI();

      if (credentials.uid || credentials.password) {
        await withTimeout(api.login(credentials.uid || null, credentials.password || null), timeoutMs);
      }

      const profile = await withTimeout(api.getPlayerProfile(uid), timeoutMs);
      const normalized = extractPackageProfile(profile, uid);
      if (normalized) {
        return normalized;
      }
    } catch {
      // Retry once with a fresh client before falling back.
    }
  }

  return null;
}

export async function verifyFreeFireUid(uidInput) {
  const startedAt = Date.now();
  const uid = sanitizeUid(uidInput);

  if (!uid) {
    return { success: false, error: "Please enter a Free Fire UID." };
  }

  if (!/^\d+$/.test(uid) || uid.length < FREE_FIRE_UID_MIN_LENGTH || uid.length > FREE_FIRE_UID_MAX_LENGTH) {
    return { success: false, error: `UID must be between ${FREE_FIRE_UID_MIN_LENGTH} and ${FREE_FIRE_UID_MAX_LENGTH} digits.` };
  }

  const packageResult = await requestPackageProfile(uid);
  if (packageResult) {
    return buildSuccessResponse(packageResult, packageResult.provider || "primary", startedAt);
  }

  const primary = buildProviderConfig("PRIMARY");
  const fallback = buildProviderConfig("FALLBACK");

  const primaryResult = await requestProvider(primary, uid);
  if (primaryResult) {
    return buildSuccessResponse(primaryResult, primaryResult.provider || "primary", startedAt);
  }

  const fallbackResult = await requestProvider(fallback, uid);
  if (fallbackResult) {
    return buildSuccessResponse(fallbackResult, fallbackResult.provider || "fallback", startedAt);
  }

  return {
    success: false,
    error: FALLBACK_PROVIDER_ERROR,
  };
}

export function createRateLimiter() {
  const { maxRequests, windowMs } = getRateLimitConfig();
  const buckets = new Map();

  return function isAllowed(identifier) {
    const now = Date.now();
    const nextBucket = (buckets.get(identifier) || []).filter((timestamp) => now - timestamp < windowMs);

    if (nextBucket.length >= maxRequests) {
      buckets.set(identifier, nextBucket);
      return false;
    }

    nextBucket.push(now);
    buckets.set(identifier, nextBucket);
    return true;
  };
}
