// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ReactNode } from "react";
import { motion } from "motion/react";

import { easings, useReducedMotionPreference } from "../../src";

/**
 * 仅使用 transform + opacity 的 GPU 合成动效原语（零 filter:blur、零 layout 重排），
 * 保证 Retina 高刷屏滚动与首屏编排丝滑流畅。
 */

export function HeroCurtainLine({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();

  if (reduced) {
    return <span className={className ? `block ${className}` : "block"}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className={className ? `block ${className}` : "block"}
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: 0.68,
          delay,
          ease: easings.out,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function ScrollReveal({
  delay = 0,
  distance = 22,
  scale = 1,
  className,
  children,
}: {
  delay?: number;
  distance?: number;
  scale?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.58,
        delay,
        ease: easings.out,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStagger({
  stagger = 0.08,
  delay = 0.04,
  className,
  children,
}: {
  stagger?: number;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotionPreference();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.5,
            ease: easings.out,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
