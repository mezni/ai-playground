
import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-hover border border-indigo-400/20",
  secondary:
    "bg-surface-3 text-zinc-200 border border-border hover:bg-surface-4",
  ghost:
    "bg-transparent text-zinc-400 border border-transparent hover:bg-surface-3 hover:text-white",
  danger:
    "bg-red-500/10 text-red-300 border border-red-500/20 hover:bg-red-500/20",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2",
        "text-sm font-medium transition-colors",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      ].join(" ")}
      {...props}
    />
  );
}

