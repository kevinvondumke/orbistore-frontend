import { useEffect } from "react";
import AppRouter from "./router/AppRouter";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { restoreSession } from "./features/auth/auth.service";
import "./App.css";

function App() {
  const dispatch = useAppDispatch();
  const { sessionStatus, error } = useAppSelector(state => state.auth);
  useEffect(() => { void dispatch(restoreSession()); }, [dispatch]);

  if (sessionStatus === "idle" || sessionStatus === "loading") {
    return <p role="status">Checking your session…</p>;
  }
  if (sessionStatus === "error") {
    return <main><p role="alert">{error}</p><button onClick={() => void dispatch(restoreSession())}>Retry</button></main>;
  }
  return <AppRouter />;
}

export default App;
