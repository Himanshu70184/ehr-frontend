// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
export const fetchDoctors = createAsyncThunk(
  'users/fetchDoctors',
  async (payload: { filters: any; id: string }, thunkAPI) => {
    try {
      const { filters, id } = payload;
      const queryParams = new URLSearchParams();

      // ✅ Ensure default limit = 10
      const page = filters.page ?? 1;
      const limit = filters.limit ?? 10;

      queryParams.append('page', String(page));
      queryParams.append('limit', String(limit));

      if (filters.email) queryParams.append('email', filters.email);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.state) queryParams.append('state', filters.state);
      if (filters.date) queryParams.append('date', filters.date);
      if (filters.name) queryParams.append('name', filters.name);

      const apiurl = `${environment.apiURL}doctor/doctor-appointment`;
      const url = `${apiurl}/${id}?${queryParams.toString()}`;

      const response = await fetch(url);
      const data = await response.json();

      return data;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message);
    }
  }
);


  const usersSlice = createSlice({
    name: 'doctors',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchDoctors.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchDoctors.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.users = action.payload;
        })
        .addCase(fetchDoctors.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
