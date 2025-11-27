// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Store token in localStorage
function setAuthToken(token) {
  localStorage.setItem('authToken', token);
}

function getAuthToken() {
  return localStorage.getItem('authToken');
}

function removeAuthToken() {
  localStorage.removeItem('authToken');
}

// API call helper
async function apiCall(endpoint, method = 'GET', data = null) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const result = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        // Clear token but do not redirect (login page removed for demo)
        removeAuthToken();
      }
      throw new Error(result.message || 'API Error');
    }

    return result;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth APIs
const authAPI = {
  register: (username, email, password) => 
    apiCall('/auth/register', 'POST', { username, email, password }),
  
  login: (email, password) => 
    apiCall('/auth/login', 'POST', { email, password }),
  
  getCurrentUser: () => 
    apiCall('/auth/me', 'GET')
};

// Expense APIs
const expenseAPI = {
  addExpense: (amount, category, mood, note) =>
    apiCall('/expenses', 'POST', { amount, category, mood, note }),
  
  getTodayExpenses: () =>
    apiCall('/expenses/today', 'GET'),
  
  getAllExpenses: () =>
    apiCall('/expenses', 'GET'),
  
  deleteExpense: (id) =>
    apiCall(`/expenses/${id}`, 'DELETE')
};

// User APIs
const userAPI = {
  getProfile: () =>
    apiCall('/user/profile', 'GET'),
  
  updateSettings: (settings) =>
    apiCall('/user/settings', 'PUT', settings),
  
  resetData: () =>
    apiCall('/user/reset', 'POST')
};

// Goal APIs
const goalAPI = {
  getGoal: () =>
    apiCall('/goals', 'GET'),
  
  updateGoal: (name, target) =>
    apiCall('/goals', 'PUT', { name, target })
};

// Trading APIs
const tradingAPI = {
  getAccount: () =>
    apiCall('/trading/account', 'GET'),
  
  buyStock: (symbol, quantity, price) =>
    apiCall('/trading/buy', 'POST', { symbol, quantity, price }),
  
  sellStock: (symbol, quantity, price) =>
    apiCall('/trading/sell', 'POST', { symbol, quantity, price })
};
