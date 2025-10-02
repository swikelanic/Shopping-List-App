import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

// ---------------------
// Interfaces
// ---------------------
export interface ShoppingItem {
  id: number;
  name: string;
  quantity: number;
  category: string;
  notes?: string;
  image?: string; // Base64 or URL
}

export interface ShoppingList {
  id: number;
  name: string;
  items: ShoppingItem[];
  shareId: string; // ✅ always required
}

interface ShoppingListState {
  shoppingLists: ShoppingList[];
  loading: boolean;
  error: string | null;
}

// ---------------------
// Initial state
// ---------------------
const initialState: ShoppingListState = {
  shoppingLists: [],
  loading: false,
  error: null,
};

// API endpoint
const API_URL = 'http://localhost:5000/shoppingLists';

// ---------------------
// Async thunks
// ---------------------

// Fetch lists
export const fetchShoppingLists = createAsyncThunk(
  'shopping/fetchShoppingLists',
  async () => {
    const response = await axios.get<ShoppingList[]>(API_URL);
    return response.data;
  }
);

// Add list (⚡ shareId & id generated here)
export const addShoppingList = createAsyncThunk(
  'shopping/addShoppingList',
  async (list: Omit<ShoppingList, 'id' | 'shareId'>) => {
    const newList: ShoppingList = {
      ...list,
      id: Date.now(),
      shareId: uuidv4(),
    };
    const response = await axios.post<ShoppingList>(API_URL, newList);
    return response.data;
  }
);

// Update list
export const updateShoppingList = createAsyncThunk(
  'shopping/updateShoppingList',
  async (list: ShoppingList) => {
    const response = await axios.put<ShoppingList>(`${API_URL}/${list.id}`, list);
    return response.data;
  }
);

// Delete list
export const deleteShoppingList = createAsyncThunk(
  'shopping/deleteShoppingList',
  async (id: number) => {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  }
);

// ---------------------
// Slice
// ---------------------
const shoppingListSlice = createSlice({
  name: 'shopping',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShoppingLists.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchShoppingLists.fulfilled, (state, action: PayloadAction<ShoppingList[]>) => {
        state.loading = false;
        state.shoppingLists = action.payload;
      })
      .addCase(fetchShoppingLists.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch shopping lists';
      })
      .addCase(addShoppingList.fulfilled, (state, action: PayloadAction<ShoppingList>) => {
        state.shoppingLists.push(action.payload);
      })
      .addCase(updateShoppingList.fulfilled, (state, action: PayloadAction<ShoppingList>) => {
        const index = state.shoppingLists.findIndex((l) => l.id === action.payload.id);
        if (index >= 0) state.shoppingLists[index] = action.payload;
      })
      .addCase(deleteShoppingList.fulfilled, (state, action: PayloadAction<number>) => {
        state.shoppingLists = state.shoppingLists.filter((l) => l.id !== action.payload);
      });
  },
});

export default shoppingListSlice.reducer;
