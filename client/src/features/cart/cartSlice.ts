import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import API from '@/api/axiosConfig';
import { RootState } from '../store';
import { CartItem, IAddress, IProduct } from '@/types';
import { getErrorMessage } from '@/lib/utils';

interface CartState {
    items: CartItem[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed' | 'pending';
    error: string | null;
    shippingAddress: Partial<IAddress>;
    paymentMethod: string;
}

const initialState: CartState = {
    items: [],
    status: 'idle',
    error: null,
    shippingAddress: localStorage.getItem('shippingAddress') ? 
    JSON.parse(localStorage.getItem('shippingAddress')!) : {},
    paymentMethod: 'Razorpay',
};

type CartApiResponse = { items: CartItem[] };

export const fetchCart = createAsyncThunk<CartApiResponse, void, { state: RootState }>(
    'cart/fetchCart', 
    async (_, { getState, rejectWithValue }) => {
        if (!getState().auth.userInfo) return rejectWithValue('Not logged in');
        try {
            const { data } = await API.get('/cart');
            return data.items ? data : { items: [] };
        } catch(error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to fetch cart');
        }
    }
);

export const addToCartDB = createAsyncThunk<CartApiResponse, { product: IProduct, qty: number, price: number }>(
    'cart/addToCartDB', 
    async ({ product, qty, price }, { rejectWithValue }) => {
        try {
            const cartItem = { 
                productId: product._id,
                name: product.name,
                image: product.images[0],
                price: price,
                qty
            };
            const { data } = await API.post('/cart', cartItem);
            return data;
        } catch(error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to add item');
        }
    }
);

export const removeFromCartDB = createAsyncThunk<CartApiResponse, string>(
    'cart/removeFromCartDB',
    async (productId, { rejectWithValue }) => {
        try {
            const { data } = await API.delete(`/cart/item/${productId}`);
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to remove item');
        }
    }
);

export const updateCartQuantityDB = createAsyncThunk<CartApiResponse, { productId: string; qty: number }>(
    'cart/updateCartQuantityDB',
    async ({ productId, qty }, { rejectWithValue }) => {
        try {
            const { data } = await API.put('/cart/item', { productId, qty });
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to update item quantity');
        }
    }
);

export const clearCartDB = createAsyncThunk<CartApiResponse, void>(
    'cart/clearCartDB',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await API.delete('/cart');
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to clear cart');
        }
    }
);

export const mergeCartDB = createAsyncThunk<CartApiResponse, CartItem[]>(
    'cart/mergeCartDB',
    async (guestCartItems, { rejectWithValue }) => {
        try {
            // Backend expects 'guestCartItems' as the key
            const { data } = await API.post('/cart/merge', { guestCartItems });
            localStorage.removeItem('cart_guest'); // Keep this cleanup logic
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Failed to merge carts');
        }
    }
);


const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    saveShippingAddress: (state, action) => {
        state.shippingAddress = action.payload;
        localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    savePaymentMethod: (state, action) => {
        state.paymentMethod = action.payload;
        localStorage.setItem('paymentMethod', JSON.stringify(action.payload));
    },
        clearCartOnLogout: (state) => {
        state.items = [];
        state.status = 'idle';
        state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
        .addCase(fetchCart.pending, (state) => { state.status = 'loading'; })
        .addCase(fetchCart.fulfilled, (state, action: PayloadAction<CartApiResponse>) => {
            state.status = 'succeeded';
            state.items = action.payload.items;
        })
        .addCase(fetchCart.rejected, (state, action) => {
            state.status = 'failed';
            state.error = action.payload as string;
        })

        .addMatcher(
            (action): action is PayloadAction<CartApiResponse> => 
                ['cart/addToCartDB/fulfilled', 'cart/removeFromCartDB/fulfilled', 'cart/mergeCartDB/fulfilled', 'cart/updateCartQuantityDB/fulfilled', 'cart/clearCartDB/fulfilled'].includes(action.type),
            (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload.items;
            }
        );
  },
});

export const { clearCartOnLogout, savePaymentMethod, saveShippingAddress } = cartSlice.actions;
export default cartSlice.reducer;