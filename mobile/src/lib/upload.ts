import { File, UploadType } from "expo-file-system";

export async function uploadFileToPresignedUrl(
  uri: string,
  uploadUrl: string,
  contentType: string,
): Promise<void> {
  const file = new File(uri);
  const result = await file.upload(uploadUrl, {
    httpMethod: "PUT",
    uploadType: UploadType.BINARY_CONTENT,
    mimeType: contentType,
    headers: { "Content-Type": contentType },
  });

  if (result.status < 200 || result.status >= 300) {
    throw new Error(`Upload failed with status ${result.status}`);
  }
}
