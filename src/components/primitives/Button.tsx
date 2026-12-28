// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "motion/react";

import { Icon, type IconName, type IconWeight } from "../../core/icon";
import { omitMotionConflicts, springs } from "../../core/motion";
import { copyText, cx } from "../../core/utils";

export type ButtonVariant = "primary" | "secondary" | "soft" | "outline" | "ghost" | "danger";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon" | "iconLg" | "iconMd" | "iconSm" | "iconXs";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  iconWeight?: IconWeight;
  loading?: boolean;
  loadingText?: ReactNode;
  pill?: boolean;
  fullWidth?: boolean;
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-primary text-on-accent border border-transparent",
  secondary:
    "bg-surface text-ink border border-line-strong/80 shadow-[var(--shadow-control)] hover:bg-well/75 hover:border-line-strong dark:bg-white/[0.05] dark:border-white/[0.11] dark:hover:bg-white/[0.09] dark:hover:border-white/[0.18]",
  soft:
    "bg-accent-soft text-accent border border-accent-line/70 hover:bg-accent-soft-hover hover:border-accent-line",
  outline:
    "bg-transparent text-ink border border-line-strong hover:bg-well/65 dark:border-white/[0.16] dark:hover:bg-white/[0.06]",
  ghost:
    "bg-transparent text-ink2 border border-transparent hover:bg-[color-mix(in_oklab,var(--ink)_7%,transparent)] hover:text-ink",
  danger:
    "bg-[color-mix(in_oklab,var(--bad)_10%,transparent)] text-bad border border-[color-mix(in_oklab,var(--bad)_24%,transparent)] hover:bg-[color-mix(in_oklab,var(--bad)_16%,transparent)] hover:border-[color-mix(in_oklab,var(--bad)_34%,transparent)]",
};

const buttonSizes: Record<ButtonSize, string> = {
  xs: "h-[26px] px-2.5 text-[11.5px] rounded-[7px] gap-1",
  sm: "h-[30px] px-3 text-[12px] rounded-[8px] gap-1.5",
  md: "h-[34px] px-3.5 text-[13px] rounded-[9px] gap-1.5",
  lg: "h-[40px] px-4 text-[14px] rounded-[10px] gap-2",
  iconLg: "h-[40px] w-[40px] rounded-[10px] justify-center",
  icon: "h-[34px] w-[34px] rounded-[9px] justify-center",
  // 30px 方形：与 sm 档文字按钮同高，图标按钮不再被 px 撑成扁矩形。
  iconMd: "h-[30px] w-[30px] rounded-[8px] justify-center",
  iconSm: "h-[28px] w-[28px] rounded-[8px] justify-center",
  iconXs: "h-[24px] w-[24px] rounded-[7px] justify-center",
};

const buttonSquareWidths: Partial<Record<ButtonSize, string>> = {
  xs: "w-[26px] !px-0",
  sm: "w-[30px] !px-0",
  md: "w-[34px] !px-0",
  lg: "w-[40px] !px-0",
};

function buttonIconSize(size: ButtonSize): number {
  if (size === "xs" || size === "iconXs") return 12;
  if (size === "sm" || size === "iconMd" || size === "iconSm") return 13.5;
  if (size === "lg" || size === "iconLg") return 16;
  return 15;
}

export function Spinner({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cx("working-orbit shrink-0", className)}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="2.4"
      />
      <path
        d="M12 3a9 9 0 0 1 9 9"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  iconRight,
  iconWeight,
  loading,
  loadingText,
  pill,
  fullWidth,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const iconPx = buttonIconSize(size);
  const isDisabled = Boolean(disabled || loading);
  const content = loading && loadingText !== undefined ? loadingText : children;
  const hasContent =
    content !== undefined && content !== null && content !== false && content !== "";
  const isSquareIconOnly = !hasContent && Boolean(icon || iconRight || loading);
  const safeProps = omitMotionConflicts(rest as Record<string, unknown>);
  return (
    <motion.button
      whileTap={isDisabled ? undefined : { scale: 0.965 }}
      transition={springs.tactile}
      className={cx(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity] duration-150 outline-none",
        "focus-visible:ring-2 focus-visible:ring-accent-ring disabled:opacity-45 disabled:pointer-events-none",
        buttonVariants[variant],
        buttonSizes[size],
        isSquareIconOnly && buttonSquareWidths[size],
        pill && "!rounded-full",
        fullWidth && "w-full",
        className,
      )}
      disabled={isDisabled}
      {...(safeProps as HTMLMotionProps<"button">)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {loading ? (
          <motion.span
            key="spinner"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={springs.snappy}
            className="inline-flex shrink-0"
          >
            <Spinner size={Math.max(11, iconPx)} />
          </motion.span>
        ) : icon ? (
          <motion.span
            key={`icon-${icon}`}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={springs.snappy}
            className="inline-flex shrink-0"
          >
            <Icon name={icon} size={iconPx} weight={iconWeight} />
          </motion.span>
        ) : null}
      </AnimatePresence>
      {content}
      {!loading && iconRight ? (
        <span className="inline-flex shrink-0">
          <Icon name={iconRight} size={iconPx} weight={iconWeight} />
        </span>
      ) : null}
    </motion.button>
  );
}

export interface IconButtonProps extends Omit<ButtonProps, "children" | "icon"> {
  icon: IconName;
  label: string;
}

export function IconButton({
  icon,
  label,
  size = "iconSm",
  variant = "ghost",
  ...rest
}: IconButtonProps) {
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

export interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
  pill?: boolean;
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  size = "iconSm",
  variant = "ghost",
  pill,
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const iconPx = buttonIconSize(size);
  const hasLabel = size === "xs" || size === "sm" || size === "md" || size === "lg";
  return (
    <Button
      variant={variant}
      size={size}
      pill={pill}
      title={label}
      aria-label={label}
      className={cx(
        copied &&
          "!bg-[color-mix(in_oklab,var(--good)_10%,transparent)] !text-good !border-[color-mix(in_oklab,var(--good)_24%,transparent)] hover:!bg-[color-mix(in_oklab,var(--good)_14%,transparent)] hover:!text-good",
        className,
      )}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        }
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ opacity: 0, scale: 0.55, rotate: -18 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.55, rotate: 12 }}
            transition={springs.bouncy}
            className="inline-flex shrink-0"
          >
            <Icon name="check" size={iconPx} strokeWidth={2.2} />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={springs.snappy}
            className="inline-flex shrink-0"
          >
            <Icon name="copy" size={iconPx} />
          </motion.span>
        )}
      </AnimatePresence>
      {hasLabel ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "copied-lbl" : "copy-lbl"}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.14 }}
          >
            {copied ? copiedLabel : label}
          </motion.span>
        </AnimatePresence>
      ) : null}
    </Button>
  );
}
