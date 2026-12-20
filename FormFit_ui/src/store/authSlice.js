import { createSlice } from '@reduxjs/toolkit';

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken: null,
    admin: null,
    isAuthenticated: false,
    isRefreshing: false,
  },
  reducers: {
    setCredentials(state, action) {
      state.accessToken = action.payload.accessToken;
      state.admin = action.payload.admin || state.admin;
      state.isAuthenticated = Boolean(action.payload.accessToken);
    },
    clearCredentials(state) {
      state.accessToken = null;
      state.admin = null;
      state.isAuthenticated = false;
    },
    setRefreshing(state, action) {
      state.isRefreshing = action.payload;
    },
  },
});

export const { setCredentials, clearCredentials, setRefreshing } = authSlice.actions;
export default authSlice.reducer;
