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
  if (!response.ok) throw new Error(data.message || "Announcement request failed");
  return data;
}

export function getProductionAnnouncements(productionId) {
  return request(`/productions/${productionId}/announcements`);
}

export function getMyAnnouncements() {
  return request(`/dashboard/announcements`);
}

export function getAnnouncementById(productionId, announcementId) {
  return request(`/productions/${productionId}/announcements/${announcementId}`);
}

export function createAnnouncement(productionId, announcementData) {
  return request(`/productions/${productionId}/announcements`, {
    method: "POST",
    body: JSON.stringify(announcementData),
  });
}

export function updateAnnouncement(productionId, announcementId, announcementData) {
  return request(`/productions/${productionId}/announcements/${announcementId}`, {
    method: "PATCH",
    body: JSON.stringify(announcementData),
  });
}

export function deleteAnnouncement(productionId, announcementId) {
  return request(`/productions/${productionId}/announcements/${announcementId}`, {
    method: "DELETE",
  });
}
