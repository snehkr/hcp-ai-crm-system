import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:8000/api";

// Generate a random thread ID for the session
const getSessionThreadId = () => {
  let threadId = sessionStorage.getItem("crm_thread_id");
  if (!threadId) {
    threadId = "thread_" + Math.random().toString(36).substr(2, 9);
    sessionStorage.setItem("crm_thread_id", threadId);
  }
  return threadId;
};

export const fetchInteractions = createAsyncThunk(
  "crm/fetchInteractions",
  async () => {
    const response = await axios.get(`${API_URL}/interactions`);
    return response.data;
  },
);

export const sendChatMessage = createAsyncThunk(
  "crm/sendChatMessage",
  async (message) => {
    const threadId = getSessionThreadId();
    const response = await axios.post(`${API_URL}/chat`, {
      message,
      thread_id: threadId,
    });
    return {
      userMessage: message,
      botResponse: response.data.response,
      interactionState: response.data.interaction,
    };
  },
);

const initialState = {
  interactions: [],
  chatHistory: [],
  interactionState: {
    hcp_name: "",
    interaction_date: "",
    interaction_time: "",
    sentiment: "",
    materials_shared: "",
    notes: "",
  },
  loading: false,
  error: null,
};

const crmSlice = createSlice({
  name: "crm",
  initialState,
  reducers: {
    addChatHistory: (state, action) => {
      state.chatHistory.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.interactions = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.chatHistory.push({
          role: "user",
          content: action.payload.userMessage,
        });
        state.chatHistory.push({
          role: "bot",
          content: action.payload.botResponse,
        });
        // Update form state with AI response
        if (action.payload.interactionState) {
          state.interactionState = {
            hcp_name: action.payload.interactionState.hcp_name || "",
            interaction_date:
              action.payload.interactionState.interaction_date || "",
            interaction_time:
              action.payload.interactionState.interaction_time || "",
            sentiment: action.payload.interactionState.sentiment || "",
            materials_shared:
              action.payload.interactionState.materials_shared || "",
            notes: action.payload.interactionState.notes || "",
          };
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { addChatHistory } = crmSlice.actions;
export default crmSlice.reducer;
