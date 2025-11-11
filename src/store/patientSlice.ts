
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}admin/user-list`;
export const fetchPatients = createAsyncThunk(
    'users/fetchPatients',
    async (
    params: {
      search?: any;
      page?: any;
      limit?: any;  // Added limit to match the backend implementation
    },
    { rejectWithValue }
  )  => {
     try {
 


      const searchParams = new URLSearchParams();

      if (params.search) {
        searchParams.append('search', params.search);
      }

      if (params.page) {
        searchParams.append('page', String(params.page));
      }

      if (params.limit) {
        searchParams.append('limit', String(params.limit));  // Send the limit param
      }
         const url = `${apiurl}?${searchParams.toString()}`;
        const response = await fetch(`${url}`);
       let a= await response.json();
       return a;
      } catch (err:any) {
        return err.message;
      }
    }
  );
  const usersSlice = createSlice({
    name: 'patients',
    initialState: {
      users: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchPatients.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchPatients.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.patients = action.payload;
        })
        .addCase(fetchPatients.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;


