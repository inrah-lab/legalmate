"use client";

import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./slices/chatSlice";
import dataReducer from "./slices/dataSlice";
import settingsReducer from "./slices/settingsSlice";

export const store = configureStore({
  reducer: {
    chat: chatReducer,
    data: dataReducer,
    settings: settingsReducer,
  },
});
