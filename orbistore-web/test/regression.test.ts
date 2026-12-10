import test from "node:test";
import assert from "node:assert/strict";
import { AxiosError } from "axios";
import { configureStore } from "@reduxjs/toolkit";
import api from "../src/api/axios";
import auth, { login, signup, logout, restoreSession } from "../src/features/auth/auth.service";
import cart, { addToCart, removeFromCart } from "../src/features/cart/cart.service";
import order, { createOrder, createPaymentIntent } from "../src/features/orders/order.service";
import { store as appStore } from "../src/app/store";

const user = { id: "test-user", name: "Test Shopper", email: "test@example.test", role: "shopper" as const, tenantId: null, tenantRole: null };
const makeStore = () => configureStore({ reducer: { auth, cart, order } });

test("login and registration use the credentialed API client without storing a token", async () => {
  const paths: string[] = [];
  api.defaults.adapter = async config => {
    paths.push(config.url!);
    assert.equal(config.withCredentials, true);
    assert.equal(config.baseURL, "https://api.example.test/api");
    assert.equal(config.headers.get("Authorization"), undefined);
    return { data: { user }, status: 200, statusText: "OK", headers: {}, config };
  };
  const store = makeStore();
  await store.dispatch(login({ email: user.email, password: "test-password" })).unwrap();
  assert.deepEqual(store.getState().auth.user, user);
  assert.equal("token" in store.getState().auth, false);
  await store.dispatch(signup({ name: user.name, email: user.email, password: "test-password" })).unwrap();
  assert.deepEqual(paths, ["/auth/login", "/auth/register"]);
});

test("reload restores the server user and logout calls the API", async () => {
  const paths: string[] = [];
  api.defaults.adapter = async config => {
    paths.push(config.url!);
    return { data: { user }, status: 200, statusText: "OK", headers: {}, config };
  };
  const store = makeStore();
  await store.dispatch(restoreSession()).unwrap();
  assert.deepEqual(store.getState().auth.user, user);
  assert.equal(store.getState().auth.sessionStatus, "ready");
  await store.dispatch(logout()).unwrap();
  assert.equal(store.getState().auth.user, null);
  assert.deepEqual(paths, ["/auth/me", "/auth/logout"]);
});

test("401 clears local state without recursively requesting logout; server error field is displayed", async () => {
  appStore.dispatch(login.fulfilled({ user }, "test", { email: user.email, password: "" }));
  let calls = 0;
  api.defaults.adapter = async config => {
    calls++;
    throw new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, undefined, {
      status: 401, statusText: "Unauthorized", data: { error: "Invalid login credentials" }, headers: {}, config,
    });
  };
  await appStore.dispatch(login({ email: user.email, password: "wrong" }));
  assert.equal(calls, 1);
  assert.equal(appStore.getState().auth.user, null);
  assert.equal(appStore.getState().auth.error, "Invalid login credentials");
  const store = makeStore();
  await store.dispatch(restoreSession()).unwrap();
  assert.equal(store.getState().auth.sessionStatus, "ready");
  assert.equal(store.getState().auth.user, null);
});

test("failed logout retains user and reports failure instead of pretending the cookie was cleared", async () => {
  const store = makeStore();
  store.dispatch(login.fulfilled({ user }, "test", { email: user.email, password: "" }));
  api.defaults.adapter = async () => { throw new Error("Network unavailable"); };
  await store.dispatch(logout());
  assert.deepEqual(store.getState().auth.user, user);
  assert.match(store.getState().auth.error!, /Logout failed/);
  await store.dispatch(restoreSession());
  assert.equal(store.getState().auth.sessionStatus, "error");
});

test("order and payment requests share the API client and send product quantities only", async () => {
  const store = makeStore();
  const requests: { url: string; body: unknown }[] = [];
  api.defaults.adapter = async config => {
    assert.equal(config.withCredentials, true);
    requests.push({ url: config.url!, body: JSON.parse(config.data) });
    return { data: config.url === "/orders" ? { _id: "order-1" } : { paymentIntentId: "pi_test", clientSecret: "test_secret" }, status: 200, statusText: "OK", headers: {}, config };
  };
  await store.dispatch(createOrder({ items: [{ product: "product-1", quantity: 2 }] })).unwrap();
  const payment = await store.dispatch(createPaymentIntent("order-1")).unwrap();
  assert.equal(payment.clientSecret, "test_secret");
  assert.deepEqual(requests, [
    { url: "/orders", body: { items: [{ product: "product-1", quantity: 2 }] } },
    { url: "/payments/create-intent", body: { orderId: "order-1" } },
  ]);
});

test("cart totals are recomputed rather than accumulated across additions", () => {
  const item = { productId: "one", name: "Coffee", price: 10, quantity: 1 };
  let state = cart(undefined, addToCart(item));
  state = cart(state, addToCart(item));
  assert.equal(state.total, 20);
  state = cart(state, addToCart({ ...item, productId: "two", price: 5 }));
  assert.equal(state.total, 25);
  state = cart(state, removeFromCart("one"));
  assert.equal(state.total, 5);
});
