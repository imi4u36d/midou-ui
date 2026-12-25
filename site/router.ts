// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useCallback, useEffect, useState } from "react";

export type RoutePage = "home" | "studio" | "components" | "ai" | "tokens";

export interface RouteState {
  page: RoutePage;
  param?: string;
}

function parseHash(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, "").trim();
  if (!clean) return { page: "home" };
  const [segment, ...rest] = clean.split("/");
  const param = rest.join("/") || undefined;
  if (segment === "studio" || segment === "app") return { page: "studio", param };
  if (segment === "components" || segment === "docs") return { page: "components", param };
  if (segment === "ai" || segment === "llms") return { page: "ai", param };
  if (segment === "tokens" || segment === "motion" || segment === "icons") {
    return { page: "tokens", param: segment === "tokens" ? param : segment };
  }
  return { page: "home" };
}

export function buildHash(page: RoutePage, param?: string): string {
  if (page === "home") return "#/";
  return param ? `#/${page}/${param}` : `#/${page}`;
}

export function useHashRoute() {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window === "undefined" ? { page: "home" } : parseHash(window.location.hash),
  );

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = useCallback((page: RoutePage, param?: string) => {
    const next = buildHash(page, param);
    if (window.location.hash !== next) {
      window.location.hash = next;
    } else {
      setRoute({ page, param });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return { route, navigate };
}
