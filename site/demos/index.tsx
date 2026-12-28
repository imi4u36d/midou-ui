// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ReactNode } from "react";
import {
  ButtonDemo,
  DividerDemo,
  IconDemo,
  KbdDemo,
  SkeletonDemo,
} from "./FoundationsDemos";
import {
  CheckboxDemo,
  InputDemo,
  SegmentedDemo,
  SelectDemo,
  SliderDemo,
  SwitchDemo,
  TextareaDemo,
} from "./FormsDemos";
import {
  AppShellDemo,
  BreadcrumbDemo,
  CardDemo,
  GridDemo,
  ScrollAreaDemo,
  SidebarNavDemo,
  SplitPaneDemo,
  TabsDemo,
  ToolbarDemo,
} from "./LayoutDemos";
import {
  CodeBlockDemo,
  EmptyDemo,
  MarqueeTextDemo,
  MetricDemo,
  PillTagDemo,
  ProgressDemo,
  RowDemo,
  SwitcherListDemo,
  TableDemo,
} from "./DataDisplayDemos";
import {
  CalloutDemo,
  CollapsibleDemo,
  CommandPaletteDemo,
  DrawerDemo,
  LoadingDemo,
  ModalDemo,
  PopoverDemo,
  ToastDemo,
  TooltipDemo,
} from "./OverlaysDemos";
import {
  AreaChartDemo,
  BarChartDemo,
  DonutChartDemo,
  HeatmapChartDemo,
  RadialGaugeDemo,
  SparklineDemo,
} from "./ChartsDemos";
import { HooksDemo, MotionDemo, ThemeDemo } from "./ThemeMotionDemos";

export function renderComponentDemo(id: string): ReactNode {
  switch (id) {
    // Foundations
    case "button":
      return <ButtonDemo />;
    case "icon":
      return <IconDemo />;
    case "kbd":
      return <KbdDemo />;
    case "divider":
      return <DividerDemo />;
    case "skeleton":
      return <SkeletonDemo />;

    // Forms
    case "input":
      return <InputDemo />;
    case "textarea":
      return <TextareaDemo />;
    case "select":
      return <SelectDemo />;
    case "switch":
      return <SwitchDemo />;
    case "checkbox":
      return <CheckboxDemo />;
    case "slider":
      return <SliderDemo />;
    case "segmented":
      return <SegmentedDemo />;

    // Layout & Nav
    case "card":
      return <CardDemo />;
    case "tabs":
      return <TabsDemo />;
    case "sidebar-nav":
      return <SidebarNavDemo />;
    case "toolbar":
      return <ToolbarDemo />;
    case "app-shell":
      return <AppShellDemo />;
    case "split-pane":
      return <SplitPaneDemo />;
    case "grid":
      return <GridDemo />;
    case "scroll-area":
      return <ScrollAreaDemo />;
    case "breadcrumb":
      return <BreadcrumbDemo />;

    // Data Display
    case "pill-tag":
      return <PillTagDemo />;
    case "metric":
      return <MetricDemo />;
    case "progress":
      return <ProgressDemo />;
    case "row":
      return <RowDemo />;
    case "switcher-list":
      return <SwitcherListDemo />;
    case "marquee-text":
      return <MarqueeTextDemo />;
    case "empty":
      return <EmptyDemo />;
    case "table":
      return <TableDemo />;
    case "code-block":
      return <CodeBlockDemo />;

    // Overlays & Feedback
    case "modal":
      return <ModalDemo />;
    case "drawer":
      return <DrawerDemo />;
    case "command-palette":
      return <CommandPaletteDemo />;
    case "popover":
      return <PopoverDemo />;
    case "tooltip":
      return <TooltipDemo />;
    case "collapsible":
      return <CollapsibleDemo />;
    case "callout":
      return <CalloutDemo />;
    case "toast":
      return <ToastDemo />;
    case "loading":
      return <LoadingDemo />;

    // Charts
    case "area-chart":
      return <AreaChartDemo />;
    case "bar-chart":
      return <BarChartDemo />;
    case "donut-chart":
      return <DonutChartDemo />;
    case "radial-gauge":
      return <RadialGaugeDemo />;
    case "sparkline":
      return <SparklineDemo />;
    case "heatmap-chart":
      return <HeatmapChartDemo />;

    // Theme & Motion
    case "theme":
      return <ThemeDemo />;
    case "motion":
      return <MotionDemo />;
    case "hooks":
      return <HooksDemo />;

    default:
      return null;
  }
}
