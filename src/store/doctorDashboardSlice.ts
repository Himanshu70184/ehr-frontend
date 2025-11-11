// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}doctor/doctor-dashboard-appointment`;
export const fetchDoctorAppointment = createAsyncThunk(
    'users/fetchAdminAppointment',
    async (
        id: any,
    ) => {
      console.log(id)
      try {
        const response = await fetch(`${apiurl}/${id}`);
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
      doctors: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchDoctorAppointment.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchDoctorAppointment.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.doctors = action.payload;
        })
        .addCase(fetchDoctorAppointment.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
