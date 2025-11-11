
import { createSlice,createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl=`${environment.apiURL}users/get-medcard-details`;
export const fetchMedCardDetails = createAsyncThunk(
    'users/medcardDetails',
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
    name: 'medCardDetail',
    initialState: {
      medCardDetail: [],
      status: 'idle',
      error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(fetchMedCardDetails.pending, (state) => {
          state.status = 'loading';
        })
        .addCase(fetchMedCardDetails.fulfilled, (state:any, action) => {
          state.status = 'succeeded';
          state.medCardDetail= action.payload;
        })
        .addCase(fetchMedCardDetails.rejected, (state:any, action) => {
          state.status = 'failed';
          state.error = action.payload;
        });
    },
  });
  
  export default usersSlice.reducer;



