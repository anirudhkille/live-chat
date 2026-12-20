"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTheme } from "@/components/theme-provider";
import {
  useUpdateUserPreferences,
  useUserPreferences,
} from "@/features/users/hooks/useUserPreferences";
import { uploadWallpaper } from "@/features/users/api/user-api";
import { getApiErrorMessage, type UserPreferences } from "@/types/api";
import { validateImageFile } from "@/lib/images";
import type { ThemePreference } from "@/lib/theme";

import { ThemeSelector } from "./theme-selector";
import { WallpaperPicker } from "./wallpaper-picker";

type PendingImage = {
  preview: string;
  file: File;
};

type WallpaperDraft = {
  theme: ThemePreference;
  savedTheme: ThemePreference;
  color: string | null;
  baseColor: string | null;
  imageUrl: string | null;
  baseUrl: string | null;
  pendingImage: PendingImage | null;
};

type PendingImageSetter = (
  updater: (prev: PendingImage | null) => PendingImage | null
) => void;

type WallpaperMutations = {
  prefsMutation: ReturnType<typeof useUpdateUserPreferences>;
  wallpaperMutation: {
    isPending: boolean;
    mutateAsync: (variables: {
      blob: Blob;
      contentType: string;
    }) => Promise<unknown>;
  };
};

type SaveAppearanceInput = {
  pendingImage: PendingImage | null;
  imageUrl: string | null;
  color: string | null;
};

function resolveWallpaperDraft(preferences: UserPreferences | undefined) {
  return {
    color: preferences?.chatWallpaperColor ?? null,
    url: preferences?.chatWallpaperUrl ?? null,
  };
}

function syncDraftFromPreferences(
  preferences: UserPreferences | undefined,
  edited: boolean,
  setColor: (value: string | null) => void,
  setImageUrl: (value: string | null) => void
): void {
  if (edited || preferences === undefined) return;
  const draft = resolveWallpaperDraft(preferences);
  setColor(draft.color);
  setImageUrl(draft.url);
}

function hasUnsavedChanges(draft: WallpaperDraft): boolean {
  return (
    draft.theme !== draft.savedTheme ||
    draft.color !== draft.baseColor ||
    draft.imageUrl !== draft.baseUrl ||
    draft.pendingImage !== null
  );
}

function getPreviewBackground(
  pendingImage: PendingImage | null,
  imageUrl: string | null
): string | null {
  return pendingImage?.preview ?? imageUrl;
}

function revokePendingImage(setPendingImage: PendingImageSetter): void {
  setPendingImage((prev) => {
    if (prev) URL.revokeObjectURL(prev.preview);
    return null;
  });
}

function replacePendingImage(
  setPendingImage: PendingImageSetter,
  file: File
): void {
  setPendingImage((prev) => {
    if (prev) URL.revokeObjectURL(prev.preview);
    return { preview: URL.createObjectURL(file), file };
  });
}

async function saveAppearance(
  input: SaveAppearanceInput,
  { prefsMutation, wallpaperMutation }: WallpaperMutations
): Promise<void> {
  const { pendingImage, imageUrl, color } = input;

  if (pendingImage) {
    await wallpaperMutation.mutateAsync({
      blob: pendingImage.file,
      contentType: pendingImage.file.type,
    });
    await prefsMutation.mutateAsync({ chatWallpaperColor: null });
    return;
  }

  await prefsMutation.mutateAsync({
    chatWallpaperUrl: imageUrl,
    chatWallpaperColor: color,
  });
}

function SaveButton({
  disabled,
  saving,
}: {
  disabled: boolean;
  saving: boolean;
}) {
  return (
    <Button type="submit" disabled={disabled}>
      {saving ? (
        <>
          <Spinner size="sm" />
          Saving…
        </>
      ) : (
        "Save"
      )}
    </Button>
  );
}

export function AppearanceForm() {
  const router = useRouter();
  const { theme: savedTheme, setTheme: applyTheme } = useTheme();
  const { data: preferences } = useUserPreferences();
  const prefsMutation = useUpdateUserPreferences();
  const wallpaperMutation = useMutation({
    mutationFn: ({ blob, contentType }: { blob: Blob; contentType: string }) =>
      uploadWallpaper(blob, contentType),
  });
  const pendingPreviewRef = useRef<string | null>(null);

  const [theme, setThemeDraft] = useState<ThemePreference>(savedTheme);
  const initialDraft = resolveWallpaperDraft(preferences);
  const [color, setColor] = useState<string | null>(initialDraft.color);
  const [imageUrl, setImageUrl] = useState<string | null>(initialDraft.url);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [edited, setEdited] = useState(false);
  const [prevPreferences, setPrevPreferences] = useState(preferences);

  if (preferences !== prevPreferences) {
    setPrevPreferences(preferences);
    syncDraftFromPreferences(preferences, edited, setColor, setImageUrl);
  }

  useEffect(() => {
    pendingPreviewRef.current = pendingImage?.preview ?? null;
  }, [pendingImage]);

  useEffect(() => {
    return () => {
      if (pendingPreviewRef.current) {
        URL.revokeObjectURL(pendingPreviewRef.current);
      }
    };
  }, []);

  const { color: baseColor, url: baseUrl } = resolveWallpaperDraft(preferences);
  const isDirty = hasUnsavedChanges({
    theme,
    savedTheme,
    color,
    baseColor,
    imageUrl,
    baseUrl,
    pendingImage,
  });
  const isSaving = prefsMutation.isPending || wallpaperMutation.isPending;

  const previewBg = getPreviewBackground(pendingImage, imageUrl);

  const handleFileSelected = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      setFileError(error);
      return;
    }

    setEdited(true);
    replacePendingImage(setPendingImage, file);
    setColor(null);
    setImageUrl(null);
  };

  const handleRemoveWallpaper = () => {
    setEdited(true);
    revokePendingImage(setPendingImage);
    setColor(null);
    setImageUrl(null);
    setFileError(null);
  };

  const handleColorSelect = (swatch: string) => {
    setEdited(true);
    setColor(swatch);
    revokePendingImage(setPendingImage);
    setImageUrl(null);
    setFileError(null);
  };

  const onSubmit = async () => {
    setSaveError(null);
    try {
      await saveAppearance(
        { pendingImage, imageUrl, color },
        { prefsMutation, wallpaperMutation }
      );
      applyTheme(theme);
      router.push("/settings");
    } catch (error) {
      setSaveError(getApiErrorMessage(error));
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit();
      }}
      className="mx-auto flex w-full max-w-sm flex-col gap-6"
    >
      <ThemeSelector value={theme} onChange={setThemeDraft} />

      <WallpaperPicker
        previewBg={previewBg}
        color={color}
        hasPendingImage={pendingImage !== null}
        fileError={fileError}
        onRemove={handleRemoveWallpaper}
        onSelectColor={handleColorSelect}
        onFileSelected={handleFileSelected}
      />

      {saveError && (
        <p role="alert" className="text-destructive text-sm">
          {saveError}
        </p>
      )}

      <SaveButton disabled={!isDirty || isSaving} saving={isSaving} />
    </form>
  );
}
