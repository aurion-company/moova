"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SYSTEM_PANEL_PREFIXES = [
  "/admin",
  "/mestre",
  "/parceiro",
  "/portaria",
  "/promoter",
  "/totem",
  "/kds",
];

export function FontScopeController() {
  const pathname = usePathname() || "";

  useEffect(() => {
    const isSystemOrPanel = SYSTEM_PANEL_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    const root = document.documentElement;
    if (isSystemOrPanel) {
      root.classList.add("moova-system-font");
    } else {
      root.classList.remove("moova-system-font");
    }
  }, [pathname]);

  return null;
}
