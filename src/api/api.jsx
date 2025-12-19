const BASE_URL = "http://localhost:8080";

export function authFetch(url, options = {}) {
  // 1. Get the pre-encoded "Basic ..." string we saved during login
  const auth = localStorage.getItem("auth");

  const headers = { ...options.headers };

  // 2. Logic for Content-Type
  // If it's FormData (like file uploads), we MUST NOT set Content-Type manually
  // so the browser can append the boundary string automatically.
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  // 3. Apply the Authorization header if the user is logged in
  if (auth) {
    headers.Authorization = auth;
  }

  return fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    credentials: "include", 
  }).then(response => {
    // Optional: Handle 401 globally
    if (response.status === 401) {
      console.warn("Session expired or unauthorized");
      // localStorage.clear(); // Uncomment to force logout on 401
      // window.location.href = "/login";
    }
    return response;
  });
}