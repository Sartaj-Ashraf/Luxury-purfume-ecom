import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/api';
import { Cart } from '@/types';

interface CartState {
  cart: Cart | null;
  itemCount: number;
  isLoading: boolean;
}

const initialState: CartState = {
  cart: null,
  itemCount: 0,
  isLoading: false,
};

export const fetchCart = createAsyncThunk('cart/fetch', async () => {
  const response = await api.get('/cart');
  return response.data.data;
});

export const addToCartAsync = createAsyncThunk(
  'cart/add',
  async ({ productId, variant, quantity }: { productId: string; variant?: string; quantity?: number }) => {
    const response = await api.post('/cart', { productId, variant, quantity });
    return response.data.data;
  }
);

export const removeFromCartAsync = createAsyncThunk(
  'cart/remove',
  async (itemId: string) => {
    const response = await api.delete(`/cart/${itemId}`);
    return response.data.data;
  }
);

export const updateQuantityAsync = createAsyncThunk(
  'cart/updateQuantity',
  async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
    const response = await api.put(`/cart/${itemId}`, { quantity });
    return response.data.data;
  }
);

export const applyCouponAsync = createAsyncThunk(
  'cart/applyCoupon',
  async (code: string) => {
    const response = await api.post('/cart/coupon', { code });
    return response.data.data;
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => {
      state.cart = action.payload;
      state.itemCount = action.payload?.items?.length || 0;
    },
    clearCartState: (state) => {
      state.cart = null;
      state.itemCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.itemCount = action.payload?.items?.length || 0;
      })
      .addCase(addToCartAsync.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.itemCount = action.payload?.items?.length || 0;
      })
      .addCase(removeFromCartAsync.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.itemCount = action.payload?.items?.length || 0;
      })
      .addCase(updateQuantityAsync.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.itemCount = action.payload?.items?.length || 0;
      })
      .addCase(applyCouponAsync.fulfilled, (state, action) => {
        state.cart = action.payload;
      });
  },
});

export const { setCart, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
