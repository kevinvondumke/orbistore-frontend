import { configureStore } from "@reduxjs/toolkit";
import api from "../api/axios";
import authReducer, { logout } from "../features/auth/auth.service";
import cartReducer from "../features/cart/cart.service";
import orderReducer from "../features/orders/order.service";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    order: orderReducer,
  },
});

api.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch(logout());
    }

    return Promise.reject(error);
  },
);

// ROOT STATE / APP DISPATCH TYPES (REVOLT)
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
