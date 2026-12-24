// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

import { IconButton } from "./Button";
import { Icon, type IconName } from "../icon";
import { useOverlayEscape, usePresence } from "../hooks";
import { cx, focusableElements } from "../utils";

export function Collapsible({
  open,
  children,
  className,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "grid transition-[grid-template-rows,opacity] duration-[240ms] ease-[var(--ease-spring)]",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
      aria-hidden={!open || undefined}
      inert={!open}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

export const Popover = forwardRef<
  HTMLDivElement,
  {
    open: boolean;
    direction?: "down" | "up";
    className?: string;
    children: ReactNode;
  }
>(function Popover({ open, direction = "down", className, children }, ref) {
  const { mounted, state } = usePresence(open, 140);
  if (!mounted) return null;
  const enterAnim = direction === "up" ? "animate-popover-up-in" : "animate-popover-in";
  return (
    <div
      ref={ref}
      data-native-overlay=""
      className={cx(
        "glass-panel overflow-hidden rounded-[12px] p-1",
        state === "closing" ? "animate-popover-out pointer-events-none" : enterAnim,
        className,
      )}
    >
      {children}
    </div>
  );
});

export function MenuItem({
  icon,
  label,
  onClick,
  active,
  danger,
  disabled,
  shortcut,
  className,
}: {
  icon?: IconName;
  label: ReactNode;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "flex h-[30px] w-full items-center gap-2 rounded-[7px] px-2.5 text-left text-[12px] transition-colors duration-100",
        disabled
          ? "cursor-not-allowed text-ink3/45"
          : danger
            ? "text-bad hover:bg-[color-mix(in_oklab,var(--bad)_10%,transparent)]"
            : active
              ? "bg-accent-soft font-medium text-ink"
              : "text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] hover:text-ink",
        className,
      )}
    >
      {icon ? (
        <Icon
          name={icon}
          size={13}
          className={cx(
            "shrink-0",
            danger ? "text-bad" : active ? "text-accent" : "text-ink3",
          )}
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {active ? <Icon name="check" size={12} className="shrink-0 text-accent" /> : null}
      {shortcut ? (
        <kbd className="shrink-0 rounded-[4px] border border-line bg-well px-1 py-px font-mono text-[10px] text-ink3">
          {shortcut}
        </kbd>
      ) : null}
    </button>
  );
}

export function MenuDivider() {
  return <div className="mx-1.5 my-1 h-px bg-line" />;
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-2.5 py-1 text-[10.5px] font-medium tracking-[0.02em] text-ink3">
      {children}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 560,
  footer,
  closeLabel = "Close",
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  width?: number;
  footer?: ReactNode;
  closeLabel?: string;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isTop = useOverlayEscape(open, onClose);
  const { mounted, state } = usePresence(open, 190);

  // Remember the element that opened the dialog so focus can go back to it.
  // Content that receives autoFocus on mount is not a restore target.
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    previousFocusRef.current =
      active instanceof HTMLElement && !dialogRef.current?.contains(active)
        ? active
        : null;
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !mounted) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = previousFocusRef.current;
    // Content mounted with autoFocus keeps its own target; everything else
    // lands on the dialog itself and Tabs into the content from there.
    if (!dialog.contains(document.activeElement)) {
      dialog.focus({ preventScroll: true });
    }
    return () => {
      const active = document.activeElement;
      if (
        previous?.isConnected &&
        (!active || active === document.body || dialog.contains(active))
      ) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open, mounted]);

  // Keep keyboard focus inside the topmost dialog: anything behind the modal
  // (or focus dropped to the page after a stacked overlay closes) is unreachable.
  useEffect(() => {
    if (!open || !mounted) return;
    const onFocusIn = (event: FocusEvent) => {
      if (!isTop()) return;
      const dialog = dialogRef.current;
      const target = event.target;
      if (!dialog || !(target instanceof Node) || dialog.contains(target)) return;
      dialog.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [open, mounted, isTop]);

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || event.nativeEvent.isComposing) return;
    const dialog = dialogRef.current;
    const target = event.target;
    if (!dialog || !(target instanceof HTMLElement)) return;
    // A nested dialog owns the keystroke; this one must not steal its focus.
    if (target.closest('[role="dialog"]') !== dialog) return;
    const items = focusableElements(dialog);
    if (items.length === 0) {
      event.preventDefault();
      dialog.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === dialog || active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!mounted) return null;
  const closing = state === "closing";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div
        className={cx(
          "glass-scrim absolute inset-0",
          closing ? "animate-backdrop-out" : "animate-backdrop-in",
        )}
        onClick={closing ? undefined : onClose}
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        onKeyDown={trapTab}
        className={cx(
          "relative flex max-h-[82vh] w-full flex-col overflow-hidden rounded-[18px] border border-line bg-surface shadow-[var(--shadow-float)] outline-none",
          closing ? "animate-modal-out pointer-events-none" : "animate-modal-in",
        )}
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
      >
        {title ? (
          <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line px-5">
            <div className="text-[14px] font-semibold tracking-[-0.01em] text-ink">{title}</div>
            <IconButton icon="close" label={closeLabel} onClick={onClose} />
          </div>
        ) : null}
        <div className="min-h-0 flex-1 overflow-auto p-5">{children}</div>
        {footer ? (
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-well/45 px-5 py-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Empty({
  icon = "spark",
  title,
  detail,
  action,
  className,
}: {
  icon?: IconName;
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex flex-col items-center justify-center px-6 py-16 text-center", className)}>
      <div className="mb-3 flex h-10 w-10 items-center justify-center text-ink3">
        <Icon name={icon} size={24} />
      </div>
      <div className="text-[14px] font-semibold text-ink">{title}</div>
      {detail ? <div className="mt-1.5 max-w-[380px] text-[12.5px] leading-5 text-ink3">{detail}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}