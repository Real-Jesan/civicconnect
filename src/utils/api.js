export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const getStoredToken = () => localStorage.getItem("civicToken");

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("civicCurrentUser") || "null");
  } catch {
    return null;
  }
};

export const saveAuthSession = (token, user) => {
  localStorage.setItem("civicToken", token);
  localStorage.setItem("civicCurrentUser", JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem("civicToken");
  localStorage.removeItem("civicCurrentUser");
};

export const apiRequest = async (endpoint, options = {}) => {
  const token = getStoredToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
};

export const uploadWithProgress = (
  endpoint,
  formData,
  onProgress,
  method = "POST"
) => {
  return new Promise((resolve, reject) => {
    const token = getStoredToken();
    const xhr = new XMLHttpRequest();

    xhr.open(method, `${API_BASE_URL}${endpoint}`);
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function") {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch {
        data = {};
      }

      if (xhr.status >= 200 && xhr.status < 300 && data.success !== false) {
        resolve(data);
      } else {
        reject(new Error(data.message || "Upload failed. Please try again."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error. Please check your connection and backend server."));
    };

    xhr.send(formData);
  });
};