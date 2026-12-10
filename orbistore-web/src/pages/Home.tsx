import { Link } from "react-router-dom";
import orbistoreLogo from "../assets/SVG/orbistore-logo-01.svg";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logout } from "../features/auth/auth.service";

function Home() {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector(state => state.auth);
  return (
    <main className="home-base">
      <img src={orbistoreLogo} alt="Orbistore" width={500} />
      {user ? (
        <>
          <p>Signed in as {user.name}</p>
          <button disabled={loading} onClick={() => void dispatch(logout())}>
            {loading ? "Signing out…" : "Sign out"}
          </button>
        </>
      ) : <Link to="/login">Sign in</Link>}
      {error && <p role="alert">{error}</p>}
    </main>
  );
}

export default Home;
