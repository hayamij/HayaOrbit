import { createCard, listCards } from "@/lib/db";
import { handleError, ok } from "@/lib/http";
import { cardCreateSchema } from "@/lib/validation";

export async function GET() {
  try {
    return ok(listCards());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = cardCreateSchema.parse(await request.json());
    const card = createCard({
      title: payload.title,
      url: payload.url,
      description: payload.description,
      groupId: payload.groupId,
      colorToken: payload.colorToken,
      priority: payload.priority,
      frequencyHours: payload.frequencyHours,
      tags: payload.tags,
      enabled: payload.enabled,
      lastCheckedAt: payload.lastCheckedAt ?? null,
    });
    return ok(card, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
