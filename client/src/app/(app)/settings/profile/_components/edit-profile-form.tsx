"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { AvatarCropDialog } from "@/features/settings/components/avatar-crop-dialog";
import { useAuth } from "@/hooks/use-auth";
import { getApiErrorMessage } from "@/types/api";
import type { CompleteProfileValues } from "@/features/auth/schemas/complete-profile-schema";
import { completeProfileSchema } from "@/features/auth/schemas/complete-profile-schema";
import { useAuthStore } from "@/store/auth-store";
import { updateProfile } from "@/features/auth/api/auth-api";
import { uploadAvatar } from "@/features/users/api/user-api";
import { IMAGE_ACCEPT, validateImageFile } from "@/lib/images";

type PendingAvatar = {
  src: string;
  blob: Blob;
  contentType: string;
};

type ProfileMutations = {
  mutation: {
    isPending: boolean;
    isError: boolean;
    isSuccess: boolean;
    error: unknown;
  };
  avatarMutation: {
    isPending: boolean;
    isError: boolean;
    error: unknown;
  };
};

function getAvatarSrc(
  pendingAvatar: PendingAvatar | null,
  userAvatar: string | null | undefined
): string | null {
  return pendingAvatar?.src ?? userAvatar ?? null;
}

function isProfileSaveDisabled(
  isDirty: boolean,
  hasPendingAvatar: boolean,
  { mutation, avatarMutation }: ProfileMutations
): boolean {
  return (
    mutation.isPending ||
    avatarMutation.isPending ||
    (!isDirty && !hasPendingAvatar)
  );
}

type ProfileAvatarFieldProps = {
  name: string | null | undefined;
  email: string | null | undefined;
  src: string | null;
  fileError: string | null;
  onFileSelected: (file: File | undefined) => void;
};

function ProfileAvatarField({
  name,
  email,
  src,
  fileError,
  onFileSelected,
}: ProfileAvatarFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <Avatar
          name={name}
          email={email}
          src={src}
          size="lg"
          variant="primary"
        />
        <button
          type="button"
          aria-label="Change photo"
          onClick={() => fileInputRef.current?.click()}
          title="Change photo"
          className="bg-primary text-primary-foreground border-background hover:bg-primary-hover focus-visible:ring-ring focus-visible:ring-offset-background absolute -right-1 -bottom-1 inline-flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Camera className="h-4 w-4" />
        </button>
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
      {fileError && (
        <p role="alert" className="text-destructive text-sm">
          {fileError}
        </p>
      )}
    </div>
  );
}

function ProfileEmailField({ email }: { email: string | null | undefined }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="email">Email</Label>
      <Input id="email" value={email ?? ""} disabled readOnly />
      <p className="text-muted-foreground text-sm">
        Email can&apos;t be changed
      </p>
    </div>
  );
}

type ProfileStatusMessagesProps = ProfileMutations & {
  saveError: string | null;
};

function ProfileStatusMessages({
  mutation,
  avatarMutation,
  saveError,
}: ProfileStatusMessagesProps) {
  return (
    <>
      {(mutation.isError || avatarMutation.isError) && (
        <p role="alert" className="text-destructive text-sm">
          {getApiErrorMessage(mutation.error ?? avatarMutation.error)}
        </p>
      )}
      {saveError && (
        <p role="alert" className="text-destructive text-sm">
          {saveError}
        </p>
      )}
      {mutation.isSuccess && !mutation.isPending && (
        <p className="text-success text-sm">Profile updated.</p>
      )}
    </>
  );
}

type ProfileSubmitButtonProps = ProfileMutations & {
  disabled: boolean;
};

function ProfileSubmitButton({
  mutation,
  avatarMutation,
  disabled,
}: ProfileSubmitButtonProps) {
  const isSaving = mutation.isPending || avatarMutation.isPending;

  return (
    <Button type="submit" disabled={disabled}>
      {isSaving ? (
        <>
          <Spinner size="sm" />
          Saving…
        </>
      ) : (
        "Save changes"
      )}
    </Button>
  );
}

export function EditProfileForm() {
  const router = useRouter();
  const { user } = useAuth();
  const setUser = useAuthStore((state) => state.setUser);

  const [pendingAvatar, setPendingAvatar] = useState<PendingAvatar | null>(
    null
  );
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<CompleteProfileValues>({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: { name: user?.name ?? "" },
  });

  const mutation = useMutation({
    mutationFn: (values: CompleteProfileValues) => updateProfile(values),
  });
  const avatarMutation = useMutation({
    mutationFn: ({ blob, contentType }: { blob: Blob; contentType: string }) =>
      uploadAvatar(blob, contentType),
  });

  const handleFileSelected = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      setFileError(error);
      return;
    }

    setCropImageSrc(URL.createObjectURL(file));
  };

  const handleCropConfirm = useCallback((blob: Blob, contentType: string) => {
    setPendingAvatar((prev) => {
      if (prev) URL.revokeObjectURL(prev.src);
      return { src: URL.createObjectURL(blob), blob, contentType };
    });
    setCropImageSrc(null);
  }, []);

  const onSubmit = async (values: CompleteProfileValues) => {
    setSaveError(null);
    try {
      const namePromise = mutation.mutateAsync(values);
      const avatarPromise = pendingAvatar
        ? avatarMutation.mutateAsync({
            blob: pendingAvatar.blob,
            contentType: pendingAvatar.contentType,
          })
        : null;

      const [nameResult, avatarResult] = await Promise.all([
        namePromise,
        avatarPromise,
      ]);

      const nextUser = {
        ...user,
        ...avatarResult?.data,
        ...nameResult?.data.user,
      };
      setUser(nextUser);
      router.push("/settings");
    } catch (error) {
      setSaveError(getApiErrorMessage(error));
    }
  };

  const saveDisabled = isProfileSaveDisabled(isDirty, pendingAvatar !== null, {
    mutation,
    avatarMutation,
  });

  const avatarSrc = getAvatarSrc(pendingAvatar, user?.avatar);

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mx-auto flex w-full max-w-md flex-col gap-6 p-6"
      >
        <ProfileAvatarField
          name={user?.name}
          email={user?.email}
          src={avatarSrc}
          fileError={fileError}
          onFileSelected={handleFileSelected}
        />

        <FormField
          label="Name"
          name="name"
          type="text"
          autoComplete="name"
          registration={register("name")}
          error={errors.name}
        />

        <ProfileEmailField email={user?.email} />

        <ProfileStatusMessages
          mutation={mutation}
          avatarMutation={avatarMutation}
          saveError={saveError}
        />

        <ProfileSubmitButton
          mutation={mutation}
          avatarMutation={avatarMutation}
          disabled={saveDisabled}
        />
      </form>

      {cropImageSrc && (
        <AvatarCropDialog
          imageSrc={cropImageSrc}
          onClose={() => {
            URL.revokeObjectURL(cropImageSrc);
            setCropImageSrc(null);
          }}
          onConfirm={handleCropConfirm}
        />
      )}
    </>
  );
}
