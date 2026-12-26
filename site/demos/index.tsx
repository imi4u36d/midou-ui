// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ReactNode } from "react";
import {
  ButtonDemo,
  CardDemo,
  IconDemo,
  InputDemo,
  KbdSkeletonDemo,
  MotionCoreDemo,
  OverlaysDemo,
  ProviderThemeDemo,
  ScrollAreaDemo,
  SelectionDemo,
  StatusBadgesDemo,
  TabsDemo,
  TogglesDemo,
} from "./CoreDemos";
import {
  AiIndicatorsDemo,
  ChartsDemo,
  ChatSidebarDemo,
  ComposerDemo,
  MenubarDemo,
  MotionPrimitivesDemo,
} from "./AdvancedDemos";

export function renderComponentDemo(id: string): ReactNode {
  switch (id) {
    case "provider-theme":
      return <ProviderThemeDemo />;
    case "icon":
      return <IconDemo />;
    case "motion-core":
      return <MotionCoreDemo />;
    case "button":
      return <ButtonDemo />;
    case "kbd-skeleton":
      return <KbdSkeletonDemo />;
    case "input-textarea":
      return <InputDemo />;
    case "selection-controls":
      return <SelectionDemo />;
    case "toggles-slider":
      return <TogglesDemo />;
    case "card-system":
      return <CardDemo />;
    case "app-shell":
      return <CardDemo />;
    case "tabs":
      return <TabsDemo />;
    case "scroll-area":
      return <ScrollAreaDemo />;
    case "modal-drawer":
    case "popover-tooltip-collapsible":
    case "toast":
      return <OverlaysDemo />;
    case "status-badges":
      return <StatusBadgesDemo />;
    case "motion-primitives":
      return <MotionPrimitivesDemo />;
    case "composer":
      return <ComposerDemo />;
    case "chat-sidebar":
      return <ChatSidebarDemo />;
    case "ai-indicators":
      return <AiIndicatorsDemo />;
    case "charts":
      return <ChartsDemo />;
    case "menubar-tray":
      return <MenubarDemo />;
    default:
      return null;
  }
}
