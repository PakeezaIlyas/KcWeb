"use client";

import Link from "next/link";
import { forwardRef, useState, type ComponentProps, type MouseEvent } from "react";
import clsx from "clsx";

type Variant = "gold" | "dark" | "outline" | "light" | "ghost";
const styles: Record<Variant, string> = {
  gold: "bg-gradient-to-r from-gold-light via-gold to-gold-dark text-ink shadow-gold hover:brightness-105",
  dark: "bg-ink text-ivory hover:bg-ink-soft",
  outline: "border border-ink/80 text-ink hover:bg-ink hover:text-ivory",
  light: "border border-white/70 text-white hover:bg-white hover:text-ink backdrop-blur-sm",
  ghost: "text-ink hover:bg-ink/5",
};
const base = "relative isolate inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-8 h-[52px] text-[12px] font-medium uppercase tracking-[0.2em] transition-all duration-500 ease-[var(--ease-lux)] active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none";

type Ripple = { id: number; x: number; y: number; size: number };
function useRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const add = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const id = Date.now() + Math.random();
    setRipples(prev => [...prev, { id, x: e.clientX - r.left - size / 2, y: e.clientY - r.top - size / 2, size }]);
    setTimeout(() => setRipples(prev => prev.filter(p => p.id !== id)), 700);
  };
  const nodes = ripples.map(r => (
    <span key={r.id} aria-hidden className="pointer-events-none absolute -z-10 rounded-full bg-current animate-ripple"
      style={{ left: r.x, top: r.y, width: r.size, height: r.size }} />
  ));
  return { add, nodes };
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: "md" | "sm" };
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "dark", size = "md", className, onClick, children, ...rest }, ref) {
  const { add, nodes } = useRipple();
  return (
    <button ref={ref} {...rest} onClick={e => { add(e); onClick?.(e); }}
      className={clsx(base, styles[variant], size === "sm" && "h-10 px-5 text-[11px]", className)}>
      {nodes}{children}
    </button>
  );
});

type LinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm" };
export function ButtonLink({ variant = "dark", size = "md", className, onClick, children, ...rest }: LinkProps) {
  const { add, nodes } = useRipple();
  return (
    <Link {...rest} onClick={e => { add(e); onClick?.(e); }}
      className={clsx(base, styles[variant], size === "sm" && "h-10 px-5 text-[11px]", className)}>
      {nodes}{children}
    </Link>
  );
}
