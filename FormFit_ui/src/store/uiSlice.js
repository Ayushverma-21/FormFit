import { createSlice } from '@reduxjs/toolkit';

const normalizeTheme = value => ['light', 'dark', 'system'].includes(value) ? value : 'system';
const normalizeLanguage = value => ['en', 'hi'].includes(value) ? value : 'en';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: 'system',
    language: 'en',
    toasts: [],
    publicSettings: null,
  },
  reducers: {
    setTheme(state, action) {
      state.theme = normalizeTheme(action.payload);
    },
    setLanguage(state, action) {
      state.language = normalizeLanguage(action.payload);
    },
    addToast(state, action) {
      const id = action.payload.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        type: action.payload.type || 'info',
        message: action.payload.message,
      });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setPublicSettings(state, action) {
      state.publicSettings = action.payload;
    },
  },
});

export const { setTheme, setLanguage, addToast, removeToast, setPublicSettings } = uiSlice.actions;
export default uiSlice.reducer;
