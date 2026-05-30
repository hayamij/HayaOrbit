import { handleError, ok } from "@/lib/http";
import { resetDemoData } from "@/lib/db";

export async function POST() {
  try {
    return ok(resetDemoData());
  } catch (error) {
    return handleError(error);
  }
}
