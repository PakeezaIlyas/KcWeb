import { HttpError, ok, requireApi, route } from "@/lib/api";
import { storeImage } from "@/lib/upload";

export const POST = route(async (req: Request) => {
  await requireApi(req, "dashboard");
  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) throw new HttpError(400, "No files received");
  if (files.length > 30) throw new HttpError(400, "Upload at most 30 images at a time");
  const urls: string[] = [];
  for (const f of files) urls.push(await storeImage(f));
  return ok({ urls });
});
