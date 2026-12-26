"use client";

/**
 * Mount once in the root layout so the Grok preview chrome can drive navigation.
 * Noops when the app is not embedded.
 */

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { installPreviewHostBridge } from "@/lib/preview-host-bridge";
import { usePreviewPrefix, withBase } from "@/lib/market/nav";

const ROUTE_PATHS = ["/", "/me", "/post", "/l/:id"];

export function PreviewHostBridge() {
  const router = useRouter();
  const prefix = usePreviewPrefix();

  useEffect(() => {
    return installPreviewHostBridge({
      navigate: (path) => {
        router.push(withBase(prefix, path));
      },
      getRoutePaths: () => ROUTE_PATHS,
    });
  }, [router, prefix]);

  return null;
}
