"use client";

import { useEffect } from "react";

export default function Tracker() {
  useEffect(() => {
    const trackerUrl =
      process.env.NEXT_PUBLIC_API_SERVER_URL || "http://localhost:8080/api/v1";
    const url = trackerUrl + "/domains/sys-track";
    const cookieName = "_opti_visitor";
    const now = new Date();

    function isTrackedToday() {
      const cookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith(cookieName + "="));

      if (!cookie) return false;

      const cookieDate = new Date(cookie.split("=")[1]);
      return cookieDate.toDateString() === now.toDateString();
    }

    function setTrackingCookie() {
      const expires = new Date(now.getTime() + 86400000);
      document.cookie = `${cookieName}=${now.toISOString()}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    }

    if (!isTrackedToday()) {
      const deviceType = /Mobile|Android|iPhone|iPad|iPod/i.test(
        navigator.userAgent,
      )
        ? "mobile"
        : "desktop";

      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: window.location.href,
          referrer: document.referrer,
          userAgent: navigator.userAgent,
          deviceType: deviceType,
          timestamp: now.toISOString(),
        }),
      })
        .then((response) => {
          if (response.ok) setTrackingCookie();
        })
        .catch((err) => console.error("Tracking error:", err));
    }
  }, []);

  return null;
}
