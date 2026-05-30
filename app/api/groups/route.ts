import { createGroup, listGroups } from "@/lib/db";
import { handleError, ok } from "@/lib/http";
import { groupCreateSchema } from "@/lib/validation";

export async function GET() {
  try {
    return ok(listGroups());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = groupCreateSchema.parse(await request.json());
    return ok(createGroup(payload), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
