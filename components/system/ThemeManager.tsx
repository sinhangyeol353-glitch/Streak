"use client";

import { useEffect } from "react";
import { getStoredUiTheme } from "@/lib/ui-theme";

export default function ThemeManager() {
  useEffect(() => {
    const syncTheme = () => {
      document.documentElement.dataset.appTheme = getStoredUiTheme();
    };

    syncTheme();
    window.addEventListener("storage", syncTheme);
    window.addEventListener("streak-theme-change", syncTheme);

    return () => {
      window.removeEventListener("storage", syncTheme);
      window.removeEventListener("streak-theme-change", syncTheme);
    };
  }, []);

  return null;
}
