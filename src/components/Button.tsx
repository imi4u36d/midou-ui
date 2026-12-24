// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState, type ButtonHTMLAttributes } from "react";

import { Icon, type IconName } from "../icon";
import { copyText, cx } from "../utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "soft" | "danger";
export type ButtonSize = "xs" | "sm" | "md" | "icon" | "iconMd" | "iconSm" | "iconXs";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  loading?: boolean;
  pill?: boolean;
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-primary text-on-accent border border-transparent",
  secondary:
    "bg-white/90 text-ink border border-black/[0.11] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-well/70 hover:border-black/[0.16] dark:bg-white/[0.045] dark:border-white/[0.10] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] dark:hover:bg-white/[0.08] dark:hover:border-white/[0.16]",
  ghost:
    "bg-transparent text-ink2 border border-transparent hover:bg-[color-mix(in_oklab,var(--ink)_8%,transparent)] hover:text-ink",
  soft:
    "bg-accent-soft text-accent border border-accent-line/65 hover:bg-[color-mix(in_oklab,var(--accent-fill)_15%,transparent)] hover:border-accent-line",
  danger:
    "bg-[color-mix(in_oklab,var(--bad)_10%,transparent)] text-bad border border-[color-mix(in_oklab,var(--bad)_24%,transparent)] hover:bg-[color-mix(in_oklab,var(--bad)_16%,transparent)]",
};

const buttonSizes: Record<ButtonSize, string> = {
  xs: "h-[26px] px-2.5 text-[11.5px] rounded-[7px] gap-1",
  sm: "h-[30px] px-3 text-[12px] rounded-[8px] gap-1.5",
  md: "h-[34px] px-3.5 text-[13px] rounded-[9px] gap-1.5",
  icon: "h-[34px] w-[34px] rounded-[9px] justify-center",
  // 30px 方形：与 sm 档文字按钮同高，图标按钮不再被 px 撑成扁矩形。
  iconMd: "h-[30px] w-[30px] rounded-[8px] justify-center",
  iconSm: "h-[28px] w-[28px] rounded-[8px] justify-center",
  iconXs: "h-[24px] w-[24px] rounded-[7px] justify-center",
};

function buttonIconSize(size: ButtonSize): number {
  if (size === "xs" || size === "iconXs") return 12;
  if (size === "sm" || size === "iconMd" || size === "iconSm") return 13.5;
  return 15;
}

export function Spinner({ size = 14 }: { size?: number }) {
  return (
    <span
      className="working-orbit inline-block shrink-0 rounded-full border-[1.6px] border-current border-r-transparent"
      style={{ width: size, height: size }}
    />
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  loading,
  pill,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const iconPx = buttonIconSize(size);
  return (
    <button
      className={cx(
        "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,filter,transform,box-shadow] duration-150 ease-[var(--ease-spring)] outline-none active:scale-[0.975]",
        "focus-visible:ring-2 focus-visible:ring-accent/25 disabled:opacity-45 disabled:pointer-events-none",
        buttonVariants[variant],
        buttonSizes[size],
        pill && "!rounded-full",
        className,
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <Spinner size={Math.max(11, iconPx - 1)} />
      ) : icon ? (
        <Icon name={icon} size={iconPx} className="shrink-0" />
      ) : null}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  size = "iconSm",
  variant = "ghost",
  ...rest
}: Omit<ButtonProps, "children" | "icon"> & { icon: IconName; label: string }) {
  return (
    <Button
      size={size}
      variant={variant}
      icon={icon}
      title={label}
      aria-label={label}
      {...rest}
    />
  );
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  size = "iconSm",
  className,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: ButtonSize;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const iconPx = buttonIconSize(size);
  const hasLabel = size === "xs" || size === "sm" || size === "md";
  return (
    <Button
      variant="ghost"
      size={size}
      title={label}
      aria-label={label}
      className={cx(copied && "text-good hover:text-good", className)}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        }
      }}
    >
      {copied ? (
        <span key="check" className="inline-flex animate-pop-in">
          <Icon name="check" size={iconPx} />
        </span>
      ) : (
        <Icon name="copy" size={iconPx} />
      )}
      {hasLabel ? (copied ? copiedLabel : label) : null}
    </Button>
  );
}