import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { environment } from '../app/environment/environment';

const apiurl = `${environment.apiURL}notes/get-notes`;

// Define the shape of a single note (since the user ID is not needed)
interface Note {
  name: string;
  // Add any other fields you expect from the response, e.g., content, createdAt, etc.
}

// Define the initial state structure for notes
interface NotesState {
  notes: Note[] | null; // Changed to `Note[] | null` to store an array of notes
  loading: boolean;
  error: string | null;
}

const initialState: NotesState = {
  notes: null, // Initial state is `null`
  loading: false,
  error: null,
};

// Async thunk to fetch all notes (no roleId needed)
export const fetchAllNotes = createAsyncThunk<Note[]>(
  'notes/fetchAllNotes', // Thunk action type
  async () => {
    const response = await fetch(`${apiurl}`);
    const data = await response.json();
    return data; // Return the actual notes data
  }
);

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllNotes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllNotes.fulfilled, (state, action: PayloadAction<Note[]>) => {
        state.loading = false;
        state.notes = action.payload; // Store the notes in state
      })
      .addCase(fetchAllNotes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch notes';
      });
  },
});

export default notesSlice.reducer;
