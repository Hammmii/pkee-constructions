import { Buffer } from "node:buffer";
import { fileTypeFromBuffer } from "file-type";
import { INTAKE_ATTACHMENT_RULES, isAcceptedIntakeFile } from "./intake-file-policy";

export const INVALID_INTAKE_FILES_MESSAGE =
  "Choose up to five PNG, JPEG, WebP, AVIF, or PDF files. Each file can be up to 10 MB.";

export async function verifyIntakeFileBytes(data: Uint8Array, mimeType: string) {
  const detected = await fileTypeFromBuffer(data).catch(() => undefined);
  if (
    !isAcceptedIntakeFile({ type: mimeType, size: data.byteLength }) ||
    detected?.mime !== mimeType
  ) {
    throw new TypeError("Intake file type does not match");
  }
}

export async function prepareIntakeFiles(files: File[]) {
  if (
    files.length > INTAKE_ATTACHMENT_RULES.maxFiles ||
    files.some((file) => !isAcceptedIntakeFile(file))
  ) {
    return null;
  }
  try {
    return await Promise.all(
      files.map(async (file) => {
        const data = Buffer.from(await file.arrayBuffer());
        await verifyIntakeFileBytes(data, file.type);
        return { data, name: file.name || "attachment", mimetype: file.type, size: file.size };
      }),
    );
  } catch {
    return null;
  }
}
