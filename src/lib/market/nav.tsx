"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";
import { previewPathPrefix } from "@/lib/preview-path-prefix";

export function usePreviewPrefix() {
  const [prefix, setPrefix] = useState("");
  useEffect(() => {
    setPrefix(previewPathPrefix(window.location.hostname, window.location.pathname) ?? "");
  }, []);
  return prefix;
}

export function withBase(prefix: string, href: string) {
  if (!prefix || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href === prefix || href.startsWith(`${prefix}/`)) return href;
  return `${prefix}${href === "/" ? "" : href}`;
}

export function useAppRouter() {
  const router = useRouter();
  const prefix = usePreviewPrefix();
  return {
    push: (href: string, opts?: { scroll?: boolean }) => {
      router.push(withBase(prefix, href), opts);
    },
    replace: (href: string, opts?: { scroll?: boolean }) => {
      router.replace(withBase(prefix, href), opts);
    },
  };
}

type LinkProps = ComponentProps<typeof NextLink>;

export function Link({ href, ...props }: LinkProps) {
  const prefix = usePreviewPrefix();
  const resolved = typeof href === "string" ? withBase(prefix, href) : href;
  return <NextLink href={resolved} {...props} />;
}
