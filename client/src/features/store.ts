import { configureStore } from "@reduxjs/toolkit";
import authReducer from './auth/authSlice';
import cartReducer from './cart/cartSlice';
import orderReducer from './order/orderSlice';
import addressReducer from './address/addressSlice';
import { useDispatch } from "react-redux";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        cart: cartReducer,
        order: orderReducer,
        addresses: addressReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();