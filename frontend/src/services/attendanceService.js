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
  if (!response.ok) throw new Error(data.message || "Attendance request failed");
  return data;
}

export function getProductionRehearsals(productionId) {
  return request(`/productions/${productionId}/rehearsals`);
}

export function getRehearsalAttendance(productionId, rehearsalId) {
  return request(`/productions/${productionId}/attendance/${rehearsalId}`);
}

export function getMyAttendance(productionId) {
  return request(`/productions/${productionId}/attendance/me`);
}

export function saveAttendance(productionId, rehearsalId, records) {
  return request(`/productions/${productionId}/attendance`, {
    method: "POST",
    body: JSON.stringify({ rehearsalId, records }),
  });
}

export function getMyUpcomingRehearsalsCount() {
  return request(`/dashboard/upcoming-rehearsals-count`);
}

export function getMyAttendanceRate() {
  return request(`/dashboard/attendance-rate`);
}
