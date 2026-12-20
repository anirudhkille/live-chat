"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { safeImageUrl } from "@/lib/safe-url";

const SIZES = {
  xs: "h-8 w-8 text-[11px]",
  sm: "h-10 w-10 text-xs",
  md: "h-14 w-14 text-base",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
} as const;

const TONES = [
  "bg-[#DCEBF4] text-[#0B4F6C] dark:bg-[#1E3846] dark:text-[#9BD4F0]",
  "bg-[#F2E5D3] text-[#7A4A1D] dark:bg-[#4B3727] dark:text-[#E7C8AC]",
  "bg-[#DDF0E4] text-[#1D5A3A] dark:bg-[#1F3D2E] dark:text-[#9ADBB5]",
  "bg-[#E9E1F5] text-[#4B2E83] dark:bg-[#372A4F] dark:text-[#CDB7F0]",
  "bg-[#F8DFEB] text-[#7A2352] dark:bg-[#4A2438] dark:text-[#F0B5D0]",
  "bg-[#F7DDD6] text-[#7C2D22] dark:bg-[#4B2D2A] dark:text-[#F0B9B1]",
  "bg-[#F5E8C8] text-[#6B5316] dark:bg-[#473A1C] dark:text-[#E9D28F]",
] as const;

const VARIANTS = {
  primary: "bg-primary text-primary-foreground",
  muted: "bg-muted text-muted-foreground",
} as const;

type AvatarSize = keyof typeof SIZES;
type AvatarVariant = keyof typeof VARIANTS;

function initials(source: string) {
  return (
    source
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

function toneFor(seed: string) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

export interface AvatarProps {
  name?: string | null;
  email?: string | null;
  src?: string | null;
  size?: AvatarSize;
  variant?: AvatarVariant;
  className?: string;
}

export function Avatar({
  name,
  email,
  src,
  size = "sm",
  variant,
  className,
}: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = imageFailed ? null : safeImageUrl(src);
  const label = name ?? email ?? "?";

  return (
    <div
      data-slot="avatar"
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        SIZES[size],
        variant ? VARIANTS[variant] : toneFor(label),
        className
      )}
    >
      {imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initials(label)
      )}
    </div>
  );
}
