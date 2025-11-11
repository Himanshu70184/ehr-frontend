import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
 
// Define the shape of a single user
interface User {
  _id: string;
  name: string;
  // Add more fields based on actual API response, e.g., email, phone, etc.
}
 
// Define the initial state structure
interface UserState {
  user: User | null; // Changed to `User | null` for better type safety
  loading: boolean;
  error: string | null;
}
 
const initialState: UserState = {
  user: null, // Initial state is `null`
  loading: false,
  error: null,
};
 
// Async thunk to fetch the user's appointments
export const fetchAlluserAppoint = createAsyncThunk<User, string>(
  'user/userappointment', // Thunk action type
  async (userId) => {
    const response = await fetch(`https://admin.mmj-docs.com/api/users/user/${userId}`);
    const data = await response.json();
    return data; // Return the actual user data
  }
);
 
const userAppointment = createSlice({
  name: 'userAppointment',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAlluserAppoint.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAlluserAppoint.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.user = action.payload; // Store the user data in state
      })
      .addCase(fetchAlluserAppoint.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch appointments';
      });
  },
});
 
export default userAppointment.reducer;