import { createSlice } from '@reduxjs/toolkit';

const examSlice = createSlice({
  name: 'exam',
  initialState: {
    categories: [],
    recentNotifications: [],
    selectedRequirement: null,
  },
  reducers: {
    setCategories(state, action) {
      state.categories = action.payload;
    },
    setRecentNotifications(state, action) {
      state.recentNotifications = action.payload;
    },
    setSelectedRequirement(state, action) {
      state.selectedRequirement = action.payload;
    },
  },
});

export const { setCategories, setRecentNotifications, setSelectedRequirement } = examSlice.actions;
export default examSlice.reducer;
