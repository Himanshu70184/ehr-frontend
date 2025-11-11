
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl=`${environment.apiURL}admin/revenue-statistics`;
export const fetchAppointmentsRevenue = createAsyncThunk(
    'users/Revenue',
    async (
      filters:{
       state?: string;
       }
    ) => {
      try {
          const queryParams = new URLSearchParams();
           if (filters.state) queryParams.append('state', filters.state);
            const url = `${apiurl}?${queryParams.toString()}`;
        const response = await fetch(`${url}`);
       let a= await response.json();
       return a;
      } catch (err:any) {
        return err.message;
      }
    }
  );
  const usersSlice = createSlice({
    name: 'revenue',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAppointmentsRevenue.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchAppointmentsRevenue.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.revenue = action.payload;
        })
        .addCase(fetchAppointmentsRevenue.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;



