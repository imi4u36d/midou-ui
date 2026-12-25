// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { MidouProvider, Toaster } from "../src";
import { SiteShell } from "./layout/SiteShell";
import { AiGuidePage } from "./pages/AiGuidePage";
import { AppStudioPage } from "./pages/AppStudioPage";
import { ComponentsPage } from "./pages/ComponentsPage";
import { HomePage } from "./pages/HomePage";
import { TokensPage } from "./pages/TokensPage";
import { useHashRoute } from "./router";

export function App() {
  const { route, navigate } = useHashRoute();

  return (
    <MidouProvider defaultAccent="ember" defaultMode="dark">
      <SiteShell page={route.page} onNavigate={navigate}>
        {route.page === "home" ? (
          <HomePage onNavigate={navigate} />
        ) : route.page === "studio" ? (
          <AppStudioPage initialView={route.param} onNavigate={navigate} />
        ) : route.page === "components" ? (
          <ComponentsPage selectedId={route.param} onNavigate={navigate} />
        ) : route.page === "ai" ? (
          <AiGuidePage />
        ) : (
          <TokensPage />
        )}
      </SiteShell>
      <Toaster position="bottom-right" />
    </MidouProvider>
  );
}
