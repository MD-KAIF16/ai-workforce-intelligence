/**
 * API client for FastAPI backend.
 * Handles authentication headers, error handling, and response parsing.
 */

import { API_BASE_URL } from "./utils";

interface FetchOptions extends RequestInit {
  token?: string;
}

class APIError extends Error {
  status: number;
  data: unknown;
  
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "APIError";
    this.status = status;
    this.data = data;
  }
}

async function fetchAPI<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, ...fetchOptions } = options;
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers || {}),
  };
  
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new APIError(
      errorData?.detail || `API Error: ${response.status}`,
      response.status,
      errorData
    );
  }
  
  return response.json();
}

// ---- API Methods ----

export const api = {
  // Auth
  login: (email: string, password: string) =>
    fetchAPI<{ access_token: string; token_type: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  // Dashboard
  getDashboard: (token: string) =>
    fetchAPI("/api/dashboard", { token }),

  // Employees
  getEmployees: (token: string, params?: { page?: number; per_page?: number; department?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.per_page) searchParams.set("per_page", params.per_page.toString());
    if (params?.department) searchParams.set("department", params.department);
    if (params?.search) searchParams.set("search", params.search);
    const qs = searchParams.toString();
    return fetchAPI(`/api/employees${qs ? `?${qs}` : ""}`, { token });
  },

  getEmployee: (token: string, id: string) =>
    fetchAPI(`/api/employees/${id}`, { token }),

  // Departments
  getDepartments: (token: string) =>
    fetchAPI("/api/departments", { token }),

  // Prompts
  getPrompts: (token: string) =>
    fetchAPI("/api/prompts", { token }),

  // Models
  getModels: (token: string) =>
    fetchAPI("/api/models", { token }),

  // Waste
  getWaste: (token: string) =>
    fetchAPI("/api/waste", { token }),

  // Adoption
  getAdoption: (token: string) =>
    fetchAPI("/api/adoption", { token }),

  // Predictions
  getPredictions: (token: string) =>
    fetchAPI("/api/predictions", { token }),

  getPrediction: (token: string, employeeId: string) =>
    fetchAPI(`/api/predictions/${employeeId}`, { token }),

  // ROI
  getROI: (token: string) =>
    fetchAPI("/api/roi", { token }),

  // Reports
  getReport: (token: string) =>
    fetch(`${API_BASE_URL}/api/reports/executive`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export { APIError };
export default api;
