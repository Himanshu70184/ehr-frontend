// store/counterSlice.js

import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}misc/roles`;
export const fetchRoles = createAsyncThunk(
    'users/fetchRoles',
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
    name: 'users',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchRoles.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchRoles.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.roles = action.payload;
        })
        .addCase(fetchRoles.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;
