import React from "react";
import { SocialLinksConfig } from "@/db/schema";
import { resolveActiveSocialLinks } from "@/lib/social-catalog";
import { RenderIcon } from "./IconCatalog";

interface SocialIconProps {
  platform: string;
  className?: string;
  url?: string;
}

export function SocialIcon({ platform, className = "w-4 h-4", url }: SocialIconProps) {
  return <RenderIcon iconId={platform} url={url} className={className} />;
}

interface SocialLinksBarProps {
  socialLinks?: SocialLinksConfig;
  compact?: boolean;
}

export function SocialLinksBar({ socialLinks, compact = false }: SocialLinksBarProps) {
  const activeLinks = resolveActiveSocialLinks(socialLinks);
  if (activeLinks.length === 0) return null;

  return (
    <div
      className={
        compact
          ? "flex items-center justify-center flex-wrap gap-3 my-4 z-10"
          : "flex items-center justify-center flex-wrap gap-4 my-6"
      }
    >
      {activeLinks.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          title={item.label}
          aria-label={item.label}
          className={
            compact
              ? "w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all transform hover:scale-110 border border-white/10"
              : "w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all transform hover:scale-110 shadow-lg border border-white/10"
          }
        >
          <SocialIcon
            platform={item.iconId}
            url={item.href}
            className={compact ? "w-4 h-4" : "w-5 h-5"}
          />
        </a>
      ))}
    </div>
  );
}
