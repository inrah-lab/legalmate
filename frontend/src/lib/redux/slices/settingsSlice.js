"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const saveSettingsAPI = async (settings) => {
  try {
    const response = await axios.post("http://localhost:3000/api/options/", {
      optimizedResponse: settings.useRAG,
      useLocalAI: settings.useLocalAI,
      geminiAPIKey: settings.apiKey,
    });

    const data = response.data;
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Fetching AI response for message -", message);
    throw new Error("Failed to fetch AI response");
  }
};

const fetchSettings = async (message) => {
  try {
    const response = await axios.get("http://localhost:3000/api/options/");

    const data = response.data;
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Fetching AI response for message -", message);
    throw new Error("Failed to fetch AI response");
  }
};

export const saveSettings = createAsyncThunk(
  "settings/saveSettings",
  async (settings) => {
    return await saveSettingsAPI(settings);
  }
);

export const getSettings = createAsyncThunk(
  "settings/getSettings",
  async () => {
    return await fetchSettings();
  }
);

const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    settings: {
      apiKey: "",
      useLocalAI: true,
      useRAG: false,
    },
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    updateSettings: (state, action) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    loadSettingsFromStorage: (state, action) => {
      state.settings = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(saveSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        const { optimizedResponse, useLocalAI, geminiAPIKey } =
          action.payload.settings;

        state.settings.apiKey = geminiAPIKey;
        state.settings.useLocalAI = useLocalAI;
        state.settings.useRAG = optimizedResponse;
      })
      .addCase(saveSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(getSettings.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getSettings.fulfilled, (state, action) => {
        state.status = "succeeded";
        const { optimizedResponse, useLocalAI, geminiAPIKey } =
          action.payload[0];
        state.settings.apiKey = geminiAPIKey;
        state.settings.useLocalAI = useLocalAI;
        state.settings.useRAG = optimizedResponse;
      })
      .addCase(getSettings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { updateSettings, loadSettingsFromStorage } =
  settingsSlice.actions;

export default settingsSlice.reducer;
