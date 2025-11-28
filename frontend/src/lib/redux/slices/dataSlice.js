"use client";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";

// Mock API call
const postLegalData = async (userData) => {
  console.log(userData);
  console.log("userData");

  try {
    const response = await axios.post("http://localhost:3000/api/data", {
      title: userData.title,
      description: userData.description,
      type: userData.type,
    });

    const data = response.data;
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Posting Legal data for error message -", message);
    throw new Error("Failed to post legal data");
  }
};
const getLegalDataAPI = async () => {
  try {
    const response = await axios.get("http://localhost:3000/api/data/");

    const data = response.data;

    console.log("GGGGGGG");
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Fetching legal data");
    throw new Error("Failed to fetch legal data");
  }
};

const getLegalDataTypesAPI = async () => {
  try {
    const response = await axios.get("http://localhost:3000/api/data/types");

    const data = response.data;

    console.log("GGGGGGG");
    console.log(data);
    return data;
  } catch (error) {
    console.log(error);

    console.log("API Call: Fetching legal data");
    throw new Error("Failed to fetch legal data");
  }
};

const deleteLegalDataAPI = async (id) => {
  console.log("API Call: Deleting legal data with id -", id);
  await new Promise((resolve) => setTimeout(resolve, 500));
  console.log("API Call: Deleted legal data with id -", id);
  return id;
};

export const addLegalData = createAsyncThunk(
  "data/addLegalData",
  async (data) => {
    return await postLegalData(data);
  }
);

export const getLegalData = createAsyncThunk("data/getLegalData", async () => {
  return await getLegalDataAPI();
});
export const getLegalDataTypes = createAsyncThunk(
  "data/getLegalDataTypes",
  async () => {
    return await getLegalDataTypesAPI();
  }
);

export const deleteLegalData = createAsyncThunk(
  "data/deleteLegalData",
  async (id) => {
    return await deleteLegalDataAPI(id);
  }
);

const dataSlice = createSlice({
  name: "data",
  initialState: {
    legalData: [],
    status: "idle",
    error: null,
    types: [],
  },
  reducers: {
    loadDataFromStorage: (state, action) => {
      state.legalData = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addLegalData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addLegalData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.legalData.push(action.payload);
      })
      .addCase(addLegalData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(getLegalData.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getLegalData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.legalData = action.payload;
      })
      .addCase(getLegalData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(getLegalDataTypes.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getLegalDataTypes.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.types = action.payload;
      })
      .addCase(getLegalDataTypes.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(deleteLegalData.fulfilled, (state, action) => {
        state.legalData = state.legalData.filter(
          (item) => item.id !== action.payload
        );
      });
  },
});

export const { loadDataFromStorage } = dataSlice.actions;

export default dataSlice.reducer;
