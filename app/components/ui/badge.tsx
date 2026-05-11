import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--vr-surface-alt)] text-[var(--vr-text3)] px-2.5 py-0.5 text-[11px] tracking-[0.02em]",
        pending:
          "bg-[var(--vr-pending-bg)] text-[var(--vr-pending-fg)] px-2 py-0.5 text-[11px] tracking-[0.02em]",
        success:
          "bg-[var(--vr-success-bg)] text-[var(--vr-success-fg)] px-2 py-0.5 text-[11px] tracking-[0.02em]",
        error:
          "bg-[var(--vr-error-bg)] text-[var(--vr-error-fg)] px-2 py-0.5 text-[11px] tracking-[0.02em]",
        live: "bg-[rgba(255,159,10,0.12)] text-[var(--vr-amber)] px-[5px] py-0.5 text-[9px] tracking-[0.05em] font-bold",
        blue: "bg-[var(--vr-chip-bg)] text-[var(--vr-blue)] px-2 py-0.5 text-[11px] tracking-[0.02em]",
        count:
          "bg-[var(--vr-red)] text-white min-w-[14px] h-3.5 px-1 text-[9px] font-bold leading-none justify-center",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
