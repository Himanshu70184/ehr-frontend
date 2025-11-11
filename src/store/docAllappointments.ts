import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';



// Async thunk using fetch and formatted search params
export const fetchDoctorsAppointment = createAsyncThunk(
  'user/docappointment',
  async (
    params: {
      search?: any;
      status?:any;
      state?:any;
      page?: any;
      limit?: any;  // Added limit to match the backend implementation
    },
    { rejectWithValue }
  ) => {
    console.log(params)
    try {
 


      const searchParams = new URLSearchParams();

      if (params.search) {
        searchParams.append('search', params.search);
      }
      if(params.state){
        searchParams.append('state',params.state);
      }
      if(params.status){
        searchParams.append('status',params.status);
      }

      if (params.page) {
        searchParams.append('page', String(params.page));
      }

      if (params.limit) {
        searchParams.append('limit', String(params.limit));  // Send the limit param
      }
const apiUrl = `${environment.apiURL}admin/doctor-list`;
      const url = `${apiUrl}?${searchParams.toString()}`;
console.log("urlllllll",url);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// Redux slice
const docAppointmentSlice = createSlice({
  name: 'doctors',
  initialState: {
    docAppointment: null,
    status: 'idle',
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      totalDoctors: 0,
      totalPages: 0,
    },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDoctorsAppointment.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDoctorsAppointment.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.docAppointment = action.payload;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          totalDoctors: action.payload.totalDoctors,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchDoctorsAppointment.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch doctor data' as any;
      });
  },
});

export default docAppointmentSlice.reducer;
