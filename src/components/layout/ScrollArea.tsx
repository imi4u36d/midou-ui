// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from "react";

import { useReducedMotionPreference } from "../../core/motion";
import { cx } from "../../core/utils";

export type ScrollAreaOrientation = "vertical" | "horizontal" | "both";
export type ScrollAreaVisibility = "auto" | "always" | "hover" | "never";
export type ScrollAreaSize = "sm" | "md";

export interface ScrollAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children: ReactNode;
  /** 允许滚动的方向，默认 "vertical"。 */
  orientation?: ScrollAreaOrientation;
  /** 自定义滚动条显隐策略，默认 "auto"（悬停、滚动或拖拽时出现）。 */
  scrollbarVisibility?: ScrollAreaVisibility;
  /** 滚动条粗细档位，默认 "md"。 */
  size?: ScrollAreaSize;
  /** 是否在仍有隐藏内容的方向显示边缘渐隐遮罩。 */
  fade?: boolean | ScrollAreaOrientation;
  /** 边缘渐隐遮罩尺寸（px），默认 24。 */
  fadeSize?: number;
  /** visibility="auto" 时滚动停止后的延迟隐藏毫秒数，默认 900。 */
  hideDelay?: number;
  /** 容器最大高度。 */
  maxHeight?: number | string;
  /** 容器最大宽度。 */
  maxWidth?: number | string;
  /** 附加到内部滚动视口的类名。 */
  viewportClassName?: string;
  /** 获取内部原生滚动视口元素引用。 */
  viewportRef?: Ref<HTMLDivElement>;
  /** 滚动位置变化回调。 */
  onScrollPositionChange?: (position: {
    scrollTop: number;
    scrollLeft: number;
    maxScrollTop: number;
    maxScrollLeft: number;
  }) => void;
}

interface ScrollMetrics {
  canScrollY: boolean;
  canScrollX: boolean;
  canScrollTop: boolean;
  canScrollBottom: boolean;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  thumbHeight: number;
  thumbTop: number;
  thumbWidth: number;
  thumbLeft: number;
}

const INITIAL_METRICS: ScrollMetrics = {
  canScrollY: false,
  canScrollX: false,
  canScrollTop: false,
  canScrollBottom: false,
  canScrollLeft: false,
  canScrollRight: false,
  thumbHeight: 0,
  thumbTop: 0,
  thumbWidth: 0,
  thumbLeft: 0,
};

const TRACK_INSET = 4;
const MIN_THUMB_SIZE = 28;

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(value);
  } else {
    (ref as { current: T | null }).current = value;
  }
}

function buildAxisMask(
  direction: "to bottom" | "to right",
  fadeStart: boolean,
  fadeEnd: boolean,
  fadeSize: number,
): string {
  const startStop = fadeStart ? `transparent 0px, black ${fadeSize}px` : "black 0px";
  const endStop = fadeEnd
    ? `black calc(100% - ${fadeSize}px), transparent 100%`
    : "black 100%";
  return `linear-gradient(${direction}, ${startStop}, ${endStop})`;
}

/**
 * 悬浮自定义滚动容器：完整保留原生滚轮/触控板惯性/键盘滚动物理，
 * 在上层叠加随 7 套主题与日/夜模式联动的拖拽式细长胶囊滚动条，零布局抖动。
 */
