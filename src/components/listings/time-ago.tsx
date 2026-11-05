"use client";

import { useEffect, useState } from "react";
import { formatTimeAgo } from "@/lib/format";

/**
 * Hydration-safe relative time («۳ روز پیش»).
 * The value depends on Date.now(), so it is computed only on the client
 * after mount — server and client markup always match.
 */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const [text, setText] = useState("");

  useEffect(() => {
    setText(formatTimeAgo(iso));
  }, [iso]);

  if (!text) return null;
  return <span className={className}>{text}</span>;
}
