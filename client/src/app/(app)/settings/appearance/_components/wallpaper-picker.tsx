"use client";

import { useRef } from "react";
import { Check, ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IMAGE_ACCEPT } from "@/lib/images";

const WALLPAPER_COLORS = [
  "#DADBD4",
  "#E8DCC8",
  "#D6E6D2",
  "#BFE0DC",
  "#BED3E8",
  "#DCD0E8",
  "#EBC6C6",
  "#F5E0C3",
];

type WallpaperPickerProps = {
  previewBg: string | null;
  color: string | null;
  hasPendingImage: boolean;
  fileError: string | null;
  onRemove: () => void;
  onSelectColor: (swatch: string) => void;
  onFileSelected: (file: File | undefined) => void;
};

export function WallpaperPicker({
  previewBg,
  color,
  hasPendingImage,
  fileError,
  onRemove,
  onSelectColor,
  onFileSelected,
}: WallpaperPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <section>
      <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
        Chat wallpaper
      </p>
      <div className="grid gap-3">
        <div
          className="border-border relative flex h-36 items-center justify-center overflow-hidden rounded-xl border shadow-xs"
          style={{
            backgroundColor: color ?? undefined,
            backgroundImage: previewBg ? `url(${previewBg})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {!previewBg && !color && (
            <span className="text-muted-foreground text-sm">No wallpaper</span>
          )}
          {(previewBg || color) && (
            <button
              type="button"
              aria-label="Remove wallpaper"
              onClick={onRemove}
              className="bg-background/90 border-border hover:bg-background focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div role="group" aria-label="Wallpaper colors">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {WALLPAPER_COLORS.map((swatch) => {
              const active = color === swatch && !hasPendingImage;
              return (
                <button
                  key={swatch}
                  type="button"
                  aria-label={`Wallpaper color ${swatch}`}
                  aria-pressed={active}
                  onClick={() => onSelectColor(swatch)}
                  className={cn(
                    "border-border focus-visible:ring-ring focus-visible:ring-offset-background flex aspect-square min-h-11 min-w-11 items-center justify-center rounded-lg border transition-transform focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                    active
                      ? "ring-ring border-primary ring-2"
                      : "hover:scale-105"
                  )}
                  style={{ backgroundColor: swatch }}
                >
                  {active && <Check className="h-4 w-4 text-[#052E16]" />}
                </button>
              );
            })}
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            onFileSelected(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="h-4 w-4" />
          Upload photo
        </Button>
        {fileError && (
          <p role="alert" className="text-destructive text-sm">
            {fileError}
          </p>
        )}
      </div>
    </section>
  );
}
