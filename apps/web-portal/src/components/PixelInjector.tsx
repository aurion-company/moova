"use client";

import { useEffect } from "react";

export interface PixelInjectorProps {
  metaPixelId?: string;
  googleAnalyticsId?: string;
  tiktokPixelId?: string;
  pageName?: string;
}

type FbqFn = (
  command: string,
  eventName: string,
  params?: Record<string, unknown>
) => void;

type GtagFn = (
  command: string,
  targetOrEvent: string | Date,
  params?: Record<string, unknown>
) => void;

interface TtqApi {
  page?: () => void;
  track?: (eventName: string, params?: Record<string, unknown>) => void;
  load?: (pixelId: string) => void;
}

interface TrackingWindow extends Window {
  fbq?: FbqFn;
  gtag?: GtagFn;
  dataLayer?: unknown[];
  ttq?: TtqApi;
  __moovaPixelsInitialized?: Record<string, boolean>;
}

function getTrackingWindow(): TrackingWindow | null {
  if (typeof window === "undefined") return null;
  return window as unknown as TrackingWindow;
}

/**
 * Helper seguro para disparar eventos de conversão (ViewContent, InitiateCheckout, Purchase, etc.)
 * para Meta Pixel, Google Analytics 4 e TikTok Pixel quando configurados na página.
 */
export function trackMoovaConversion(
  eventName: string,
  params: Record<string, unknown> = {}
): void {
  const win = getTrackingWindow();
  if (!win) return;

  try {
    if (typeof win.fbq === "function") {
      win.fbq("track", eventName, params);
    }
  } catch {
    // Isola falhas de adblockers ou scripts externos
  }

  try {
    if (typeof win.gtag === "function") {
      win.gtag("event", eventName, params);
    }
  } catch {
    // Isola falhas de scripts externos
  }

  try {
    if (win.ttq && typeof win.ttq.track === "function") {
      win.ttq.track(eventName, params);
    }
  } catch {
    // Isola falhas de scripts externos
  }
}

export function PixelInjector({
  metaPixelId,
  googleAnalyticsId,
  tiktokPixelId,
  pageName,
}: PixelInjectorProps) {
  useEffect(() => {
    const win = getTrackingWindow();
    if (!win) return;

    if (!win.__moovaPixelsInitialized) {
      win.__moovaPixelsInitialized = {};
    }

    const cleanMetaId = metaPixelId?.trim();
    const cleanGaId = googleAnalyticsId?.trim();
    const cleanTiktokId = tiktokPixelId?.trim();

    // 1. Meta Pixel (Facebook / Instagram Ads)
    if (cleanMetaId) {
      const key = `meta:${cleanMetaId}`;
      if (!win.__moovaPixelsInitialized[key]) {
        win.__moovaPixelsInitialized[key] = true;
        if (typeof win.fbq !== "function") {
          const queue: unknown[][] = [];
          const stub: FbqFn = (...args) => {
            queue.push(args);
          };
          win.fbq = stub;
        }
        try {
          win.fbq("init", cleanMetaId);
        } catch {
          // noop
        }
      }
      try {
        win.fbq?.("track", "PageView", pageName ? { page_name: pageName } : undefined);
      } catch {
        // noop
      }
    }

    // 2. Google Analytics 4 (GA4)
    if (cleanGaId) {
      const key = `ga4:${cleanGaId}`;
      if (!win.__moovaPixelsInitialized[key]) {
        win.__moovaPixelsInitialized[key] = true;
        win.dataLayer = win.dataLayer || [];
        if (typeof win.gtag !== "function") {
          win.gtag = (...args: unknown[]) => {
            win.dataLayer?.push(args);
          };
        }
        try {
          win.gtag("js", new Date());
          win.gtag("config", cleanGaId, {
            send_page_view: false,
          });
        } catch {
          // noop
        }
      }
      try {
        win.gtag?.("event", "page_view", {
          page_title: pageName ?? document.title,
          page_location: window.location.href,
        });
      } catch {
        // noop
      }
    }

    // 3. TikTok Pixel
    if (cleanTiktokId) {
      const key = `tiktok:${cleanTiktokId}`;
      if (!win.__moovaPixelsInitialized[key]) {
        win.__moovaPixelsInitialized[key] = true;
        if (!win.ttq) {
          const ttqEvents: unknown[][] = [];
          win.ttq = {
            load: (id: string) => {
              ttqEvents.push(["load", id]);
            },
            page: () => {
              ttqEvents.push(["page"]);
            },
            track: (evt: string, data?: Record<string, unknown>) => {
              ttqEvents.push(["track", evt, data]);
            },
          };
        }
        try {
          win.ttq.load?.(cleanTiktokId);
        } catch {
          // noop
        }
      }
      try {
        win.ttq?.page?.();
      } catch {
        // noop
      }
    }
  }, [metaPixelId, googleAnalyticsId, tiktokPixelId, pageName]);

  return null;
}
