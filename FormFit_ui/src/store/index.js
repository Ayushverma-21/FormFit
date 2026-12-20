import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './uiSlice';
import authReducer from './authSlice';
import examReducer from './examSlice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    exam: examReducer,
  },
});

export default store;
