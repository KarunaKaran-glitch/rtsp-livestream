const API_BASE_URL = "http://localhost:5000";

export async function fetchOverlays() {
  const res = await fetch(`${API_BASE_URL}/overlays`);
  if (!res.ok) throw new Error("Failed to fetch overlays");
  return res.json();
}

export async function createOverlay(payload) {
  const res = await fetch(`${API_BASE_URL}/overlays`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create overlay");
  return res.json();
}

export async function updateOverlay(id, payload) {
  const res = await fetch(`${API_BASE_URL}/overlays/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update overlay");
  return res.json();
}

export async function deleteOverlay(id) {
  const res = await fetch(`${API_BASE_URL}/overlays/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete overlay");
  return res.json();
}
