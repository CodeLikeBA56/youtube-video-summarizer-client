import type { User } from "../../types/user";
import type { RootState, AppDispatch } from "../store";
import { createReducer, createAction, createAsyncThunk } from "@reduxjs/toolkit";
import { checkSession as checkSessionApi, refreshAccessToken as refreshAccessTokenApi, logout as logoutApi } from "../../services/auth.service";
import { getStorageItem, removeStorageItem } from "../../lib/storage";

type AuthState = {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const getInitialContext = (): AuthState => {
  return {
    user: null,
    error: null,
    isLoading: false,
    isAuthenticated: false,
    accessToken: null,
    refreshToken: null,
  };
};

const initialState: AuthState = getInitialContext();

// Async thunk for session checking (replaces AuthMachine checkSession actor)
export const checkSessionThunk = createAsyncThunk<
  { user: User; accessToken?: string; refreshToken?: string },
  void,
  { state: RootState; dispatch: AppDispatch; rejectValue: string }
>(
  'auth/checkSession',
  async (_, { getState, rejectWithValue }) => {
    const { auth } = getState();
    const { accessToken, refreshToken } = auth;

    if (!accessToken) {
      return rejectWithValue('No access token found.');
    }

    try {
      const response = await checkSessionApi(accessToken);
      return {
        user: response.user,
        accessToken: accessToken,
        refreshToken: refreshToken || undefined,
      };
    } catch (error: unknown) {
      // If 401, try to refresh token
      if (error instanceof Error && 'statusCode' in error) {
        const errorWithStatus = error as Error & { statusCode?: number };
        if (errorWithStatus.statusCode === 401 && refreshToken) {
          try {
            const refreshResponse = await refreshAccessTokenApi(refreshToken);
            localStorage.setItem('accessToken', refreshResponse.accessToken);

            if (!localStorage.getItem('refreshToken')) {
              localStorage.setItem('refreshToken', refreshResponse.refreshToken);
            }

            return {
              user: { ...refreshResponse.user },
              accessToken: refreshResponse.accessToken,
              refreshToken: refreshToken,
            };
          } catch (refreshError) {
            return rejectWithValue('Failed to refresh token');
          }
        }
      }
      const errorMessage = error instanceof Error ? error.message : 'Session check failed';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for logout (invalidates refresh token on server)
export const logoutThunk = createAsyncThunk<
  void,
  void,
  { state: RootState; dispatch: AppDispatch; rejectValue: string }
>(
  'auth/logout',
  async (_, { getState }) => {
    const { auth } = getState();
    // Prefer the refreshToken from Redux state; fall back to storage as a safety net
    const storedRefreshToken = await getStorageItem('refreshToken');
    const refreshToken = auth.refreshToken || auth.user?.refreshToken || storedRefreshToken;

    if (refreshToken) {
      try {
        await logoutApi(refreshToken);
      } catch (error) {
        console.warn('Logout API call failed, but proceeding with local logout:', error);
      }
    }

    // Clear the persisted tokens from storage — redux-persist will clear Redux state automatically
    await removeStorageItem('accessToken');
    await removeStorageItem('refreshToken');
  }
);

// Action creators
export const setAuthenticated = createAction<{ user: User; accessToken: string; refreshToken: string; }>('auth/SET_AUTHENTICATED');
export const setError = createAction<string>('auth/setError');
export const setLoading = createAction<boolean>('auth/setLoading');

const authReducer = createReducer(initialState, (builder) => {
  builder
    // Check session thunk
    .addCase(checkSessionThunk.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    })
    .addCase(checkSessionThunk.fulfilled, (state, action) => {
      const { user, accessToken } = action.payload;

      if (accessToken) {
        state.accessToken = accessToken;
      }

      state.user = user;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    })
    .addCase(checkSessionThunk.rejected, (state, action) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = action.payload || 'Session check failed';
    })
    // SET_AUTHENTICATED - matches AuthMachine SET_AUTHENTICATED event
    .addCase(setAuthenticated, (state, action) => {
      const { user, accessToken, refreshToken } = action.payload;

      state.user = { ...user, refreshToken };
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
    })
    // Logout thunk
    .addCase(logoutThunk.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    })
    .addCase(logoutThunk.fulfilled, (state) => {
      // Local storage already cleared in thunk
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    })
    .addCase(logoutThunk.rejected, (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
    })
    .addCase(setError, (state, action) => {
      state.error = action.payload;
    })
    .addCase(setLoading, (state, action) => {
      state.isLoading = action.payload;
    });
});

export default authReducer;