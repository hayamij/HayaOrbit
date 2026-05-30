import { AppSettings, Card, Group, Snapshot } from "@/types/models";

interface ApiResult<T> {
  data: T;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const parsed = (await response.json()) as { error?: string };
      if (parsed.error) {
        message = parsed.error;
      }
    } catch {
      // no-op
    }
    throw new Error(message);
  }

  const json = (await response.json()) as ApiResult<T>;
  return json.data;
}

export const apiClient = {
  getSnapshot: () => request<Snapshot>("/api/snapshot"),
  createGroup: (payload: { name: string; description: string | null; colorToken: string; iconToken?: string }) =>
    request<Group>("/api/groups", { method: "POST", body: JSON.stringify(payload) }),
  updateGroup: (id: string, payload: Partial<Pick<Group, "name" | "description" | "colorToken" | "iconToken">>) =>
    request<Group>(`/api/groups/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteGroup: (id: string) => request<{ deleted: boolean }>(`/api/groups/${id}`, { method: "DELETE" }),
  createCard: (payload: Omit<Card, "id" | "createdAt" | "updatedAt">) =>
    request<Card>("/api/cards", { method: "POST", body: JSON.stringify(payload) }),
  updateCard: (id: string, payload: Partial<Omit<Card, "id" | "createdAt" | "updatedAt">>) =>
    request<Card>(`/api/cards/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteCard: (id: string) => request<{ deleted: boolean }>(`/api/cards/${id}`, { method: "DELETE" }),
  checkInCard: (cardId: string) =>
    request<Card>("/api/cards/checkin", { method: "POST", body: JSON.stringify({ cardId }) }),
  bulkCheckIn: (cardIds: string[]) =>
    request<Card[]>("/api/cards/bulk-checkin", { method: "POST", body: JSON.stringify({ cardIds }) }),
  updateSettings: (payload: Partial<AppSettings>) =>
    request<AppSettings>("/api/settings", { method: "PATCH", body: JSON.stringify(payload) }),
  resetDemoData: () => request<Snapshot>("/api/reset-demo", { method: "POST" }),
};
