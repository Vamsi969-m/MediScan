const API_URL = (
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV ? "http://localhost:5000/api/medicines" : "")
).replace(/\/+$/, "");

export const analyzeMedicine = async (images) => {
  if (!API_URL) {
    throw new Error(
      "VITE_API_URL is not configured. Set it to the deployed backend API base URL."
    );
  }

  const formData = new FormData();

  images.forEach((image) => {
    formData.append("image", image);
  });

  try {
    const response = await fetch(`${API_URL}/analyze`, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Medicine analysis failed.");
    }

    return result;
  } catch (error) {
    console.error("Medicine API Error:", error);
    throw error;
  }
};