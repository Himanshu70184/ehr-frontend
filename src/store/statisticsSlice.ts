
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl=`${environment.apiURL}appointments/statistics`;
export const fetchAppointmentsStatistics = createAsyncThunk(
    'users/Statistics',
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
    name: 'statistics',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAppointmentsStatistics.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchAppointmentsStatistics.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.statistics = action.payload;
        })
        .addCase(fetchAppointmentsStatistics.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;



