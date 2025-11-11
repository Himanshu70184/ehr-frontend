//States
"use client";
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}misc/states`;
export const fetchStates = createAsyncThunk(
    'users/fetchStates',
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
    name: 'states',
    initialState: {
      states: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchStates.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchStates.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.states = action.payload;
        })
        .addCase(fetchStates.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
