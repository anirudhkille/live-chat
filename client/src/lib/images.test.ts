import { describe, expect, it } from "vitest";

import {
  IMAGE_SIZE_ERROR,
  IMAGE_TYPE_ERROR,
  IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  validateImageFile,
} from "./images";

const image = (type: string, size = 1024) => ({ type, size }) as File;

describe("validateImageFile", () => {
  it("accepts supported image types within the size limit", () => {
    for (const type of IMAGE_TYPES) {
      expect(validateImageFile(image(type))).toBeNull();
    }
    expect(validateImageFile(image("image/png", MAX_IMAGE_SIZE))).toBeNull();
  });

  it("rejects unsupported types before checking size", () => {
    expect(validateImageFile(image("image/gif", MAX_IMAGE_SIZE + 1))).toBe(
      IMAGE_TYPE_ERROR
    );
  });

  it("rejects images larger than the limit", () => {
    expect(validateImageFile(image("image/webp", MAX_IMAGE_SIZE + 1))).toBe(
      IMAGE_SIZE_ERROR
    );
    expect(validateImageFile(image("image/png", 5), 4)).toBe(IMAGE_SIZE_ERROR);
  });
});
