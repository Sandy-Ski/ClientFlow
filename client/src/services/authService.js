
import {
  apiRequest,
  setAccessToken,
  clearAccessToken,
} from './api';


// ==========================================
// LOGIN
// ==========================================

export const loginUser = async (credentials) => {
  const response = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });

  if (!response.accessToken) {
    throw new Error('Login succeeded, but no access token was returned.');
  }

  setAccessToken(response.accessToken);

  return response.user;
};


// ==========================================
// REGISTRATION
// ==========================================

export const registerUser = async (userData) => {
  const response = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: userData,
  });

  // Registration creates an account only.
  // It does not authenticate the user.
  return response.user;
};


export const verifyEmail = async (token) => {
  return apiRequest('/api/auth/verify-email', {
    method: 'POST',
    body: { token },
  });
};


// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPassword = async (email) => {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: { email: email.trim().toLowerCase() },
  });
};


// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPassword = async (token, newPassword) => {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: {
      token,
      newPassword,
    },
  });
};



// ==========================================
// CURRENT USER
// ==========================================

export const getCurrentUser = async () => {
  const response = await apiRequest('/api/auth/me');

  return response.user;
};


// ==========================================
// UPDATE PROFILE
// ==========================================

export const updateProfile = async (profileData) => {
  const response = await apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: profileData,
  });

  return response.user;
};


// ==========================================
// CHANGE PASSWORD
// ==========================================

export const changePassword = async (passwordData) => {
  return apiRequest('/api/auth/change-password', {
    method: 'PUT',
    body: passwordData,
  });
};


// ==========================================
// LOGOUT
// ==========================================

export const logoutUser = async () => {
  try {
    await apiRequest('/api/auth/logout', {
      method: 'POST',
    });
  } finally {
    clearAccessToken();
  }
};
