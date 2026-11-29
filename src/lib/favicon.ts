export interface ParsedWebsiteTarget {
  href: string;
  origin: string;
  hostname: string;
  isLocalOrPrivate: boolean;
}

const UNSAFE_SCHEME_REGEX = /^(javascript|data|vbscript|file):/i;
const VALID_PUBLIC_HOSTNAME_REGEX =
  /^[a-z0-9-]+(\.[a-z0-9-]+)*\.([a-z]{2,}|xn--[a-z0-9]{2,})$/i;

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localhost")
  ) {
    return true;
  }

  // IPv4 private / loopback / link-local / CGNAT ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, aStr, bStr] = ipv4Match;
    const a = Number(aStr);
    const b = Number(bStr);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return true;
    }
    return false;
  }

  // IPv6 literal check
  if (host.startsWith("[") || host.includes(":")) {
    const cleanV6 = host.replace(/^\[|\]$/g, "");
    if (
      cleanV6 === "::1" ||
      cleanV6 === "::" ||
      cleanV6.startsWith("fe80:") ||
      cleanV6.startsWith("fc") ||
      cleanV6.startsWith("fd")
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Parses a user-entered website URL or domain into origin/hostname metadata.
 * Returns null if empty, unsafe, or incomplete (e.g. still typing without a TLD).
 */
export function parseWebsiteTarget(rawUrl?: string | null): ParsedWebsiteTarget | null {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed || UNSAFE_SCHEME_REGEX.test(trimmed)) return null;
  if (/\s/.test(trimmed)) return null;

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith("//")
    ? `https:${trimmed}`
    : `https://${trimmed.replace(/^\/+/, "")}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
    if (!hostname) return null;

    const isLocalOrPrivate = isPrivateOrLocalHostname(hostname);
    if (!isLocalOrPrivate && !VALID_PUBLIC_HOSTNAME_REGEX.test(hostname)) {
      // Allow explicit public IPv4 if valid, reject partial hostnames like "platzi.c"
      if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
        return null;
      }
    }

    return {
      href: parsed.toString(),
      origin: parsed.origin,
      hostname,
      isLocalOrPrivate,
    };
  } catch {
    return null;
  }
}

export function isPublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
    if (!hostname || !hostname.includes(".")) return false;
    return !isPrivateOrLocalHostname(hostname);
  } catch {
    return false;
  }
}

function readAttr(tag: string, attrName: string): string {
  const regex = new RegExp(
    `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i"
  );
  const match = tag.match(regex);
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
}

/**
 * Extracts prioritized favicon URLs declared in an HTML document's <head>.
 */
export function extractFaviconLinksFromHtml(html: string, baseUrl: string): string[] {
  const headEnd = html.search(/<\/head>/i);
  const headChunk = headEnd !== -1 ? html.slice(0, headEnd) : html.slice(0, 65_536);

  const linkTags = headChunk.match(/<link\b[^>]*>/gi) || [];
  const candidates: Array<{ url: string; priority: number }> = [];
  const seen = new Set<string>();

  for (const tag of linkTags) {
    const rel = readAttr(tag, "rel").toLowerCase();
    const href = readAttr(tag, "href");
    if (!rel || !href) continue;
    if (UNSAFE_SCHEME_REGEX.test(href)) continue;

    const relTokens = rel.split(/\s+/);
    const isStandardIcon = relTokens.includes("icon");
    const isAppleIcon =
      relTokens.includes("apple-touch-icon") ||
      relTokens.includes("apple-touch-icon-precomposed");

    if (!isStandardIcon && !isAppleIcon) continue;
    if (relTokens.includes("mask-icon")) continue;

    try {
      const resolved = new URL(href, baseUrl).toString();
      if (!isPublicHttpUrl(resolved) || seen.has(resolved)) continue;
      seen.add(resolved);

      let priority = isStandardIcon ? 1 : 2;
      if (isStandardIcon && /\.(png|svg|webp)(\?|$)/i.test(resolved)) {
        priority = 0;
      }
      candidates.push({ url: resolved, priority });
    } catch {
      // Ignore malformed hrefs
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);
  return candidates.map((c) => c.url);
}
