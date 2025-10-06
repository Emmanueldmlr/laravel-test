import { ref } from "vue";
import { apiService } from "../services/apiService";

// Reactive state
const balance = ref(0);
const transactions = ref([]);
const loadingTransactions = ref(false);
const loading = ref(false);

// Form data
const transferForm = ref({
  receiver_id: "",
  amount: "",
});

// Methods
const loadTransactions = async () => {
  loadingTransactions.value = true;

  try {
    const response = await apiService.getTransactions();

    if (response.data.success) {
      balance.value = response.data.data.balance;
      transactions.value = response.data.data.transactions;
    }
  } catch (error) {
    console.error("Failed to load transactions:", error);
  } finally {
    loadingTransactions.value = false;
  }
};

const sendMoney = async () => {
  loading.value = true;

  try {
    const response = await apiService.createTransaction({
      receiver_id: parseInt(transferForm.value.receiver_id),
      amount: parseFloat(transferForm.value.amount),
    });

    if (response.data.success) {
      // Update balance
      balance.value = response.data.data.sender_balance;

      // Add new transaction to the list
      transactions.value.unshift(response.data.data.transaction);

      // Clear form
      transferForm.value = {
        receiver_id: "",
        amount: "",
      };

      return { success: true, data: response.data.data };
    } else {
      throw new Error(response.data.message || "Transfer failed");
    }
  } catch (error) {
    throw error;
  } finally {
    loading.value = false;
  }
};

const calculateTotal = () => {
  const amount = parseFloat(transferForm.value.amount) || 0;
  const commission = amount * 0.015; // 1.5% commission
  return amount + commission;
};

const addTransaction = (transaction) => {
  // Check if transaction already exists
  const exists = transactions.value.find((t) => t.id === transaction.id);
  if (!exists) {
    transactions.value.unshift(transaction);
  }
};

const updateBalance = (newBalance) => {
  balance.value = newBalance;
};

export function useTransactions() {
  return {
    // State
    balance,
    transactions,
    loadingTransactions,
    loading,
    transferForm,

    // Methods
    loadTransactions,
    sendMoney,
    calculateTotal,
    addTransaction,
    updateBalance,
  };
}
