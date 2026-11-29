import type { SocialLinksConfig } from "@/db/schema";

export interface SocialNetworkDefinition {
  key: string;
  iconId: string;
  label: string;
  placeholder: string;
  color: string;
}

export interface ResolvedSocialLink {
  key: string;
  iconId: string;
  label: string;
  href: string;
  color: string;
  rawValue: string;
}

/**
 * Single source of truth for personal social network fields shown in the profile editor,
 * live smartphone preview, and public /[slug] landing pages.
 */
export const SOCIAL_NETWORKS_CATALOG: SocialNetworkDefinition[] = [
  {
    key: "tiktok",
    iconId: "tiktok",
    label: "TikTok",
    placeholder: "https://tiktok.com/@usuario o @usuario",
    color: "#EE1D52",
  },
  {
    key: "instagram",
    iconId: "instagram",
    label: "Instagram",
    placeholder: "https://instagram.com/usuario o @usuario",
    color: "#E1306C",
  },
  {
    key: "whatsapp",
    iconId: "whatsapp",
    label: "WhatsApp",
    placeholder: "https://wa.me/584121234567 o +584121234567",
    color: "#25D366",
  },
  {
    key: "facebook",
    iconId: "facebook",
    label: "Facebook",
    placeholder: "https://facebook.com/tuperfil o usuario",
    color: "#1877F2",
  },
  {
    key: "telegram",
    iconId: "telegram",
    label: "Telegram",
    placeholder: "https://t.me/usuario o @usuario",
    color: "#26A5E4",
  },
  {
    key: "github",
    iconId: "github",
    label: "GitHub",
    placeholder: "https://github.com/usuario o usuario",
    color: "#ffffff",
  },
  {
    key: "gitlab",
    iconId: "gitlab",
    label: "GitLab",
    placeholder: "https://gitlab.com/usuario o usuario",
    color: "#FC6D26",
  },
  {
    key: "youtube",
    iconId: "youtube",
    label: "YouTube",
    placeholder: "https://youtube.com/@canal o @canal",
    color: "#FF0000",
  },
  {
    key: "x",
    iconId: "twitter",
    label: "X / Twitter",
    placeholder: "https://x.com/usuario o @usuario",
    color: "#1DA1F2",
  },
  {
    key: "linkedin",
    iconId: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/usuario o usuario",
    color: "#0A66C2",
  },
  {
    key: "threads",
    iconId: "threads",
    label: "Threads",
    placeholder: "https://threads.net/@usuario o @usuario",
    color: "#ffffff",
  },
  {
    key: "discord",
    iconId: "discord",
    label: "Discord",
    placeholder: "https://discord.gg/servidor o código",
    color: "#5865F2",
  },
  {
    key: "twitch",
    iconId: "twitch",
    label: "Twitch",
    placeholder: "https://twitch.tv/canal o canal",
    color: "#9146FF",
  },
  {
    key: "kick",
    iconId: "kick",
    label: "Kick",
    placeholder: "https://kick.com/canal o canal",
    color: "#53FC18",
  },
  {
    key: "bluesky",
    iconId: "bluesky",
    label: "Bluesky",
    placeholder: "https://bsky.app/profile/usuario o usuario.bsky.social",
    color: "#0085FF",
  },
  {
    key: "spotify",
    iconId: "spotify",
    label: "Spotify",
    placeholder: "https://open.spotify.com/artist/...",
    color: "#1DB954",
  },
  {
    key: "pinterest",
    iconId: "pinterest",
    label: "Pinterest",
    placeholder: "https://pinterest.com/usuario o usuario",
    color: "#BD081C",
  },
  {
    key: "reddit",
    iconId: "reddit",
    label: "Reddit",
    placeholder: "https://reddit.com/u/usuario o u/usuario",
    color: "#FF4500",
  },
  {
    key: "snapchat",
    iconId: "snapchat",
    label: "Snapchat",
    placeholder: "https://snapchat.com/add/usuario o usuario",
    color: "#FFFC00",
  },
  {
    key: "medium",
    iconId: "medium",
    label: "Medium",
    placeholder: "https://medium.com/@usuario o @usuario",
    color: "#ffffff",
  },
  {
    key: "patreon",
    iconId: "patreon",
    label: "Patreon",
    placeholder: "https://patreon.com/creador o creador",
    color: "#FF424D",
  },
  {
    key: "onlyfans",
    iconId: "onlyfans",
    label: "OnlyFans",
    placeholder: "https://onlyfans.com/usuario o usuario",
    color: "#00AFF0",
  },
  {
    key: "email",
    iconId: "email",
    label: "Correo Electrónico",
    placeholder: "contacto@ejemplo.com",
    color: "#EA4335",
  },
  {
    key: "website",
    iconId: "favicon",
    label: "Sitio Web Personal",
    placeholder: "https://tusitio.com",
    color: "#6366f1",
  },
];

const SLASH_URL_DOMAIN_REGEX =
  /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+\.(com|net|org|io|tv|me|gg|app|dev|co|ve|es|ly|to|cc|fm|social|link|xyz|info|biz|be|am)\//i;

const SHORT_DOMAIN_WITH_PATH_REGEX =
  /^(t\.me|wa\.me|x\.com|fb\.com|youtu\.be|instagr\.am|bsky\.app|discord\.gg|kick\.com|twitch\.tv|github\.com|gitlab\.com|tiktok\.com|instagram\.com|facebook\.com|linkedin\.com|youtube\.com|threads\.net|reddit\.com|pinterest\.com|open\.spotify\.com|spotify\.com|snapchat\.com|medium\.com|patreon\.com|onlyfans\.com)\//i;

