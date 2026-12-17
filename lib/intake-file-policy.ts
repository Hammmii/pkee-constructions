export const INTAKE_FILE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "application/pdf",
] as const;

export const INTAKE_ATTACHMENT_RULES = {
  maxFiles: 5,
  maxBytesPerFile: 10 * 1024 * 1024,
  accept: INTAKE_FILE_TYPES.join(","),
} as const;

export function isIntakeFileType(type: string): type is (typeof INTAKE_FILE_TYPES)[number] {
  return (INTAKE_FILE_TYPES as readonly string[]).includes(type);
}

export function isAcceptedIntakeFile({ type, size }: { type: string; size: number }) {
  return isIntakeFileType(type) && size > 0 && size <= INTAKE_ATTACHMENT_RULES.maxBytesPerFile;
}
