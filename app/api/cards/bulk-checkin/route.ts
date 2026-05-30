import { bulkCheckIn } from "@/lib/db";
import { handleError, ok } from "@/lib/http";
import { bulkCheckinSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = bulkCheckinSchema.parse(await request.json());
    return ok(bulkCheckIn(payload.cardIds));
  } catch (error) {
    return handleError(error);
  }
}
