
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl=`${environment.apiURL}appointments/summary`;
export const fetchAppointmentsSummary = createAsyncThunk(
    'users/Summary',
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
    name: 'summary',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAppointmentsSummary.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchAppointmentsSummary.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.summary= action.payload;
        })
        .addCase(fetchAppointmentsSummary.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;



