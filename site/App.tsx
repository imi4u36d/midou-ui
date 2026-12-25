// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { AnimatePresence, motion } from "motion/react";

import { MidouProvider, Toaster, easings, useReducedMotionPreference } from "../src";
import { SiteShell } from "./layout/SiteShell";
import { AiGuidePage } from "./pages/AiGuidePage";
import { AppStudioPage } from "./pages/AppStudioPage";
import { ComponentsPage } from "./pages/ComponentsPage";
import { HomePage } from "./pages/HomePage";
import { TokensPage } from "./pages/TokensPage";
import { useHashRoute, type RoutePage } from "./router";

function AnimatedRouteContent({
  page,
  param,
  onNavigate,
}: {
  page: RoutePage;
  param?: string;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const reduced = useReducedMotionPreference();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={page}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0.08 : 0.16, ease: easings.smooth }}
      >
        {page === "home" ? (
          <HomePage onNavigate={onNavigate} />
        ) : page === "studio" ? (
          <AppStudioPage initialView={param} onNavigate={onNavigate} />
        ) : page === "components" ? (
          <ComponentsPage selectedId={param} onNavigate={onNavigate} />
        ) : page === "ai" ? (
          <AiGuidePage />
        ) : (
          <TokensPage />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  const { route, navigate } = useHashRoute();

  return (
    <MidouProvider defaultAccent="ember" defaultMode="dark">
      <SiteShell page={route.page} onNavigate={navigate}>
        <AnimatedRouteContent
          page={route.page}
          param={route.param}
          onNavigate={navigate}
        />
      </SiteShell>
      <Toaster position="bottom-right" />
    </MidouProvider>
  );
}