function isUnsafeScheme(value: string): boolean {
  return /^(javascript|data|vbscript):/i.test(value);
}

function stripLeadingAt(value: string): string {
  return value.replace(/^@+/, "");
}

/**
 * Normalizes a user-provided social network value (full URL, domain without protocol,
 * @handle, plain username, phone number, or email) into a safe navigable href.
 * Returns "" when empty or unsafe so empty fields never render an icon.
 */
export function resolveSocialHref(key: string, rawValue?: string | null): string {
  const trimmed = (rawValue || "").trim();
  if (!trimmed || isUnsafeScheme(trimmed)) return "";

  if (key === "email") {
    if (/^mailto:/i.test(trimmed) || /^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `mailto:${trimmed}`;
  }

  if (key === "whatsapp") {
    if (/^https?:\/\//i.test(trimmed) || /^whatsapp:\/\//i.test(trimmed)) {
      return trimmed;
    }
    if (/^(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    if (/^[+\d\s().-]+$/.test(trimmed)) {
      const digits = trimmed.replace(/\D/g, "");
      return digits.length > 0 ? `https://wa.me/${digits}` : "";
    }
    if (SLASH_URL_DOMAIN_REGEX.test(trimmed) || /^www\./i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return `https://wa.me/${encodeURIComponent(stripLeadingAt(trimmed))}`;
  }

  if (/^https?:\/\//i.test(trimmed) || /^tel:/i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }

  if (key === "website") {
    return `https://${trimmed.replace(/^\/+/, "")}`;
  }

  if (
    /^www\./i.test(trimmed) ||
    SHORT_DOMAIN_WITH_PATH_REGEX.test(trimmed) ||
    SLASH_URL_DOMAIN_REGEX.test(trimmed)
  ) {
    return `https://${trimmed}`;
  }

  const cleanHandle = stripLeadingAt(trimmed).replace(/^\/+/, "");
  if (!cleanHandle) return "";

  switch (key) {
    case "tiktok":
      return `https://www.tiktok.com/@${cleanHandle}`;
    case "instagram":
      return `https://instagram.com/${cleanHandle}`;
    case "facebook":
      return `https://facebook.com/${cleanHandle}`;
    case "telegram":
      return `https://t.me/${cleanHandle}`;
    case "github":
      return `https://github.com/${cleanHandle}`;
    case "gitlab":
      return `https://gitlab.com/${cleanHandle}`;
    case "youtube":
      if (/^(channel|c|user)\//i.test(cleanHandle) || cleanHandle.startsWith("watch")) {
        return `https://youtube.com/${cleanHandle}`;
      }
      return `https://youtube.com/@${cleanHandle}`;
    case "x":
    case "twitter":
      return `https://x.com/${cleanHandle}`;
    case "linkedin":
      if (/^(in|company)\//i.test(cleanHandle)) {
        return `https://linkedin.com/${cleanHandle}`;
      }
      return `https://linkedin.com/in/${cleanHandle}`;
    case "threads":
      return `https://www.threads.net/@${cleanHandle}`;
    case "discord":
      return `https://discord.gg/${cleanHandle}`;
    case "twitch":
      return `https://twitch.tv/${cleanHandle}`;
    case "kick":
      return `https://kick.com/${cleanHandle}`;
    case "bluesky":
      return `https://bsky.app/profile/${cleanHandle}`;
    case "spotify":
      return `https://open.spotify.com/${cleanHandle}`;
    case "pinterest":
      return `https://pinterest.com/${cleanHandle}`;
    case "reddit":
      if (/^(u|r)\//i.test(cleanHandle)) {
        return `https://reddit.com/${cleanHandle}`;
      }
      return `https://reddit.com/u/${cleanHandle}`;
    case "snapchat":
      return `https://snapchat.com/add/${cleanHandle}`;
    case "medium":
      return `https://medium.com/@${cleanHandle}`;
    case "patreon":
      return `https://patreon.com/${cleanHandle}`;
    case "onlyfans":
      return `https://onlyfans.com/${cleanHandle}`;
    default:
      return `https://${cleanHandle}`;
  }
}

export function getSocialFieldValue(
  socialLinks: SocialLinksConfig | undefined,
  key: string
): string {
  if (!socialLinks) return "";
  if (key === "x") {
    return socialLinks.x ?? socialLinks.twitter ?? "";
  }
  return socialLinks[key] ?? "";
}

export function resolveActiveSocialLinks(
  socialLinks?: SocialLinksConfig
): ResolvedSocialLink[] {
  if (!socialLinks) return [];

  const resolved: ResolvedSocialLink[] = [];
  for (const net of SOCIAL_NETWORKS_CATALOG) {
    const rawValue = getSocialFieldValue(socialLinks, net.key);
    const href = resolveSocialHref(net.key, rawValue);
    if (!href) continue;

    resolved.push({
      key: net.key,
      iconId: net.iconId,
      label: net.label,
      href,
      color: net.color,
      rawValue: rawValue.trim(),
    });
  }

  return resolved;
}

export function sanitizeSocialLinksForSave(
  socialLinks?: SocialLinksConfig
): SocialLinksConfig {
  const cleaned: SocialLinksConfig = {};
  if (!socialLinks) return cleaned;

  for (const [key, rawValue] of Object.entries(socialLinks)) {
    if (typeof rawValue !== "string") continue;
    const trimmed = rawValue.trim();
    if (!trimmed || isUnsafeScheme(trimmed)) continue;
    const normalizedKey = key === "twitter" ? "x" : key;
    if (normalizedKey === "x" && cleaned.x) continue;
    cleaned[normalizedKey] = trimmed;
  }

  return cleaned;
}
