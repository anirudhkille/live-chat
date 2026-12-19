import { Text } from "@/components/app-text";
import type { ComponentProps } from "react";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { Stack, useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  SettingsRow,
  SettingsSection,
} from "@/features/settings/components/settings-row";
import { userApi } from "@/features/users/api/user-api";
import {
  USER_PREFERENCES_KEY,
  useUserPreferences,
} from "@/features/users/hooks/use-user-preferences";
import { useAppTheme, type ThemePreference } from "@/theme/use-app-theme";
import { getApiErrorMessage } from "@/types/api";

type ThemeOption = {
  value: ThemePreference;
  label: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

type PendingWallpaperImage = {
  uri: string;
  contentType: string;
};

type WallpaperDraft = {
  color: string | null;
  imageUrl: string | null;
};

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

const WALLPAPER_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_WALLPAPER_SIZE = 5 * 1024 * 1024;

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "system",
    label: "System",
    description: "Automatically match your device appearance",
    icon: "phone-portrait-outline",
  },
  {
    value: "light",
    label: "Light",
    description: "Always use the light theme",
    icon: "sunny-outline",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use the dark theme",
    icon: "moon-outline",
  },
];

function getImageContentType(asset: ImagePicker.ImagePickerAsset) {
  const mimeType = asset.mimeType?.toLowerCase();
  if (mimeType === "image/jpg") return "image/jpeg";
  if (mimeType && WALLPAPER_IMAGE_TYPES.includes(mimeType)) return mimeType;

  const name = (asset.fileName ?? asset.uri).toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".heic") || name.endsWith(".heif")) return "image/heic";
  return "image/jpeg";
}

function getAssetFileSize(asset: ImagePicker.ImagePickerAsset) {
  if (asset.fileSize && asset.fileSize > 0) return asset.fileSize;

  try {
    return new File(asset.uri).size;
  } catch {
    return 0;
  }
}

