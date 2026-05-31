import { deleteCard, updateCard } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/http";
import { cardUpdateSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const payload = cardUpdateSchema.parse({ ...(await request.json()), id });
    const card = updateCard(id, payload);
    if (!card) {
      return fail("Card not found", 404);
    }
    return ok(card);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    return ok({ deleted: deleteCard(id) });
  } catch (error) {
    return handleError(error);
  }
}
