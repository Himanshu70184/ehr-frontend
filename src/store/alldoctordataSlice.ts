// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}doctor/all-doctors`;
export const fetchDoctorData = createAsyncThunk(
    'users/fetchDoctorData',
    async (  ) => {
    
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
    name: 'doctorsData',
    initialState: {
      doctorsData: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchDoctorData.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchDoctorData.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.doctorsData = action.payload;
        })
        .addCase(fetchDoctorData.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
