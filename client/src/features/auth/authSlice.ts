import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ShippingAddress {
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

interface UserInfo {
  _id: string;
  token: string;
  name: string;
  email: string;
  role: "customer" | "wholesaler" | "admin";
  shippingAddress?: ShippingAddress;
}

interface AuthState {
    userInfo: UserInfo | null;
}

const initialState: AuthState = {
    //loading user info from localStorage if available
    userInfo: localStorage.getItem("userInfo")
    ? JSON.parse(localStorage.getItem("userInfo")!)
    : null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        //action for setting user credentials on login/signup
        setCredentials: (state, action: PayloadAction<UserInfo>) => {
            state.userInfo = action.payload;
            localStorage.setItem("userInfo", JSON.stringify(action.payload));
        },

        //action to clear user credentials on logout
        logout(state) {
            state.userInfo = null;
            localStorage.removeItem("userInfo");
            localStorage.removeItem("cart");
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

