import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { isAxiosError } from "axios";
import api from "../../api/axios";
import { apiErrorMessage } from "../../api/errors";
import type { AuthState } from "../../types/AuthState";
import type { User } from "../../types/User";

type AuthResponse = { user: User };
type Credentials = { email: string; password: string };
type RejectConfig = { rejectValue: string };

const initialState: AuthState = {
  user: null, loading: false, error: null, sessionStatus: "idle",
};

export const login = createAsyncThunk<AuthResponse, Credentials, RejectConfig>(
  "auth/login", async (credentials, { rejectWithValue }) => {
    try { return (await api.post<AuthResponse>("/auth/login", credentials)).data; }
    catch (error) { return rejectWithValue(apiErrorMessage(error, "Login failed")); }
  },
);

export const signup = createAsyncThunk<AuthResponse, Credentials & { name: string }, RejectConfig>(
  "auth/signup", async (data, { rejectWithValue }) => {
    try { return (await api.post<AuthResponse>("/auth/register", data)).data; }
    catch (error) { return rejectWithValue(apiErrorMessage(error, "Sign up failed")); }
  },
);

export const restoreSession = createAsyncThunk<AuthResponse | null, void, {
  rejectValue: string; state: { auth: AuthState };
}>("auth/restoreSession", async (_, { rejectWithValue }) => {
  try { return (await api.get<AuthResponse>("/auth/me")).data; }
  catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    return rejectWithValue(apiErrorMessage(error, "Unable to check your session. Please retry."));
  }
}, { condition: (_, { getState }) => getState().auth.sessionStatus !== "loading" });

// The server clears the HttpOnly cookie; reducers only update local state.
export const logout = createAsyncThunk<void, void, RejectConfig>(
  "auth/logout", async (_, { rejectWithValue }) => {
    try { await api.post("/auth/logout"); }
    catch (error) { return rejectWithValue(apiErrorMessage(error, "Logout failed. Please retry.")); }
  },
);

const authSlice = createSlice({
  name: "auth", initialState,
  reducers: {
    clearSession(state) { state.user = null; },
  },
  extraReducers: builder => {
    for (const action of [login, signup]) {
      builder.addCase(action.pending, state => { state.loading = true; state.error = null; });
      builder.addCase(action.fulfilled, (state, action) => {
        state.loading = false; state.user = action.payload.user; state.sessionStatus = "ready";
      });
      builder.addCase(action.rejected, (state, action) => {
        state.loading = false; state.error = action.payload ?? "Authentication failed";
      });
    }
    builder
      .addCase(restoreSession.pending, state => { state.sessionStatus = "loading"; state.error = null; })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload?.user ?? null; state.sessionStatus = "ready";
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.sessionStatus = "error"; state.error = action.payload ?? "Session check failed";
      })
      .addCase(logout.pending, state => { state.loading = true; state.error = null; })
      .addCase(logout.fulfilled, state => { state.loading = false; state.user = null; })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false; state.error = action.payload ?? "Logout failed";
      });
  },
});

export const { clearSession } = authSlice.actions;
export default authSlice.reducer;
