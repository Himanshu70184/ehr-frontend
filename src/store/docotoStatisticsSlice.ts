// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}admin/doctor-statistics`;
export const fetchDoctorStatistics = createAsyncThunk(
    'users/stistics',
   async (
    {
      id,
      params = {},
    }: {
      id: string;
      params?: {
        search?: string;
        page?: number;
        limit?: number;
        start_date?: string;
        end_date?: string;
      };
    },
    { rejectWithValue }
  ) => {
    console.log(id+'fdlkjfdkjfd')
    try {
      let query = '';
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });

      if (searchParams.toString()) {
        query = '?' + searchParams.toString();
      }
       const url = `${apiurl}/${id}?${query}`;
        const response = await fetch(url);
       let a= await response.json();
    
       return a;
      } catch (err:any) {
        return err.message;
      }
    }
  );
  const usersSlice = createSlice({
    name: 'docstatistics',
    initialState: {
        doctorsStatictics: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchDoctorStatistics.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchDoctorStatistics.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.doctorsStatictics = action.payload;
        })
        .addCase(fetchDoctorStatistics.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
