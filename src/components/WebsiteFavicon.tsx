"use client";

import React, { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { parseWebsiteTarget } from "@/lib/favicon";

interface WebsiteFaviconProps {
  url?: string | null;
  className?: string;
  alt?: string;
}

/**
 * Displays the website's favicon as first option when a valid URL/domain is provided.
 * Falls back gracefully to the generic <Globe /> icon if empty, invalid, or unreachable.
 */
export function WebsiteFavicon({
  url,
  className = "w-4 h-4",
  alt,
}: WebsiteFaviconProps) {
  const [debouncedUrl, setDebouncedUrl] = useState<string>(url || "");
  const isFirstRenderRef = useRef(true);

  useEffect(() => {
    const nextVal = url || "";
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      setDebouncedUrl(nextVal);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedUrl(nextVal);
    }, 350);

    return () => clearTimeout(timer);
  }, [url]);

  const parsed = parseWebsiteTarget(debouncedUrl);
  const targetOrigin = parsed?.origin || "";
  const isLocalOrPrivate = Boolean(parsed?.isLocalOrPrivate);

  // step 0 = primary (/api/favicon for public domains, or direct /favicon.ico for local)
  // step 1 = direct <origin>/favicon.ico fallback (for public hosts only reachable from browser)
  // step 2 = fallback to generic <Globe />
  const [fallbackStep, setFallbackStep] = useState<number>(0);

  useEffect(() => {
    setFallbackStep(0);
  }, [targetOrigin]);

  if (!parsed || fallbackStep >= 2 || (isLocalOrPrivate && fallbackStep >= 1)) {
    return <Globe className={className} />;
  }

  const primarySrc = isLocalOrPrivate
    ? `${parsed.origin}/favicon.ico`
    : `/api/favicon?url=${encodeURIComponent(parsed.origin)}`;

  const activeSrc =
    fallbackStep === 0 ? primarySrc : `${parsed.origin}/favicon.ico`;

  return (
    <span
      className={`${className} inline-flex items-center justify-center rounded-md bg-white/90 p-[1.5px] overflow-hidden shrink-0 shadow-xs`}
    >
      <img
        src={activeSrc}
        alt={alt || parsed.hostname}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-contain rounded-[3px]"
        onError={() => {
          setFallbackStep((prev) => (isLocalOrPrivate ? 2 : prev + 1));
        }}
      />
    </span>
  );
}
