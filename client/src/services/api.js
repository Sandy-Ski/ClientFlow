
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Access token exists only in memory.
let accessToken = null;

// Shared promise prevents simultaneous refresh requests.
let refreshPromise = null;

// Authentication endpoints that must not trigger automatic refresh.
const excludedRefreshEndpoints = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/logout-all',
];

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
};

// Parse API responses safely.
const parseResponse = async (response) => {
  if (response.status === 204) {
    return null;
  }

  return response.json().catch(() => null);
};

// Refresh the access token using the HttpOnly cookie.
const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/refresh`,
          {
            method: 'POST',
            credentials: 'include',
          }
        );

        const data = await parseResponse(response);

        if (!response.ok || !data?.accessToken) {
          clearAccessToken();
          return null;
        }

        setAccessToken(data.accessToken);

        return data.accessToken;
      } catch {
        clearAccessToken();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
};

// Send an API request with the current access token.
const sendRequest = async (endpoint, options = {}) => {
  const headers = {
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
    body:
      options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });
};

export const apiRequest = async (endpoint, options = {}) => {
  let response = await sendRequest(endpoint, options);

  const shouldAttemptRefresh =
    response.status === 401 &&
    !excludedRefreshEndpoints.includes(endpoint);

  if (shouldAttemptRefresh) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      response = await sendRequest(endpoint, options);
    } else {
      clearAccessToken();
    }
  }

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`
    );
  }

  return data;
};
