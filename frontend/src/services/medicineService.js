const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/medicines"
).replace(/\/+$/, "");

export const analyzeMedicine = async (images) => {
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