export function ScrollArea({
  children,
  orientation = "vertical",
  scrollbarVisibility = "auto",
  size = "md",
  fade = false,
  fadeSize = 24,
  hideDelay = 900,
  maxHeight,
  maxWidth,
  className,
  style,
  viewportClassName,
  viewportRef,
  onScrollPositionChange,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ScrollAreaProps) {
  const reduced = useReducedMotionPreference();
  const localViewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    axis: "x" | "y";
    startPointer: number;
    startScroll: number;
    maxScroll: number;
    maxTravel: number;
  } | null>(null);

  const [metrics, setMetrics] = useState<ScrollMetrics>(INITIAL_METRICS);
  const [hovered, setHovered] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [draggingAxis, setDraggingAxis] = useState<"x" | "y" | null>(null);
  const [hoveredThumbAxis, setHoveredThumbAxis] = useState<"x" | "y" | null>(null);

  const allowY = orientation === "vertical" || orientation === "both";
  const allowX = orientation === "horizontal" || orientation === "both";

  const setMergedViewportRef = useCallback(
    (node: HTMLDivElement | null) => {
      localViewportRef.current = node;
      assignRef(viewportRef, node);
    },
    [viewportRef],
  );

  const updateMetrics = useCallback(
    (emit = false) => {
      const el = localViewportRef.current;
      if (!el) return;

      const {
        scrollTop,
        scrollLeft,
        scrollHeight,
        scrollWidth,
        clientHeight,
        clientWidth,
      } = el;

      const maxScrollTop = Math.max(0, scrollHeight - clientHeight);
      const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
      const canScrollY = allowY && maxScrollTop > 1;
      const canScrollX = allowX && maxScrollLeft > 1;

      const trackY = Math.max(0, clientHeight - TRACK_INSET * 2 - (canScrollX ? 10 : 0));
      const trackX = Math.max(0, clientWidth - TRACK_INSET * 2 - (canScrollY ? 10 : 0));

      const rawThumbH =
        canScrollY && scrollHeight > 0 ? (clientHeight / scrollHeight) * trackY : 0;
      const thumbHeight = canScrollY
        ? Math.min(trackY, Math.max(MIN_THUMB_SIZE, rawThumbH))
        : 0;
      const maxTravelY = Math.max(0, trackY - thumbHeight);
      const thumbTop =
        canScrollY && maxScrollTop > 0 ? (scrollTop / maxScrollTop) * maxTravelY : 0;

      const rawThumbW =
        canScrollX && scrollWidth > 0 ? (clientWidth / scrollWidth) * trackX : 0;
      const thumbWidth = canScrollX
        ? Math.min(trackX, Math.max(MIN_THUMB_SIZE, rawThumbW))
        : 0;
      const maxTravelX = Math.max(0, trackX - thumbWidth);
      const thumbLeft =
        canScrollX && maxScrollLeft > 0 ? (scrollLeft / maxScrollLeft) * maxTravelX : 0;

      setMetrics((prev) => {
        const next: ScrollMetrics = {
          canScrollY,
          canScrollX,
          canScrollTop: canScrollY && scrollTop > 1,
          canScrollBottom: canScrollY && scrollTop < maxScrollTop - 1,
          canScrollLeft: canScrollX && scrollLeft > 1,
          canScrollRight: canScrollX && scrollLeft < maxScrollLeft - 1,
          thumbHeight,
          thumbTop,
          thumbWidth,
          thumbLeft,
        };
        if (
          prev.canScrollY === next.canScrollY &&
          prev.canScrollX === next.canScrollX &&
          prev.canScrollTop === next.canScrollTop &&
          prev.canScrollBottom === next.canScrollBottom &&
          prev.canScrollLeft === next.canScrollLeft &&
          prev.canScrollRight === next.canScrollRight &&
          Math.abs(prev.thumbHeight - next.thumbHeight) < 0.5 &&
          Math.abs(prev.thumbTop - next.thumbTop) < 0.5 &&
          Math.abs(prev.thumbWidth - next.thumbWidth) < 0.5 &&
          Math.abs(prev.thumbLeft - next.thumbLeft) < 0.5
        ) {
          return prev;
        }
        return next;
      });

      if (emit && onScrollPositionChange) {
        onScrollPositionChange({
          scrollTop,
          scrollLeft,
          maxScrollTop,
          maxScrollLeft,
        });
      }
    },
    [allowX, allowY, onScrollPositionChange],
  );

  useEffect(() => {
    const vp = localViewportRef.current;
    const content = contentRef.current;
    if (!vp) return;

    updateMetrics(false);
    const observer = new ResizeObserver(() => updateMetrics(false));
    observer.observe(vp);
    if (content) observer.observe(content);

    return () => {
      observer.disconnect();
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [updateMetrics]);

  const handleScroll = useCallback(() => {
    updateMetrics(true);
    if (scrollbarVisibility !== "auto") return;
    setScrolling(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setScrolling(false);
      hideTimerRef.current = null;
    }, hideDelay);
  }, [hideDelay, scrollbarVisibility, updateMetrics]);

  const shouldShow = useCallback(
    (canScroll: boolean) => {
      if (!canScroll || scrollbarVisibility === "never") return false;
      if (scrollbarVisibility === "always") return true;
      if (scrollbarVisibility === "hover") return hovered || draggingAxis !== null;
      return hovered || scrolling || draggingAxis !== null;
    },
    [draggingAxis, hovered, scrollbarVisibility, scrolling],
  );

  const handleThumbPointerDown = (
    axis: "x" | "y",
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const el = localViewportRef.current;
    if (!el) return;
    event.preventDefault();
    event.stopPropagation();

    const maxScroll =
      axis === "y"
        ? Math.max(0, el.scrollHeight - el.clientHeight)
        : Math.max(0, el.scrollWidth - el.clientWidth);
    const trackLen =
      axis === "y"
        ? Math.max(0, el.clientHeight - TRACK_INSET * 2 - (metrics.canScrollX ? 10 : 0))
        : Math.max(0, el.clientWidth - TRACK_INSET * 2 - (metrics.canScrollY ? 10 : 0));
    const thumbLen = axis === "y" ? metrics.thumbHeight : metrics.thumbWidth;
    const maxTravel = Math.max(1, trackLen - thumbLen);

    dragStateRef.current = {
      axis,
      startPointer: axis === "y" ? event.clientY : event.clientX,
      startScroll: axis === "y" ? el.scrollTop : el.scrollLeft,
      maxScroll,
      maxTravel,
    };
    setDraggingAxis(axis);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleThumbPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const el = localViewportRef.current;
    if (!drag || !el) return;

    const currentPointer = drag.axis === "y" ? event.clientY : event.clientX;
    const delta = currentPointer - drag.startPointer;
    const nextScroll = Math.max(
      0,
      Math.min(drag.maxScroll, drag.startScroll + (delta / drag.maxTravel) * drag.maxScroll),
    );
    if (drag.axis === "y") {
      el.scrollTop = nextScroll;
    } else {
      el.scrollLeft = nextScroll;
    }
  };

  const handleThumbPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      setDraggingAxis(null);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // ignore if pointer capture already released
      }
    }
  };

  const handleTrackClick = (
    axis: "x" | "y",
    event: ReactMouseEvent<HTMLDivElement>,
  ) => {
    if (event.target !== event.currentTarget) return;
    const el = localViewportRef.current;
    if (!el) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const trackLen = axis === "y" ? rect.height : rect.width;
    const thumbLen = axis === "y" ? metrics.thumbHeight : metrics.thumbWidth;
    const maxTravel = Math.max(1, trackLen - thumbLen);
    const clickPos = axis === "y" ? event.clientY - rect.top : event.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, (clickPos - thumbLen / 2) / maxTravel));

    const target =
      axis === "y"
        ? ratio * Math.max(0, el.scrollHeight - el.clientHeight)
        : ratio * Math.max(0, el.scrollWidth - el.clientWidth);

    el.scrollTo({
      top: axis === "y" ? target : el.scrollTop,
      left: axis === "x" ? target : el.scrollLeft,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const fadeAxis: ScrollAreaOrientation | null =
    fade === true ? orientation : fade === false ? null : fade;
  const fadeY = fadeAxis === "vertical" || fadeAxis === "both";
  const fadeX = fadeAxis === "horizontal" || fadeAxis === "both";

  const hasMaskY = fadeY && (metrics.canScrollTop || metrics.canScrollBottom);
  const hasMaskX = fadeX && (metrics.canScrollLeft || metrics.canScrollRight);

  const maskStyle: CSSProperties = {};
  if (hasMaskY && hasMaskX) {
    const maskY = buildAxisMask("to bottom", metrics.canScrollTop, metrics.canScrollBottom, fadeSize);
    const maskX = buildAxisMask("to right", metrics.canScrollLeft, metrics.canScrollRight, fadeSize);
    maskStyle.maskImage = `${maskY}, ${maskX}`;
    maskStyle.WebkitMaskImage = `${maskY}, ${maskX}`;
    maskStyle.maskComposite = "intersect";
    maskStyle.WebkitMaskComposite = "source-in";
  } else if (hasMaskY) {
    const maskY = buildAxisMask("to bottom", metrics.canScrollTop, metrics.canScrollBottom, fadeSize);
    maskStyle.maskImage = maskY;
    maskStyle.WebkitMaskImage = maskY;
  } else if (hasMaskX) {
    const maskX = buildAxisMask("to right", metrics.canScrollLeft, metrics.canScrollRight, fadeSize);
    maskStyle.maskImage = maskX;
    maskStyle.WebkitMaskImage = maskX;
  }

  const showY = shouldShow(metrics.canScrollY);
  const showX = shouldShow(metrics.canScrollX);
  const thumbThick = size === "sm" ? 4 : 6;
  const trackThick = size === "sm" ? 8 : 10;
  const transitionCls = reduced ? "" : "transition-[opacity,background-color,transform] duration-200";

  return (
    <div
      className={cx("relative min-h-0 min-w-0", className)}
      style={{ maxHeight, maxWidth, ...style }}
      onMouseEnter={(e) => {
        setHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setHovered(false);
        onMouseLeave?.(e);
      }}
      {...rest}
    >
      <div
        ref={setMergedViewportRef}
        onScroll={handleScroll}
        style={{
          maxHeight,
          maxWidth,
          ...maskStyle,
        }}
        className={cx(
          "scrollarea-viewport h-full w-full",
          allowY ? "overflow-y-auto" : "overflow-y-hidden",
          allowX ? "overflow-x-auto" : "overflow-x-hidden",
          viewportClassName,
        )}
      >
        <div
          ref={contentRef}
          className={cx(allowX ? "min-w-max" : "min-w-0")}
        >
          {children}
        </div>
      </div>

      {/* 垂直悬浮滚动条 */}
      {allowY && metrics.canScrollY ? (
        <div
          aria-hidden="true"
          onClick={(e) => handleTrackClick("y", e)}
          style={{
            top: TRACK_INSET,
            bottom: TRACK_INSET + (metrics.canScrollX ? trackThick : 0),
            right: 2,
            width: trackThick,
          }}
          className={cx(
            "absolute z-10 flex justify-center rounded-full select-none",
            showY ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
            transitionCls,
          )}
        >
          <div
            onPointerDown={(e) => handleThumbPointerDown("y", e)}
            onPointerMove={handleThumbPointerMove}
            onPointerUp={handleThumbPointerEnd}
            onPointerCancel={handleThumbPointerEnd}
            onMouseEnter={() => setHoveredThumbAxis("y")}
            onMouseLeave={() => setHoveredThumbAxis((cur) => (cur === "y" ? null : cur))}
            style={{
              height: metrics.thumbHeight,
              width: draggingAxis === "y" || hoveredThumbAxis === "y" ? thumbThick + 1 : thumbThick,
              transform: `translateY(${metrics.thumbTop}px)`,
              background:
                draggingAxis === "y"
                  ? "var(--accent-fill)"
                  : hoveredThumbAxis === "y"
                    ? "color-mix(in oklab, var(--ink2) 66%, transparent)"
                    : "color-mix(in oklab, var(--ink3) 42%, transparent)",
            }}
            className={cx(
              "cursor-grab rounded-full active:cursor-grabbing",
              draggingAxis === "y"
                ? ""
                : reduced
                  ? ""
                  : "transition-[background-color,width] duration-150",
            )}
          />
        </div>
      ) : null}

      {/* 水平悬浮滚动条 */}
      {allowX && metrics.canScrollX ? (
        <div
          aria-hidden="true"
          onClick={(e) => handleTrackClick("x", e)}
          style={{
            left: TRACK_INSET,
            right: TRACK_INSET + (metrics.canScrollY ? trackThick : 0),
            bottom: 2,
            height: trackThick,
          }}
          className={cx(
            "absolute z-10 flex items-center rounded-full select-none",
            showX ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
            transitionCls,
          )}
        >
          <div
            onPointerDown={(e) => handleThumbPointerDown("x", e)}
            onPointerMove={handleThumbPointerMove}
            onPointerUp={handleThumbPointerEnd}
            onPointerCancel={handleThumbPointerEnd}
            onMouseEnter={() => setHoveredThumbAxis("x")}
            onMouseLeave={() => setHoveredThumbAxis((cur) => (cur === "x" ? null : cur))}
            style={{
              width: metrics.thumbWidth,
              height: draggingAxis === "x" || hoveredThumbAxis === "x" ? thumbThick + 1 : thumbThick,
              transform: `translateX(${metrics.thumbLeft}px)`,
              background:
                draggingAxis === "x"
                  ? "var(--accent-fill)"
                  : hoveredThumbAxis === "x"
                    ? "color-mix(in oklab, var(--ink2) 66%, transparent)"
                    : "color-mix(in oklab, var(--ink3) 42%, transparent)",
            }}
            className={cx(
              "cursor-grab rounded-full active:cursor-grabbing",
              draggingAxis === "x"
                ? ""
                : reduced
                  ? ""
                  : "transition-[background-color,height] duration-150",
            )}
          />
        </div>
      ) : null}
    </div>
  );
}
