import api from "./api";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${api}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Rehearsal request failed");
  return data;
}

export function getProductionRehearsals(productionId) {
  return request(`/productions/${productionId}/rehearsals`);
}

export function getRehearsal(productionId, rehearsalId) {
  return request(`/productions/${productionId}/rehearsals/${rehearsalId}`);
}

export function createRehearsal(productionId, rehearsalData) {
  return request(`/productions/${productionId}/rehearsals`, {
    method: "POST",
    body: JSON.stringify(rehearsalData),
  });
}

export function updateRehearsal(productionId, rehearsalId, rehearsalData) {
  return request(`/productions/${productionId}/rehearsals/${rehearsalId}`, {
    method: "PATCH",
    body: JSON.stringify(rehearsalData),
  });
}

export function deleteRehearsal(productionId, rehearsalId) {
  return request(`/productions/${productionId}/rehearsals/${rehearsalId}`, {
    method: "DELETE",
  });
}

export function getMyRehearsalCount() {
  return request(`/dashboard/rehearsal-count`);
}

export function getMyUpcomingRehearsalsCount() {
  return request(`/dashboard/upcoming-rehearsals-count`);
}

export function getMyAttendanceRate() {
  return request(`/dashboard/attendance-rate`);
}