export default function AppearanceScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { palette, preference, setPreference } = useAppTheme();
  const styles = useMemo(() => createStyles(palette), [palette]);
  const {
    data: preferences,
    isLoading: preferencesLoading,
    isError: preferencesError,
    refetch: refetchPreferences,
  } = useUserPreferences();

  const [draft, setDraft] = useState<WallpaperDraft | null>(null);
  const [pendingImage, setPendingImage] =
    useState<PendingWallpaperImage | null>(null);
  const [wallpaperError, setWallpaperError] = useState<string | null>(null);

  const baseColor = preferences?.chatWallpaperColor ?? null;
  const baseUrl = preferences?.chatWallpaperUrl ?? null;
  const color = draft ? draft.color : baseColor;
  const imageUrl = draft ? draft.imageUrl : baseUrl;

  const saveWallpaper = useMutation({
    mutationFn: async () => {
      if (pendingImage) {
        await userApi.uploadWallpaper(pendingImage);
        return userApi.updatePreferences({ chatWallpaperColor: null });
      }

      return userApi.updatePreferences({
        chatWallpaperUrl: imageUrl,
        chatWallpaperColor: color,
      });
    },
    onSuccess: (updatedPreferences) => {
      queryClient.setQueryData(USER_PREFERENCES_KEY, updatedPreferences);
      setWallpaperError(null);
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/settings");
      }
    },
    onError: (error) => {
      setWallpaperError(getApiErrorMessage(error, "Could not save wallpaper."));
    },
  });

  const wallpaperDirty =
    pendingImage !== null ||
    (draft !== null &&
      (draft.color !== baseColor || draft.imageUrl !== baseUrl));
  const saving = saveWallpaper.isPending;
  const previewUri = pendingImage?.uri ?? imageUrl;
  const hasWallpaper = Boolean(previewUri || color);

  const pickWallpaper = async () => {
    setWallpaperError(null);
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permission needed",
          "Allow photo library access to choose a chat wallpaper.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.85,
      });
      if (result.canceled) return;

      const asset = result.assets[0];
      if (!asset) return;

      if (asset.fileSize && asset.fileSize > MAX_WALLPAPER_SIZE) {
        setWallpaperError("Choose an image that is 5MB or smaller.");
        return;
      }

      const fileSize = getAssetFileSize(asset);
      if (!fileSize || fileSize > MAX_WALLPAPER_SIZE) {
        setWallpaperError("Choose an image that is 5MB or smaller.");
        return;
      }

      const contentType = getImageContentType(asset);
      if (!WALLPAPER_IMAGE_TYPES.includes(contentType)) {
        setWallpaperError("Choose a JPEG, PNG, or WebP image.");
        return;
      }

      setPendingImage({ uri: asset.uri, contentType });
      setDraft({ color: null, imageUrl: null });
    } catch {
      setWallpaperError("Could not open the photo library.");
    }
  };

  const removeWallpaper = () => {
    setPendingImage(null);
    setDraft({ color: null, imageUrl: null });
    setWallpaperError(null);
  };

  const selectColor = (swatch: string) => {
    setPendingImage(null);
    setDraft({ color: swatch, imageUrl: null });
    setWallpaperError(null);
  };

  const handleSave = () => {
    if (!wallpaperDirty || saving) return;
    saveWallpaper.mutate();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen options={{ title: "Appearance" }} />

      <SettingsSection title="Theme">
        {THEME_OPTIONS.map((option, index) => {
          const selected = option.value === preference;

          return (
            <SettingsRow
              key={option.value}
              icon={option.icon}
              label={option.label}
              description={option.description}
              onPress={() => setPreference(option.value)}
              showDivider={index < THEME_OPTIONS.length - 1}
              right={
                <Ionicons
                  name={selected ? "checkmark-circle" : "ellipse-outline"}
                  size={22}
                  color={selected ? palette.primary : palette.textMuted}
                />
              }
            />
          );
        })}
      </SettingsSection>

      <Text style={styles.note}>
        System follows the light or dark appearance set on your device. Your
        choice is saved on this device.
      </Text>

      <SettingsSection title="Chat wallpaper">
        {preferencesLoading && !preferences ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={palette.primary} />
          </View>
        ) : preferencesError && !preferences ? (
          <View style={styles.loadingRow}>
            <Text style={styles.error}>Could not load wallpaper settings.</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                void refetchPreferences();
              }}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.wallpaperBody}>
            <View
              style={[
                styles.preview,
                { backgroundColor: color ?? palette.surfaceMuted },
              ]}
            >
              {previewUri ? (
                <Image
                  source={{ uri: previewUri }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
              ) : !color ? (
                <Text style={styles.previewPlaceholder}>No wallpaper</Text>
              ) : null}

              {hasWallpaper ? (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={removeWallpaper}
                  accessibilityRole="button"
                  accessibilityLabel="Remove wallpaper"
                  activeOpacity={0.8}
                >
                  <Ionicons name="close" size={16} color={palette.text} />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.swatches}>
              {WALLPAPER_COLORS.map((swatch) => {
                const active = color === swatch && !pendingImage;

                return (
                  <TouchableOpacity
                    key={swatch}
                    style={[
                      styles.swatch,
                      active && styles.swatchActive,
                      { backgroundColor: swatch },
                    ]}
                    onPress={() => selectColor(swatch)}
                    accessibilityRole="button"
                    accessibilityLabel={`Wallpaper color ${swatch}`}
                    accessibilityState={{ selected: active }}
                    activeOpacity={0.8}
                  >
                    {active ? (
                      <Ionicons name="checkmark" size={16} color="#022c22" />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.uploadButton}
              onPress={() => {
                void pickWallpaper();
              }}
              accessibilityRole="button"
              accessibilityLabel="Upload wallpaper photo"
              activeOpacity={0.7}
            >
              <Ionicons name="image-outline" size={18} color={palette.text} />
              <Text style={styles.uploadText}>Upload photo</Text>
            </TouchableOpacity>

            {wallpaperError ? (
              <Text style={styles.error}>{wallpaperError}</Text>
            ) : null}
          </View>
        )}
      </SettingsSection>

      {preferences ? (
        <TouchableOpacity
          style={[
            styles.saveButton,
            (!wallpaperDirty || saving) && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={!wallpaperDirty || saving}
          accessibilityRole="button"
          accessibilityLabel="Save wallpaper"
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator color={palette.primaryText} size="small" />
          ) : (
            <Text style={styles.saveText}>Save wallpaper</Text>
          )}
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const createStyles = (palette: ReturnType<typeof useAppTheme>["palette"]) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.background },
    content: { padding: 16, paddingBottom: 32, gap: 16 },
    note: { color: palette.textMuted, fontSize: 12, lineHeight: 17 },
    loadingRow: { alignItems: "center", gap: 10, padding: 20 },
    wallpaperBody: { padding: 14, gap: 12 },
    preview: {
      height: 150,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: palette.divider,
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    previewImage: { width: "100%", height: "100%" },
    previewPlaceholder: { color: palette.textMuted, fontSize: 12 },
    removeButton: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: palette.divider,
      backgroundColor: palette.card,
    },
    swatches: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    swatch: {
      width: 32,
      height: 32,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: palette.border,
      alignItems: "center",
      justifyContent: "center",
    },
    swatchActive: { borderWidth: 2, borderColor: palette.primary },
    uploadButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      minHeight: 44,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: palette.border,
      backgroundColor: palette.surfaceMuted,
    },
    uploadText: { color: palette.text, fontSize: 14, fontWeight: "600" },
    error: { color: palette.danger, fontSize: 13 },
    retryButton: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: palette.primary,
    },
    retryText: { color: palette.primaryText, fontSize: 13, fontWeight: "600" },
    saveButton: {
      minHeight: 48,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: palette.primary,
    },
    saveButtonDisabled: { opacity: 0.5 },
    saveText: { color: palette.primaryText, fontSize: 15, fontWeight: "700" },
  });
