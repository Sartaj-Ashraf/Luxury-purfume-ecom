import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';

interface WishlistState {
  items: string[];
  isLoading: boolean;
}

const initialState: WishlistState = {
  items: [],
  isLoading: false,
};

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const response = await api.get('/wishlist');
  return response.data.data?.products?.map((p: any) => p._id) || [];
});

export const addToWishlistAsync = createAsyncThunk(
  'wishlist/add',
  async (productId: string) => {
    await api.post('/wishlist', { productId });
    return productId;
  }
);

export const removeFromWishlistAsync = createAsyncThunk(
  'wishlist/remove',
  async (productId: string) => {
    await api.delete(`/wishlist/${productId}`);
    return productId;
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlistItem: (state, action) => {
      const index = state.items.indexOf(action.payload);
      if (index > -1) {
        state.items.splice(index, 1);
      } else {
        state.items.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addToWishlistAsync.fulfilled, (state, action) => {
        if (!state.items.includes(action.payload)) {
          state.items.push(action.payload);
        }
      })
      .addCase(removeFromWishlistAsync.fulfilled, (state, action) => {
        state.items = state.items.filter(id => id !== action.payload);
      });
  },
});

export const { toggleWishlistItem } = wishlistSlice.actions;
export default wishlistSlice.reducer;
