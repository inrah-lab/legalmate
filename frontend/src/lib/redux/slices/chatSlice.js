"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

const aiResponses = [
  "Under the Indian Contract Act, 1872, a valid contract requires a lawful object, consideration, and free consent of parties competent to contract.",
  "For a criminal case in India, the burden of proof lies on the prosecution to prove the guilt of the accused beyond a reasonable doubt.",
  "The Consumer Protection Act, 2019, provides a three-tier quasi-judicial mechanism for redressing consumer disputes.",
  "In property law, it's crucial to conduct due diligence and verify the title deed through the sub-registrar's office before purchase.",
  "The writ of Habeas Corpus can be filed in the High Court or Supreme Court if a person is illegally detained.",
  "According to the Hindu Succession Act, 1956, daughters have an equal right to ancestral property as sons.",
];

// Mock API call
const fetchAIResponse = async (message) => {
  try {
    console.log("Before hit");
    console.log(message);

    const response = await axios.post(
      "http://localhost:3000/api/query/askAIWithRAG",
      {
        query: message,
      }
    );

    const data = response.data.response;
    console.log(response);
    console.log(data);
    console.log("HEEEELLLOOO");

    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Fetching AI response for message -", message);
    throw new Error(
      "Failed to fetch AI response, error message: " + error.response.data.error
        ? error.response.data.error
        : error.message
    );
  }
};

export const sendMessage = createAsyncThunk(
  "chat/sendMessage",
  async (messageText, { dispatch }) => {
    const userMessage = {
      id: uuidv4(),
      text: messageText,
      sender: "user",
    };
    dispatch(addMessage(userMessage));

    const aiResponseText = await fetchAIResponse(messageText);
    const aiMessage = {
      id: uuidv4(),
      text: aiResponseText,
      sender: "ai",
    };
    return aiMessage;
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    messages: [
      {
        id: "1",
        text: "Hello! I am LegalMate AI, your assistant for questions about Indian law. How can I help you today?",
        sender: "ai",
      },
    ],
    isTyping: false,
    inputValue: "",
  },
  reducers: {
    setInputValue: (state, action) => {
      state.inputValue = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isTyping = true;
        state.inputValue = "";
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isTyping = false;
        state.messages.push(action.payload);
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isTyping = false;
        const errorMessage = {
          id: uuidv4(),
          text:
            "Sorry, I am having trouble connecting. Please try again later. Error: " +
            action.error.message,
          sender: "ai",
        };
        state.messages.push(errorMessage);
      });
  },
});

export const { setInputValue, addMessage } = chatSlice.actions;
export default chatSlice.reducer;
