import { checkInCard } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/http";
import { checkinSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const payload = checkinSchema.parse(await request.json());
    const card = checkInCard(payload.cardId);
    if (!card) {
      return fail("Card not found", 404);
    }
    return ok(card);
  } catch (error) {
    return handleError(error);
  }
}
