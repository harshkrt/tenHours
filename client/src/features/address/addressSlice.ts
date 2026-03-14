import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "@/api/axiosConfig";
import { IAddress } from "@/types";
import { getErrorMessage } from "@/lib/utils";

interface AddressState {
  addresses: IAddress[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: AddressState = {
  addresses: [],
  status: "idle",
  error: null,
};

export const fetchAddresses = createAsyncThunk(
  "addresses/fetchAll",
  async () => (await API.get("/addresses")).data
);

export const addAddress = createAsyncThunk(
  "addresses/add",
  async (address: Omit<IAddress, "_id">) =>
    (await API.post("/addresses", address)).data
);


export const updateAddress = createAsyncThunk(
    "addresses/update",
    async ({ addressId, addressData }: { addressId: string, addressData: Partial<IAddress> }, { rejectWithValue }) => {
        try {
            const { data } = await API.put(`/addresses/${addressId}`, addressData);
            return data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const deleteAddress = createAsyncThunk(
  "addresses/delete",
  async (addressId: string) =>
    (await API.delete(`/addresses/${addressId}`)).data
);

const addressSlice = createSlice({
  name: "addresses",
  initialState,
  reducers: {
    clearAddresses: (state) => {
      state.addresses = [];
      state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        (action) =>
          action.type.startsWith("addresses/") &&
          action.type.endsWith("/pending"),
        (state) => {
          state.status = "loading";
        }
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("addresses/") &&
          action.type.endsWith("/fulfilled"),
        (state, action: { type: string; payload: IAddress[] }) => {
          state.status = "succeeded";
          state.addresses = action.payload;
        }
      )
      // Match any rejected state
      .addMatcher(
        (action) =>
          action.type.startsWith("addresses/") &&
          action.type.endsWith("/rejected"),
        (state, action: { type: string; payload: string | null }) => {
          state.status = "failed";
          state.error = action.payload as string;
        }
      );
  },
});

export const { clearAddresses } = addressSlice.actions;
export default addressSlice.reducer;
