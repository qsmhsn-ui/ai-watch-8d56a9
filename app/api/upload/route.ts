import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Universal file upload endpoint shipped by the moonshift saas-starter.
 *
 * Generated apps that need to accept a `<input type="file">` from the user
 * (audio clips, photos, document uploads, etc.) MUST upload the File to
 * this endpoint FIRST, then include the returned `url` in the resource
 * POST under whatever field the entity schema declares (filePath,
 * photoUrl, audioUrl, etc.). Going straight from `<File>` to
 * `JSON.stringify({ file })` will lose the bytes and 400 the resource
 * POST with a "filePath: Required" Zod error.
 *
 * Storage strategy:
 *   1. If BLOB_READ_WRITE_TOKEN is set (Vercel Blob enabled on the
 *      project), persist to Vercel Blob and return its public URL.
 *      Loaded dynamically so the dep is optional.
 *   2. Else, base64-encode the file into a data URL (`data:<mime>;
 *      base64,...`) and return that as `url`. Works universally with
 *      zero infra, capped at 10MB to stop runaway request bodies.
 *
 * Both strategies expose the same response shape: `{ url, size, type,
 * name }`. The agent never needs to branch - just `await
 * fetch('/api/upload', { method:'POST', body: formData })`, read
 * `data.url`, and store/forward it.
 */

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB hard cap

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch (err) {
    return NextResponse.json(
      { error: "expected multipart/form-data with a 'file' field", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "file: Required", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `file exceeds ${MAX_BYTES} bytes`, code: "PAYLOAD_TOO_LARGE" },
      { status: 413 },
    );
  }

  // Base64 data URL strategy - universal, zero infra. Works without any
  // user setup. Vercel Blob path was previously available behind a dynamic
  // `await import("@vercel/blob")` guard but caused tsc to fail on apps
  // that didn't install the package (no module resolution at compile time
  // even with @ts-expect-error). Pure base64 keeps the build green.
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  const base64 = btoa(binary);
  const mime = file.type || "application/octet-stream";
  const url = `data:${mime};base64,${base64}`;

  return NextResponse.json({
    url,
    size: file.size,
    type: mime,
    name: file.name});
}
