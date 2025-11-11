import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';
const apiurl = `${environment.apiURL}staff/get-permissions`;

// Async thunk to fetch staff permissions
export const fetchStaffPermissions = createAsyncThunk(
  'staffPermissions/fetchStaffPermissions',
  async () => {
    try {
      // Append staffId as a query parameter, if needed
      const url = `${apiurl}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Failed to fetch staff permissions');
      }

      const data = await response.json();
      return data.data[0] ;
    } catch (err: any) {
      return err.message;
    }
  }
);

// Redux slice
const staffPermissionsSlice = createSlice({
  name: 'staffPermissions',
  initialState: {
    permissions: {},
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStaffPermissions.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchStaffPermissions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.permissions = action.payload;
      })
      .addCase(fetchStaffPermissions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as any;
      });
  },
});

export default staffPermissionsSlice.reducer;
