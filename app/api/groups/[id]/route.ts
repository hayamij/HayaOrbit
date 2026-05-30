import { deleteGroup, updateGroup } from "@/lib/db";
import { fail, handleError, ok } from "@/lib/http";
import { groupUpdateSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const payload = groupUpdateSchema.parse({ ...(await request.json()), id });
    const group = updateGroup(id, payload);

    if (!group) {
      return fail("Group not found", 404);
    }
    return ok(group);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const result = deleteGroup(id);
    if (!result.ok) {
      return fail(result.reason ?? "Failed to delete group", 400);
    }
    return ok({ deleted: true });
  } catch (error) {
    return handleError(error);
  }
}
