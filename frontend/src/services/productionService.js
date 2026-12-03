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
  if (!response.ok) throw new Error(data.message || "Production request failed");
  return data;
}

export async function getMyProductions() {
  const data = await request(`/productions/my`);
  return data.productions;
}

export async function getProductionById(productionId) {
  return request(`/productions/${productionId}`);
}

export async function createProduction(productionData) {
  return request(`/productions`, {
    method: "POST",
    body: JSON.stringify(productionData),
  });
}

export async function updateProduction(productionId, productionData) {
  return request(`/productions/${productionId}`, {
    method: "PATCH",
    body: JSON.stringify(productionData),
  });
}

export async function deleteProduction(productionId) {
  return request(`/productions/${productionId}`, {
    method: "DELETE",
  });
}

export async function getProductionMembers(productionId) {
  const data = await request(`/productions/${productionId}/members`);
  return data.members;
}

export async function addProductionMember(productionId, memberData) {
  return request(`/productions/${productionId}/members`, {
    method: "POST",
    body: JSON.stringify(memberData),
  });
}

export async function updateMemberRole(productionId, memberId, role) {
  return request(`/productions/${productionId}/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function removeProductionMember(productionId, memberId) {
  return request(`/productions/${productionId}/members/${memberId}`, {
    method: "DELETE",
  });
}
