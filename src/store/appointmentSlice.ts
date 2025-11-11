
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl=`${environment.apiURL}appointments/all`;
export const fetchAppointments = createAsyncThunk(
  'appointments/fetchAppointments',
  async (filters: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    state?: string;
    date?: string;
    doctorName?:string;
    // name?: string;
  }) => {
    const queryParams = new URLSearchParams();

    if (filters.page) queryParams.append('page', String(filters.page));
    if (filters.limit) queryParams.append('limit', String(filters.limit));
    if (filters.search) queryParams.append('search', filters.search);
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.state) queryParams.append('state', filters.state);
    if(filters.doctorName) queryParams.append('doctorName',filters.doctorName);
    if (filters.date) queryParams.append('date', filters.date);
    // if (filters.name) queryParams.append('name', filters.name);

    const apiUrl = `${environment.apiURL}appointments/all?${queryParams.toString()}`;

    const response = await fetch(apiUrl);
    const data = await response.json();
    return data;
  }
);

  const usersSlice = createSlice({
    name: 'appointments',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchAppointments.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchAppointments.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.appointments = action.payload;
        })
        .addCase(fetchAppointments.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;



