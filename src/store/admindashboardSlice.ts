// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}appointments/admin-dashboard-appointment`;
export const fetchAdminAppointment = createAsyncThunk(
    'users/fetchAdminAppointment',
    async () => {
      try {
        const response = await fetch(`${apiurl}`);
       let a= await response.json();
       return a;
      } catch (err:any) {
        return err.message;
      }
    }
  );
  const usersSlice = createSlice({
    name: 'dashboardAppointment',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAdminAppointment.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchAdminAppointment.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.dashboardAppointment = action.payload;
        })
        .addCase(fetchAdminAppointment.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
