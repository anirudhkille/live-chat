import { useMemo, type CSSProperties } from "react";

import { useUserPreferences } from "@/features/users/hooks/useUserPreferences";
import { safeImageUrl } from "@/lib/safe-url";

/**
 * Builds the chat wallpaper style from the user's preferences.
 */
export function useChatWallpaper(): CSSProperties | undefined {
  const { data: preferences } = useUserPreferences();

  return useMemo<CSSProperties | undefined>(() => {
    const url = safeImageUrl(preferences?.chatWallpaperUrl);
    const color = preferences?.chatWallpaperColor ?? null;
    if (!url && !color) return undefined;
    return {
      backgroundColor: color ?? undefined,
      ...(url
        ? {
            backgroundImage: `url(${url})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }
        : {}),
    };
  }, [preferences?.chatWallpaperUrl, preferences?.chatWallpaperColor]);
}
