import { getSnapshot } from "@/lib/db";
import { handleError, ok } from "@/lib/http";

export async function GET() {
  try {
    return ok(getSnapshot());
  } catch (error) {
    return handleError(error);
  }
}
