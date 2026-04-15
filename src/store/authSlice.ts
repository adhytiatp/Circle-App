import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export type User = {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  created_at?: string | null;
  photo_profile?: string | null;
};

type AuthState = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
};

type LoginPayload = {
  user: User;
  token: string;
};

const savedToken = localStorage.getItem("token");
const savedUser = localStorage.getItem("user");

// Redux global state auth + rehydrate dari localStorage saat app pertama kali load.
const initialState: AuthState = {
  user: savedUser ? (JSON.parse(savedUser) as User) : null,
  token: savedToken,
  isAuthenticated: Boolean(savedToken),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLogin: (state, action: PayloadAction<LoginPayload>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;

      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("profile");
    },
  },
});

export const { setLogin, logout } = authSlice.actions;
export default authSlice.reducer;
