"use client";

import { Badge } from "./ui/badge";

export type PillStatus = "pending" | "success" | "error" | "draft";

interface StatusPillProps {
  status: PillStatus;
}

const STATUS_CONFIG: Record<PillStatus, {
  label: string;
  variant: "pending" | "success" | "error";
  dotColor: string;
  animate: boolean;
}> = {
  pending: { label: "Pending",  variant: "pending", dotColor: "var(--vr-amber)", animate: true },
  draft:   { label: "Draft",    variant: "pending", dotColor: "var(--vr-amber)", animate: true },
  success: { label: "Complete", variant: "success", dotColor: "var(--vr-green)", animate: false },
  error:   { label: "Failed",   variant: "error",   dotColor: "var(--vr-red)",   animate: false },
};

export function StatusPill({ status }: StatusPillProps) {
  const s = STATUS_CONFIG[status];
  return (
    <Badge variant={s.variant}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
        background: s.dotColor,
        boxShadow: s.animate ? "0 0 0 3px rgba(255,159,10,.18)" : "none",
        animation: s.animate ? "vr-pulse 1.4s ease-in-out infinite" : "none",
      }} />
      {s.label}
    </Badge>
  );
}
