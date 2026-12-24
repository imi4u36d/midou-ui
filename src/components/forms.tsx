// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import { Icon, type IconName } from "../icon";
import { useClickOutside, useOverlayEscape } from "../hooks";
import { cx } from "../utils";
import { MenuItem, Popover } from "./overlays";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...rest }, ref) {
  return (
    <input
      ref={ref}
      className={cx(
        "h-[34px] w-full rounded-[9px] border border-line-strong/70 bg-well px-3 text-[13px] text-ink shadow-[inset_0_1px_1px_rgba(0,0,0,0.025)] transition-[border-color,box-shadow,background-color] duration-150 dark:bg-black/25 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]",
        "placeholder:text-ink3 focus:border-accent-fill focus:bg-canvas focus:outline-none focus:ring-2 focus:ring-accent/20 dark:focus:bg-well/60",
        className,
      )}
      {...rest}
    />
  );
});

export const SearchInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> & {
    value: string;
    onChange: (value: string) => void;
    size?: "sm" | "md";
    containerClassName?: string;
    clearLabel?: string;
  }
>(function SearchInput(
  {
    value,
    onChange,
    size = "md",
    containerClassName,
    className,
    placeholder,
    clearLabel = "Clear search",
    ...rest
  },
  ref,
) {
  return (
    <div className={cx("relative", containerClassName)}>
      <Icon
        name="search"
        size={size === "sm" ? 13 : 14}
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink3"
      />
      <Input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? "Search…"}
        className={cx(
          // Input 基类写死 h-[34px]/rounded-[9px]，没有 tailwind-merge 时基类在
          // 样式表里靠后胜出：sm 档必须用 important 前缀才真正生效。
          size === "sm" ? "!h-[30px] !rounded-[8px] pl-8 text-[12px]" : "h-[34px] pl-8.5",
          value ? "pr-7" : "pr-3",
          className,
        )}
        {...rest}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-ink3 transition-colors hover:bg-well hover:text-ink"
        >
          <Icon name="close" size={11} />
        </button>
      ) : null}
    </div>
  );
});

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cx(
        "w-full resize-none rounded-[10px] border border-line-strong/70 bg-well px-3 py-2.5 text-[13px] leading-5 text-ink shadow-[inset_0_1px_1px_rgba(0,0,0,0.025)] transition-[border-color,box-shadow,background-color] duration-150 dark:bg-black/25 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]",
        "placeholder:text-ink3 focus:border-accent-fill focus:bg-canvas focus:outline-none focus:ring-2 focus:ring-accent/20 dark:focus:bg-well/60",
        className,
      )}
      {...rest}
    />
  );
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  icon,
  placeholder,
  size = "md",
  className,
  menuWidth,
}: {
  value: T;
  options: Array<{ value: T; label: ReactNode; disabled?: boolean }>;
  onChange: (value: T) => void;
  icon?: IconName;
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
  menuWidth?: number | string;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useClickOutside<HTMLDivElement>(close);
  useOverlayEscape(open, close);

  const selected = options.find((item) => item.value === value);

  return (
    <div className={cx("relative inline-block", className)} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={cx(
          "inline-flex w-full items-center justify-between gap-2 border border-line-strong/75 bg-well text-left text-ink shadow-[inset_0_1px_1px_rgba(0,0,0,0.025)] transition-[border-color,box-shadow,background-color] duration-150 outline-none hover:border-line-strong hover:bg-well/50 focus-visible:ring-2 focus-visible:ring-accent/20 dark:bg-black/25 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] tactile",
          size === "sm"
            ? "h-[30px] rounded-[8px] px-2.5 text-[12px]"
            : "h-[34px] rounded-[9px] px-3 text-[13px]",
          open && "border-accent-line ring-2 ring-accent/15",
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {icon ? <Icon name={icon} size={size === "sm" ? 12.5 : 13.5} className="shrink-0 text-ink3" /> : null}
          <span className={cx("truncate", selected ? "text-ink" : "text-ink3")}>
            {selected ? selected.label : placeholder ?? "Select…"}
          </span>
        </span>
        <Icon
          name="chevronDown"
          size={11}
          className={cx(
            "shrink-0 text-ink3 transition-transform duration-200 ease-[var(--ease-spring)]",
            open && "rotate-180",
          )}
        />
      </button>
      <Popover
        open={open}
        className="absolute left-0 top-[calc(100%+5px)] z-40 min-w-full !origin-top-left"
      >
        <div
          role="listbox"
          className="max-h-[240px] overflow-y-auto"
          style={menuWidth ? { width: menuWidth } : undefined}
        >
          {options.map((option) => (
            <MenuItem
              key={option.value}
              label={option.label}
              active={option.value === value}
              disabled={option.disabled}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            />
          ))}
        </div>
      </Popover>
    </div>
  );
}

export function Slider({
  value,
  min,
  max,
  step = 0.01,
  onChange,
  label,
  className,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
}) {
  const span = max - min || 1;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  return (
    <div className={cx("group relative flex h-6 w-full items-center", className)}>
      <div className="relative h-[5px] w-full overflow-hidden rounded-full bg-well shadow-[var(--shadow-inset)]">
        <div
          className="h-full rounded-full bg-accent-fill transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-strong/70 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22)] transition-transform duration-150 ease-[var(--ease-spring-snappy)] group-hover:scale-110 group-active:scale-115"
        style={{ left: `clamp(7.5px, ${pct}%, calc(100% - 7.5px))` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "group relative h-[22px] w-[38px] shrink-0 rounded-full border transition-[background-color,border-color,box-shadow] duration-200 ease-[var(--ease-spring)] outline-none",
        "focus-visible:ring-2 focus-visible:ring-accent/30 disabled:opacity-40",
        checked
          ? "border-transparent bg-accent-fill shadow-[0_0_0_2px_var(--accent-soft)]"
          : "border-line-strong bg-[color-mix(in_oklab,var(--ink3)_32%,transparent)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.10)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]",
      )}
    >
      <span
        className={cx(
          "absolute left-[2px] top-[2px] h-[16px] w-[16px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.22)] transition-transform duration-[240ms] ease-[var(--ease-spring-snappy)] group-active:scale-x-110",
          checked ? "translate-x-[16px] origin-right" : "translate-x-0 origin-left",
        )}
      />
    </button>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-[12.5px] text-ink2">
      <span
        className={cx(
          "flex h-[17px] w-[17px] items-center justify-center rounded-[5px] border transition-[background-color,border-color,transform] duration-150 tactile",
          checked
            ? "border-transparent bg-accent-fill text-on-accent-fill shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
            : "border-line-strong bg-surface text-transparent shadow-[var(--shadow-inset)]",
        )}
      >
        {checked ? (
          <span key="check" className="inline-flex animate-pop-in">
            <Icon name="check" size={11} strokeWidth={2.5} />
          </span>
        ) : null}
      </span>
      <input
        id={id}
        type="checkbox"
        className="hidden"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
  size = "md",
  variant = "surface",
}: {
  value: T;
  options: Array<{ value: T; label: ReactNode; icon?: IconName; disabled?: boolean }>;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
  variant?: "surface" | "accent";
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
  }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const update = () => {
      const activeEl = itemRefs.current[value];
      if (!activeEl) return;
      setIndicator((prev) => ({
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
        ready: prev.ready || prev.width > 0,
      }));
    };
    update();
    // Enable spring transition after the first non-zero paint so it doesn't slide from 0px on mount.
    const raf = requestAnimationFrame(() => {
      const activeEl = itemRefs.current[value];
      if (activeEl) {
        setIndicator({
          left: activeEl.offsetLeft,
          top: activeEl.offsetTop,
          width: activeEl.offsetWidth,
          height: activeEl.offsetHeight,
          ready: true,
        });
      }
    });
    const node = containerRef.current;
    if (!node) return () => cancelAnimationFrame(raf);
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [value, options.length, size]);

  return (
    <div
      ref={containerRef}
      className={cx(
        "tactile-trough relative inline-flex items-center gap-0.5 rounded-[11px] p-[3px]",
        className,
      )}
    >
      {indicator.width > 0 ? (
        <span
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute left-0 top-0 rounded-[8px]",
            indicator.ready &&
              "transition-[transform,width,height,opacity] duration-[250ms] ease-[var(--ease-spring)]",
            variant === "accent"
              ? "btn-primary"
              : "tactile-keycap",
          )}
          style={{
            width: indicator.width,
            height: indicator.height,
            transform: `translate(${indicator.left}px, ${indicator.top}px)`,
          }}
        />
      ) : null}
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              itemRefs.current[option.value] = el;
            }}
            type="button"
            onClick={() => onChange(option.value)}
            disabled={option.disabled}
            className={cx(
              "relative z-10 inline-flex items-center gap-1.5 rounded-[7px] font-medium whitespace-nowrap transition-colors duration-150 tactile",
              size === "sm" ? "h-[24px] px-2.5 text-[11.5px]" : "h-[28px] px-3 text-[12.5px]",
              active
                ? variant === "accent"
                  ? "text-on-accent"
                  : "text-ink"
                : "text-ink2 hover:text-ink",
              option.disabled && "cursor-default opacity-40 hover:text-ink2",
            )}
          >
            {option.icon ? <Icon name={option.icon} size={12.5} /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-ink2">{label}</span>
        {hint ? <span className="text-[11px] text-ink3">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}