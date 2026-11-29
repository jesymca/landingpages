import { NextResponse } from "next/server";
import crypto from "crypto";
import { extractFaviconLinksFromHtml, isPublicHttpUrl, parseWebsiteTarget } from "@/lib/favicon";

export const dynamic = "force-dynamic";

interface CachedFaviconEntry {
  bytes?: Uint8Array;
  contentType?: string;
  notFound?: boolean;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 250;
const MAX_ICON_BYTES = 256 * 1024; // 256 KB
const FOUND_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MISS_TTL_MS = 10 * 60 * 1000; // 10 minutes
const USER_AGENT =
  "Mozilla/5.0 (compatible; LinkBioVEBot/1.0; +https://landingpages-sage.vercel.app)";

const globalForFavicon = globalThis as typeof globalThis & {
  __linkbioFaviconCache?: Map<string, CachedFaviconEntry>;
  __linkbioGoogleDefaultHash?: string | null;
};

function getFaviconCache(): Map<string, CachedFaviconEntry> {
  if (!globalForFavicon.__linkbioFaviconCache) {
    globalForFavicon.__linkbioFaviconCache = new Map();
  }
  return globalForFavicon.__linkbioFaviconCache;
}

function setBoundedCache(key: string, entry: CachedFaviconEntry): void {
  const cache = getFaviconCache();
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, entry);
}

/**
 * Fetches a public URL safely following up to 3 redirects while validating every hop against SSRF.
 */
async function safeFetchPublic(
  initialUrl: string,
  opts: { accept: string; timeoutMs: number }
): Promise<{ response: Response; finalUrl: string } | null> {
  let currentUrl = initialUrl;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);

  try {
    for (let hop = 0; hop < 4; hop++) {
      if (!isPublicHttpUrl(currentUrl)) return null;

      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          Accept: opts.accept,
          "User-Agent": USER_AGENT,
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) return null;
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }

      return { response: res, finalUrl: currentUrl };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeImageContentType(rawContentType: string | null, url: string): string | null {
  const ct = (rawContentType || "").split(";")[0].trim().toLowerCase();
  if (
    ct === "image/png" ||
    ct === "image/jpeg" ||
    ct === "image/jpg" ||
    ct === "image/gif" ||
    ct === "image/webp" ||
    ct === "image/x-icon" ||
    ct === "image/vnd.microsoft.icon" ||
    ct === "image/svg+xml"
  ) {
    return ct === "image/jpg" ? "image/jpeg" : ct;
  }
  if (ct === "application/octet-stream" || ct === "binary/octet-stream" || ct === "") {
    if (/\.svg(\?|$)/i.test(url)) return "image/svg+xml";
    if (/\.png(\?|$)/i.test(url)) return "image/png";
    if (/\.webp(\?|$)/i.test(url)) return "image/webp";
    if (/\.ico(\?|$)/i.test(url)) return "image/x-icon";
  }
  return null;
}

function looksLikeHtmlDocument(bytes: Uint8Array): boolean {
  const head = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(0, 64))
    .trimStart()
    .toLowerCase();
  return head.startsWith("<!doctype") || head.startsWith("<html");
}

async function fetchValidImage(
  url: string,
  timeoutMs = 1800
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const fetched = await safeFetchPublic(url, {
    accept: "image/avif,image/webp,image/png,image/svg+xml,image/x-icon,image/*,*/*;q=0.8",
    timeoutMs,
  });
  if (!fetched || !fetched.response.ok) return null;

  const contentType = normalizeImageContentType(
    fetched.response.headers.get("content-type"),
    fetched.finalUrl
  );
  if (!contentType) return null;

  const lenHeader = Number(fetched.response.headers.get("content-length") || "0");
  if (lenHeader > MAX_ICON_BYTES) return null;

  const buffer = await fetched.response.arrayBuffer();
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_ICON_BYTES) return null;

  const bytes = new Uint8Array(buffer);
  if (looksLikeHtmlDocument(bytes)) return null;

  return { bytes, contentType };
}

