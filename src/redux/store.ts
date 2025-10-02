// src/redux/store.ts
import { configureStore } from "@reduxjs/toolkit";
import shoppingReducer from "./slices/shoppingListSlice";
import authReducer from "./slices/authSlice";

export const store = configureStore({
  reducer: {
    shopping: shoppingReducer,
    auth: authReducer, // make sure this exists
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
