import api from "./api"

export async function getMyAnnouncements() {
    const token = localStorage.getItem("token");

    const response = await fetch(`${api}/dashboard/announcements`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch announcements");
    }

    return data.announcements;
}