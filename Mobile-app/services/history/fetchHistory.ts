import { getToken } from "@/utils/user";
// eslint-disable-next-line import/no-unresolved
import { BACKEND_URL } from "@env";

const HISTORY_URL = `${BACKEND_URL}/history`;
export async function fetchHistory(userId: string) {
  const token = await getToken();
  const response = await fetch(`${HISTORY_URL}/${userId} `, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }
  return response.json();
}
