import { ref, computed } from "vue";
import { apiService } from "../services/apiService";

// Reactive state
const isAuthenticated = ref(false);
const user = ref(null);
const token = ref(localStorage.getItem("token"));
const loading = ref(false);
const message = ref("");
const messageType = ref("");

// Form data
const loginForm = ref({
  email: "",
  password: "",
});

const registerForm = ref({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  initial_balance: 0,
});

// Initialize authentication state
if (token.value) {
  apiService.setAuthToken(token.value);
  // Verify token by fetching user data
  apiService
    .getUser()
    .then((response) => {
      if (response.data.success) {
        user.value = response.data.data;
        isAuthenticated.value = true;
      } else {
        logout();
      }
    })
    .catch(() => {
      logout();
    });
}

// Methods
const login = async () => {
  loading.value = true;
  message.value = "";

  try {
    const response = await apiService.login(loginForm.value);

    if (response.data.success) {
      token.value = response.data.data.token;
      user.value = response.data.data.user;
      isAuthenticated.value = true;

      localStorage.setItem("token", token.value);
      apiService.setAuthToken(token.value);

      message.value = "Login successful!";
      messageType.value = "success";

      // Clear form
      loginForm.value = {
        email: "",
        password: "",
      };
    } else {
      message.value = response.data.message || "Login failed";
      messageType.value = "error";
    }
  } catch (error) {
    message.value = error.response?.data?.message || "Login failed";
    messageType.value = "error";
  } finally {
    loading.value = false;
  }
};

const register = async () => {
  loading.value = true;
  message.value = "";

  try {
    const response = await apiService.register(registerForm.value);

    if (response.data.success) {
      token.value = response.data.data.token;
      user.value = response.data.data.user;
      isAuthenticated.value = true;

      localStorage.setItem("token", token.value);
      apiService.setAuthToken(token.value);

      message.value = "Registration successful!";
      messageType.value = "success";

      // Clear form
      registerForm.value = {
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        initial_balance: 0,
      };
    } else {
      message.value = response.data.message || "Registration failed";
      messageType.value = "error";
    }
  } catch (error) {
    message.value = error.response?.data?.message || "Registration failed";
    messageType.value = "error";
  } finally {
    loading.value = false;
  }
};

const logout = () => {
  token.value = null;
  user.value = null;
  isAuthenticated.value = false;

  localStorage.removeItem("token");
  apiService.clearAuthToken();

  message.value = "Logged out successfully";
  messageType.value = "success";
};

const clearMessage = () => {
  message.value = "";
  messageType.value = "";
};

// Computed
const isLoggedIn = computed(() => isAuthenticated.value);

export function useAuth() {
  return {
    // State
    isAuthenticated,
    user,
    loading,
    message,
    messageType,
    loginForm,
    registerForm,

    // Methods
    login,
    register,
    logout,
    clearMessage,

    // Computed
    isLoggedIn,
  };
}
