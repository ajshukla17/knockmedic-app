// src/services/api.js

const API_BASE_URL = "http://192.168.29.101:5000";

export const syncUserWithBackend = async (token, profile = {}) => {
  const res = await fetch(`${API_BASE_URL}/api/users/sync`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to sync user");
  }

  return data.data;
};