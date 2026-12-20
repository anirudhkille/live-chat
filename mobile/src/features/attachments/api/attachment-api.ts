import { api } from "@/lib/api";
import { uploadFileToPresignedUrl } from "@/lib/upload";
import type { ApiResponse, Attachment } from "@/types/api";

export type AttachmentUploadUrlInput = {
  contentType: string;
  fileName: string;
  fileSize: number;
};

export type AttachmentConfirmInput = AttachmentUploadUrlInput & {
  key: string;
  width?: number;
  height?: number;
  duration?: string;
};

export type AttachmentUploadInput = AttachmentUploadUrlInput & {
  uri: string;
  width?: number;
  height?: number;
  duration?: string;
};

export const attachmentApi = {
  getUploadUrl: async (input: AttachmentUploadUrlInput) => {
    const { data } = await api.post<
      ApiResponse<{ uploadUrl: string; key: string }>
    >(`/attachment/upload-url`, input);
    return data.data;
  },
  confirm: async (input: AttachmentConfirmInput) => {
    const { data } = await api.post<ApiResponse<Attachment>>(
      `/attachment`,
      input,
    );
    return data.data;
  },
  upload: async (input: AttachmentUploadInput): Promise<Attachment> => {
    const { uri, contentType, fileName, fileSize, width, height, duration } =
      input;

    const { uploadUrl, key } = await attachmentApi.getUploadUrl({
      contentType,
      fileName,
      fileSize,
    });

    await uploadFileToPresignedUrl(uri, uploadUrl, contentType);

    return attachmentApi.confirm({
      key,
      contentType,
      fileName,
      fileSize,
      width,
      height,
      duration,
    });
  },
};
