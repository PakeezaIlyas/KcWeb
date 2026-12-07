import { checkOrigin, ok, route } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export const POST = route(async (req: Request) => {
  checkOrigin(req);
  await destroySession();
  return ok();
});
