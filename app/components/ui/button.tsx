"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-opacity focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "rounded-full bg-[var(--vr-blue)] text-white shadow-[var(--vr-end-btn-shadow)] hover:opacity-90",
        outline:
          "rounded-full bg-[var(--vr-surface)] text-[var(--vr-text2)] shadow-[var(--vr-pill-ring)] hover:bg-[var(--vr-surface-alt)]",
        ghost:
          "rounded-lg bg-transparent text-[var(--vr-text2)] hover:bg-[var(--vr-surface-alt)]",
        destructive:
          "rounded-full bg-[var(--vr-red)] text-white hover:opacity-90",
      },
      size: {
        default: "h-8 px-3 text-xs tracking-[0.01em]",
        sm: "h-7 px-2.5 text-[11px]",
        lg: "h-10 px-5 text-sm",
        icon: "h-8 w-8 rounded-lg",
        "icon-sm": "h-6 w-6 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
