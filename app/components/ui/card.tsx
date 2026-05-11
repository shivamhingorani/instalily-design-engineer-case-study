import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, style, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-2xl overflow-hidden", className)}
    style={{
      background: "var(--vr-surface)",
      boxShadow: "var(--vr-card-shadow)",
      ...style,
    }}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center gap-2.5 px-3.5 py-3", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, style, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-3.5 pb-3.5 pt-2.5 flex flex-col gap-2.5", className)}
    style={{ borderTop: "1px solid var(--vr-hairline-soft)", ...style }}
    {...props}
  />
));
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardContent };
