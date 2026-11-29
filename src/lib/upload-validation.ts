import { InputError } from "./business-domain";
export const MAX_FILE_BYTES = 3 * 1024 * 1024;
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
export const MAX_FILES = 3;
export function validateUpload(
  name: string,
  type: string,
  bytes: Uint8Array,
): "jpg" | "png" | "pdf" {
  if (!bytes.length || bytes.length > MAX_FILE_BYTES)
    throw new InputError("Each file must be between 1 byte and 3 MB.");
  if (name.length > 150 || /[\u0000-\u001f]/.test(name))
    throw new InputError("Rename the attachment and try again.");
  const jpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v);
  const pdf = new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  if (jpg && type === "image/jpeg" && /\.jpe?g$/i.test(name)) return "jpg";
  if (png && type === "image/png" && /\.png$/i.test(name)) return "png";
  if (pdf && type === "application/pdf" && /\.pdf$/i.test(name)) return "pdf";
  throw new InputError(
    "Use a genuine JPG, PNG or PDF file with a matching extension.",
  );
}
