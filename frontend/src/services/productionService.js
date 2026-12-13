import api from "./api";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.headers || {}),
  };
  const response = await fetch(`${api}${path}`, {
    ...options,
    headers,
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
  const formData = new FormData();
  formData.append("title", productionData.title);
  formData.append("description", productionData.description);
  formData.append("level", productionData.level);
  formData.append("academicSession", productionData.academicSession);
  formData.append("startDate", productionData.startDate);
  formData.append("endDate", productionData.endDate);
  if (productionData.coverImage) {
    formData.append("coverImage", productionData.coverImage);
  }

  return request(`/productions`, {
    method: "POST",
    body: formData,
  });
}

export async function updateProduction(productionId, productionData) {
  const formData = new FormData();
  if (productionData.title !== undefined) formData.append("title", productionData.title);
  if (productionData.description !== undefined) formData.append("description", productionData.description);
  if (productionData.level !== undefined) formData.append("level", productionData.level);
  if (productionData.academicSession !== undefined) formData.append("academicSession", productionData.academicSession);
  if (productionData.startDate !== undefined) formData.append("startDate", productionData.startDate);
  if (productionData.endDate !== undefined) formData.append("endDate", productionData.endDate);
  if (productionData.status !== undefined) formData.append("status", productionData.status);
  if (productionData.coverImage) {
    formData.append("coverImage", productionData.coverImage);
  }

  return request(`/productions/${productionId}`, {
    method: "PATCH",
    body: formData,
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
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function updateMemberRole(productionId, memberId, role) {
  return request(`/productions/${productionId}/members/${memberId}`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function removeProductionMember(productionId, memberId) {
  return request(`/productions/${productionId}/members/${memberId}`, {
    method: "DELETE",
  });
}