async function getGoogleDefaultGlobeHash(): Promise<string | null> {
  if (globalForFavicon.__linkbioGoogleDefaultHash !== undefined) {
    return globalForFavicon.__linkbioGoogleDefaultHash;
  }
  const probe = await fetchValidImage(
    "https://www.google.com/s2/favicons?domain=invalid-nonexistent-favicon-probe.invalid&sz=64",
    1800
  );
  if (!probe) {
    globalForFavicon.__linkbioGoogleDefaultHash = null;
    return null;
  }
  const hash = crypto.createHash("sha256").update(probe.bytes).digest("hex");
  globalForFavicon.__linkbioGoogleDefaultHash = hash;
  return hash;
}

async function resolveFaviconForOrigin(
  origin: string,
  hostname: string
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  // 1. Try extracting <link rel="icon"> directly from the website's HTML head
  const htmlFetch = await safeFetchPublic(origin, {
    accept: "text/html,application/xhtml+xml",
    timeoutMs: 2000,
  });

  if (htmlFetch?.response.ok) {
    const htmlCt = (htmlFetch.response.headers.get("content-type") || "").toLowerCase();
    if (htmlCt.includes("text/html") || htmlCt.includes("application/xhtml")) {
      const text = (await htmlFetch.response.text()).slice(0, 65_536);
      const htmlCandidates = extractFaviconLinksFromHtml(text, htmlFetch.finalUrl);
      for (const candidate of htmlCandidates.slice(0, 3)) {
        const icon = await fetchValidImage(candidate, 1800);
        if (icon) return icon;
      }
    }
  }

  // 2. Try direct <origin>/favicon.ico
  const directIco = await fetchValidImage(`${origin}/favicon.ico`, 1800);
  if (directIco) return directIco;

  // 3. Fallback to DuckDuckGo icon service (returns 404 when not found)
  const ddgIcon = await fetchValidImage(
    `https://icons.duckduckgo.com/ip3/${encodeURIComponent(hostname)}.ico`,
    1800
  );
  if (ddgIcon) return ddgIcon;

  // 4. Fallback to Google S2 while rejecting Google's default generic grey globe
  const [googleIcon, defaultGlobeHash] = await Promise.all([
    fetchValidImage(
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`,
      1800
    ),
    getGoogleDefaultGlobeHash(),
  ]);

  if (googleIcon) {
    const iconHash = crypto.createHash("sha256").update(googleIcon.bytes).digest("hex");
    if (!defaultGlobeHash || iconHash !== defaultGlobeHash) {
      return googleIcon;
    }
  }

  return null;
}

function buildImageResponse(bytes: Uint8Array, contentType: string): NextResponse {
  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'",
    },
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url") || "";
  const parsed = parseWebsiteTarget(rawUrl);

  if (!parsed || parsed.isLocalOrPrivate) {
    return NextResponse.json({ error: "URL inválida" }, { status: 400 });
  }

  const cacheKey = `favicon:v1:${parsed.origin}`;
  const cache = getFaviconCache();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    if (cached.notFound || !cached.bytes || !cached.contentType) {
      return NextResponse.json(
        { error: "Favicon no encontrado" },
        { status: 404, headers: { "Cache-Control": "public, max-age=600" } }
      );
    }
    return buildImageResponse(cached.bytes, cached.contentType);
  }

  const resolved = await resolveFaviconForOrigin(parsed.origin, parsed.hostname);
  if (!resolved) {
    setBoundedCache(cacheKey, {
      notFound: true,
      expiresAt: Date.now() + MISS_TTL_MS,
    });
    return NextResponse.json(
      { error: "Favicon no encontrado" },
      { status: 404, headers: { "Cache-Control": "public, max-age=600" } }
    );
  }

  setBoundedCache(cacheKey, {
    bytes: resolved.bytes,
    contentType: resolved.contentType,
    expiresAt: Date.now() + FOUND_TTL_MS,
  });

  return buildImageResponse(resolved.bytes, resolved.contentType);
}
