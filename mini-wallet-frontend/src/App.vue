<template>
  <div class="container">
    <div class="header">
      <h1>💰 Mini Wallet</h1>
      <p>Secure digital wallet for instant money transfers</p>
    </div>

    <!-- Authentication Section -->
    <div v-if="!isAuthenticated" class="auth-section">
      <div v-if="showLogin" class="auth-form">
        <h2>Welcome Back</h2>
        <form @submit.prevent="login">
          <div class="form-group">
            <label for="login-email">Email</label>
            <input
              id="login-email"
              v-model="loginForm.email"
              type="email"
              required
              placeholder="Enter your email"
            />
          </div>
          <div class="form-group">
            <label for="login-password">Password</label>
            <input
              id="login-password"
              v-model="loginForm.password"
              type="password"
              required
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" class="btn" :disabled="loading">
            <span v-if="loading" class="loading"></span>
            {{ loading ? "Signing in..." : "Sign In" }}
          </button>
        </form>
        <div class="auth-links">
          <p>
            Don't have an account?
            <a href="#" @click="showLogin = false">Sign up</a>
          </p>
        </div>
      </div>

      <div v-else class="auth-form">
        <h2>Create Account</h2>
        <form @submit.prevent="register">
          <div class="form-group">
            <label for="register-name">Full Name</label>
            <input
              id="register-name"
              v-model="registerForm.name"
              type="text"
              required
              placeholder="Enter your full name"
            />
          </div>
          <div class="form-group">
            <label for="register-email">Email</label>
            <input
              id="register-email"
              v-model="registerForm.email"
              type="email"
              required
              placeholder="Enter your email"
            />
          </div>
          <div class="form-group">
            <label for="register-password">Password</label>
            <input
              id="register-password"
              v-model="registerForm.password"
              type="password"
              required
              placeholder="Create a password"
            />
          </div>
          <div class="form-group">
            <label for="register-password-confirm">Confirm Password</label>
            <input
              id="register-password-confirm"
              v-model="registerForm.password_confirmation"
              type="password"
              required
              placeholder="Confirm your password"
            />
          </div>
          <div class="form-group">
            <label for="initial-balance">Initial Balance (Optional)</label>
            <input
              id="initial-balance"
              v-model="registerForm.initial_balance"
              type="number"
              min="0"
              max="10000"
              step="0.01"
              placeholder="0.00"
            />
          </div>
          <button type="submit" class="btn" :disabled="loading">
            <span v-if="loading" class="loading"></span>
            {{ loading ? "Creating account..." : "Create Account" }}
          </button>
        </form>
        <div class="auth-links">
          <p>
            Already have an account?
            <a href="#" @click="showLogin = true">Sign in</a>
          </p>
        </div>
      </div>
    </div>

    <!-- Main Wallet Interface -->
    <div v-else class="wallet-section">
      <!-- User Info and Logout -->
      <div class="user-info">
        <div>
          <h2>Welcome, {{ user.name }}!</h2>
          <p>{{ user.email }}</p>
        </div>
        <button @click="logout" class="btn btn-secondary">Logout</button>
      </div>

      <!-- Balance Display -->
      <div class="balance">
        <h3>Current Balance</h3>
        <div class="amount">${{ formatCurrency(balance) }}</div>
      </div>

      <!-- Transfer Form -->
      <div class="card">
        <h2>Send Money</h2>
        <form @submit.prevent="sendMoney">
          <div class="form-group">
            <label for="receiver-id">Recipient User ID</label>
            <input
              id="receiver-id"
              v-model="transferForm.receiver_id"
              type="number"
              required
              placeholder="Enter recipient's user ID"
            />
          </div>
          <div class="form-group">
            <label for="amount">Amount</label>
            <input
              id="amount"
              v-model="transferForm.amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="0.00"
            />
            <small style="color: #718096; margin-top: 4px; display: block">
              Commission: 1.5% (Total: ${{ formatCurrency(calculateTotal()) }})
            </small>
          </div>
          <button type="submit" class="btn" :disabled="loading || !canTransfer">
            <span v-if="loading" class="loading"></span>
            {{ loading ? "Processing..." : "Send Money" }}
          </button>
        </form>
      </div>

      <!-- Transaction History -->
      <div class="card">
        <h2>Transaction History</h2>
        <div
          v-if="loadingTransactions"
          style="text-align: center; padding: 20px"
        >
          <span class="loading"></span>
          <p style="margin-top: 10px">Loading transactions...</p>
        </div>
        <div
          v-else-if="transactions.length === 0"
          style="text-align: center; padding: 20px; color: #718096"
        >
          <p>No transactions yet</p>
        </div>
        <div v-else class="transaction-list">
          <div
            v-for="transaction in transactions"
            :key="transaction.id"
            class="transaction-item"
          >
            <div class="transaction-info">
              <div class="type" :class="getTransactionType(transaction)">
                {{
                  getTransactionType(transaction) === "sent"
                    ? "Sent to"
                    : "Received from"
                }}
                {{ getTransactionCounterpart(transaction).name }}
              </div>
              <div class="details">
                {{ formatDate(transaction.created_at) }}
                <span v-if="transaction.commission_fee > 0">
                  • Commission: ${{
                    formatCurrency(transaction.commission_fee)
                  }}
                </span>
              </div>
            </div>
            <div
              class="transaction-amount"
              :class="getTransactionType(transaction)"
            >
              {{ getTransactionType(transaction) === "sent" ? "-" : "+" }}${{
                formatCurrency(transaction.amount)
              }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Messages -->
    <div v-if="message" class="message" :class="messageType">
      {{ message }}
    </div>

    <!-- Real-time Notification -->
    <div v-if="notification" class="notification">
      {{ notification }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useAuth } from "./composables/useAuth";
import { useTransactions } from "./composables/useTransactions";
import { usePusher } from "./composables/usePusher";

// Auth composable
const {
  isAuthenticated,
  user,
  loginForm,
  registerForm,
  loading,
  message,
  messageType,
  login,
  register,
  logout,
  clearMessage,
} = useAuth();

// Transactions composable
const {
  balance,
  transactions,
  loadingTransactions,
  transferForm,
  sendMoney,
  loadTransactions,
  calculateTotal,
} = useTransactions();

// Pusher composable for real-time updates
const { notification, initializePusher } = usePusher();

// UI state
const showLogin = ref(true);

// Computed properties
const canTransfer = computed(() => {
  return (
    transferForm.value.amount > 0 &&
    transferForm.value.receiver_id > 0 &&
    calculateTotal() <= balance.value
  );
});

// Methods
const formatCurrency = (amount) => {
  return parseFloat(amount).toFixed(2);
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString();
};

const getTransactionType = (transaction) => {
  return transaction.sender_id === user.value?.id ? "sent" : "received";
};

const getTransactionCounterpart = (transaction) => {
  return transaction.sender_id === user.value?.id
    ? transaction.receiver
    : transaction.sender;
};

// Lifecycle
onMounted(() => {
  if (isAuthenticated.value) {
    loadTransactions();
    initializePusher(user.value.id);
  }
});

onUnmounted(() => {
  clearMessage();
});
</script>

<style scoped>
.user-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px;
  background: #f7fafc;
  border-radius: 12px;
}

.user-info h2 {
  margin: 0;
  color: #2d3748;
}

.user-info p {
  margin: 4px 0 0 0;
  color: #718096;
  font-size: 0.9rem;
}

.auth-section {
  max-width: 500px;
  margin: 0 auto;
}

.wallet-section {
  max-width: 100%;
}

.auth-form h2 {
  text-align: center;
  margin-bottom: 24px;
  color: #2d3748;
}

.form-group small {
  font-size: 0.8rem;
}
</style>
