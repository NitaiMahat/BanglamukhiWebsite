"use client";
import { useTranslation } from "@/lib/use-translation";

import Image from "next/image";
import { useState } from "react";

export function Photo({
  src,
  alt,
  className = "",
  priority = false,
  contain = false,
  sizes = "(max-width: 650px) 50vw, (max-width: 1000px) 40vw, 30vw",
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  contain?: boolean;
  sizes?: string;
}) {
  const { tr, language } = useTranslation();
  const [failedSource, setFailedSource] = useState<string>();
  const failed = failedSource === src;
  return (
    <div className={`photo ${contain ? "contain" : ""} ${className}`}>
      <Image
        src={
          failed ? `/images/fallback${language === "ne" ? "-ne" : ""}.svg` : src
        }
        alt={tr(alt)}
        fill
        sizes={sizes}
        priority={priority}
        onError={() => setFailedSource(src)}
      />
    </div>
  );
}
