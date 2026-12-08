import { Link, NavLink, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import AuthDialog from "./auth/AuthDialog.jsx";
import Button from "./Button.jsx";

function Brand({ footer = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-navy">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-base text-white" aria-hidden="true">✚</span>
      carepoint
      {footer && <span className="sr-only"> home</span>}
    </Link>
  );
}

function Header() {
  const { user, setUser, openAuth, toast } = useAuth();
  const navigate = useNavigate();

  async function logout() {
    try {
      await api("/api/logout", { method: "POST" });
      setUser(null);
      navigate("/");
      toast("You are logged out.");
    } catch (error) {
      toast(error.message);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-[68px] items-center justify-between sm:h-[72px]">
          <Brand />
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 sm:flex" aria-label="Main navigation">
            <NavLink to="/doctors" className={({ isActive }) => isActive ? "text-brand-600" : "hover:text-brand-600"}>Find a doctor</NavLink>
            {user && <NavLink to="/appointments" className={({ isActive }) => isActive ? "text-brand-600" : "hover:text-brand-600"}>My appointments</NavLink>}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden max-w-36 truncate text-sm font-semibold text-slate-600 md:block">{user.name}</span>
                <Button variant="quiet" className="px-3" onClick={logout}>Log out</Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="px-3 sm:px-5" onClick={() => openAuth("login")}>Log in</Button>
                <Button className="px-3 sm:px-5" onClick={() => openAuth("signup")}>Sign up</Button>
              </>
            )}
          </div>
        </div>
        <nav className="flex items-center justify-center gap-8 border-t border-slate-100 py-2.5 text-xs font-semibold text-slate-600 sm:hidden" aria-label="Mobile navigation">
          <NavLink to="/doctors">Find a doctor</NavLink>
          {user && <NavLink to="/appointments">My appointments</NavLink>}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-slate-500 sm:px-8">
        <Brand footer />
        <p>Thoughtful care, made simple.</p>
        <span>© {new Date().getFullYear()} CarePoint Health</span>
      </div>
    </footer>
  );
}

export default function Layout({ children }) {
  const { authDialog, closeAuth, setUser, toast, toastMessage } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {authDialog && (
        <AuthDialog
          mode={authDialog.mode}
          destination={authDialog.destination}
          onClose={closeAuth}
          onSuccess={(user) => {
            setUser(user);
            closeAuth();
            toast(authDialog.mode === "signup" ? "Your account is ready." : "Welcome back.");
          }}
        />
      )}
      {toastMessage && <div className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-card" role="status" aria-live="polite">{toastMessage}</div>}
    </div>
  );
}
