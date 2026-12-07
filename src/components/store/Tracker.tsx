"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Records a page view for the admin's visitor analytics (anonymous id kept in localStorage). */
export function Tracker() {
  const path = usePathname();
  useEffect(() => {
    let id = localStorage.getItem("kc-vid");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("kc-vid", id); }
    const payload = JSON.stringify({ path, visitorId: id });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true });
  }, [path]);
  return null;
}
