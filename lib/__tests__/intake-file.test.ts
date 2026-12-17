import { Buffer } from "node:buffer";
import { describe, expect, it } from "vitest";
import { prepareIntakeFiles } from "@/lib/intake-file";

const pixel = Uint8Array.from(
  Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  ),
);

describe("intake attachments", () => {
  it("keeps correctly labeled image files and allows requests without files", async () => {
    const file = new File([pixel], "room.png", { type: "image/png" });
    await expect(prepareIntakeFiles([file])).resolves.toMatchObject([
      { name: "room.png", mimetype: "image/png", size: pixel.byteLength },
    ]);
    await expect(prepareIntakeFiles([])).resolves.toEqual([]);
  });

  it("rejects the entire batch when a file's bytes disagree with its label", async () => {
    const valid = new File([pixel], "room.png", { type: "image/png" });
    const mislabeled = new File([pixel], "drawing.pdf", { type: "application/pdf" });
    await expect(prepareIntakeFiles([valid, mislabeled])).resolves.toBeNull();
  });

  it("rejects types outside the allowlist and rejects excess file count", async () => {
    const unsupported = new File(["fixture"], "drawing.svg", { type: "image/svg+xml" });
    const valid = new File([pixel], "room.png", { type: "image/png" });
    await expect(prepareIntakeFiles([unsupported])).resolves.toBeNull();
    await expect(prepareIntakeFiles(Array.from({ length: 6 }, () => valid))).resolves.toBeNull();
  });
});
