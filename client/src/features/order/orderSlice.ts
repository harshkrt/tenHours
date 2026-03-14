import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '@/api/axiosConfig';
import { getErrorMessage } from '@/lib/utils';
import { IOrder } from '@/types'; 

interface OrderState {
    orders: IOrder[];
    currentOrder: IOrder | null;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

const initialState: OrderState = {
    orders: [],
    currentOrder: null,
    status: 'idle',
    error: null,
};

// Async thunk to create an order
export const createOrder = createAsyncThunk<IOrder, Omit<IOrder, '_id' | 'user' | 'createdAt' | 'updatedAt'>>(
    'order/createOrder',
    async (orderData, { rejectWithValue }) => {
        try {
            const { data } = await API.post('/orders', orderData);
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getOrderDetails = createAsyncThunk<IOrder, string>(
    'orders/getOrderDetails',
    async (orderId, { rejectWithValue }) => {
        try {
            const { data } = await API.get(`/orders/${orderId}`);
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Could not fetch order');
        }
    }
);

export const getMyOrders = createAsyncThunk<IOrder[]>(
    'orders/getMyOrders',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await API.get('/orders/my-orders');
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error) || 'Could not fetch orders');
        }
    }
);

const orderSlice = createSlice({
    name: 'order',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Handle createOrder
            .addCase(createOrder.pending, (state) => { state.status = 'loading'; })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.currentOrder = action.payload; 
            })
            .addCase(createOrder.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            })
            // Handle getOrderDetails
            .addCase(getOrderDetails.pending, (state) => { state.status = 'loading'; })
            .addCase(getOrderDetails.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.currentOrder = action.payload;
            })
            .addCase(getOrderDetails.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            })
            // Handle getMyOrders
            .addCase(getMyOrders.pending, (state) => { state.status = 'loading'; })
            .addCase(getMyOrders.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.orders = action.payload; // Store the list of orders
            })
            .addCase(getMyOrders.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            });
    },
});

export default orderSlice.reducer;