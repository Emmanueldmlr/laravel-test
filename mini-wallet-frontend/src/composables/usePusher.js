import { ref } from "vue";
import Pusher from "pusher-js";

// Reactive state
const notification = ref("");
const pusher = ref(null);
const channel = ref(null);

// Methods
const initializePusher = (userId) => {
  if (pusher.value) {
    pusher.value.disconnect();
  }

  // Initialize Pusher (you'll need to configure these with your actual Pusher credentials)
  pusher.value = new Pusher("your-app-key", {
    cluster: "mt1",
    encrypted: true,
    authEndpoint: "/api/broadcasting/auth",
    auth: {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    },
  });

  // Subscribe to user's private channel
  channel.value = pusher.value.subscribe(`private-user.${userId}`);

  // Listen for transaction completed events
  channel.value.bind("transaction.completed", (data) => {
    handleTransactionUpdate(data);
  });

  // Handle connection events
  pusher.value.connection.bind("connected", () => {
    console.log("Pusher connected");
  });

  pusher.value.connection.bind("disconnected", () => {
    console.log("Pusher disconnected");
  });

  pusher.value.connection.bind("error", (error) => {
    console.error("Pusher error:", error);
  });
};

const handleTransactionUpdate = (data) => {
  const { transaction, sender_balance, receiver_balance } = data;

  // Show notification
  if (transaction.sender_id === parseInt(localStorage.getItem("userId"))) {
    notification.value = `Money sent to ${transaction.receiver.name}`;
  } else {
    notification.value = `Received $${transaction.amount} from ${transaction.sender.name}`;
  }

  // Hide notification after 3 seconds
  setTimeout(() => {
    notification.value = "";
  }, 3000);

  // Update balance and transactions in the main app
  // This will be handled by the parent component
  window.dispatchEvent(
    new CustomEvent("transaction-update", {
      detail: { transaction, sender_balance, receiver_balance },
    })
  );
};

const disconnect = () => {
  if (pusher.value) {
    pusher.value.disconnect();
    pusher.value = null;
    channel.value = null;
  }
};

// Cleanup on unmount
const cleanup = () => {
  disconnect();
};

export function usePusher() {
  return {
    // State
    notification,

    // Methods
    initializePusher,
    disconnect,
    cleanup,
  };
}
