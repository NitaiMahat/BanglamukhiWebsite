"use client";
import NextLink from "next/link";
import { useState, type ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { localizedHref } from "@/lib/localized-routes";

/** Fetch a destination after hover/focus, rather than downloading every visible link on arrival. */
export default function SiteLink({
  onMouseEnter,
  onFocus,
  prefetch,
  ...props
}: ComponentProps<typeof NextLink>) {
  const [intent, setIntent] = useState(false);
  const path = usePathname();
  const href =
    typeof props.href === "string"
      ? localizedHref(props.href, path === "/ne" || path.startsWith("/ne/"))
      : props.href;
  return (
    <NextLink
      {...props}
      href={href}
      prefetch={prefetch === false ? false : intent ? prefetch : false}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (!event.defaultPrevented) setIntent(true);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (!event.defaultPrevented) setIntent(true);
      }}
    />
  );
}
