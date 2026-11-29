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
      <p className="text-muted-foreground mb-2 text-[11px] tracking-wide uppercase">
        Chat wallpaper
      </p>
      <div className="grid gap-3">
        <div
          className="relative flex h-28 items-center justify-center overflow-hidden rounded-lg border"
          style={{
            backgroundColor: color ?? undefined,
            backgroundImage: previewBg ? `url(${previewBg})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {!previewBg && !color && (
            <span className="text-muted-foreground text-xs">No wallpaper</span>
          )}
          {(previewBg || color) && (
            <button
              type="button"
              aria-label="Remove wallpaper"
              onClick={onRemove}
              className="bg-background/80 absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full border"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div role="group" aria-label="Wallpaper colors">
          <div className="grid grid-cols-8 gap-2">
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
                    "flex h-9 items-center justify-center rounded-md border transition-transform",
                    active
                      ? "ring-ring border-primary ring-2"
                      : "hover:scale-110"
                  )}
                  style={{ backgroundColor: swatch }}
                >
                  {active && <Check className="h-4 w-4 text-emerald-950" />}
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
          <p role="alert" className="text-destructive text-xs">
            {fileError}
          </p>
        )}
      </div>
    </section>
  );
}
