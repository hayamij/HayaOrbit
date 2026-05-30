import { getSettings, updateSettings } from "@/lib/db";
import { handleError, ok } from "@/lib/http";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  try {
    return ok(getSettings());
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const payload = settingsSchema.partial().parse(await request.json());
    return ok(updateSettings(payload));
  } catch (error) {
    return handleError(error);
  }
}
