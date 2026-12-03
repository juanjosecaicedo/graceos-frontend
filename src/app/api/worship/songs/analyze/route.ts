import { NextRequest } from "next/server";
import { handleProxyError } from "@/lib/api/route-error";
import { forwardMultipart } from "@/lib/api/forward-multipart";

/** Pasted text or a .txt/.pdf file, read by Laravel's smart importer without saving. */
export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const forwardForm = new FormData();
    for (const [name, value] of form.entries()) {
      if (value instanceof File) forwardForm.append(name, value, value.name);
      else forwardForm.append(name, value);
    }
    return await forwardMultipart("/worship/songs/analyze", forwardForm);
  } catch (error) {
    return handleProxyError(error);
  }
}
