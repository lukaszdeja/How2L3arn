import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { homePath } from "../../routes/homePath";
import type { Role } from "../../types/user";
import { Button } from "../ui/Button";
import styles from "./AppLayout.module.css";

//menu nawigacji dla kazdej roli - tu bedziemy dodawac pozycje jeszcze
const navByRole: Record<Role, { to: string, label: string}[]> = {
    "uczeń": [{ to: "/uczen", label: "Mój panel" },
      { to: "/uczen/korepetytorzy", label: "Znajdź korepetytora" },
      { to: "/uczen/rezerwacje", label: "Moje rezerwacje" },
      { to: "/uczen/zadania", label: "Moje zadania" }
    ],
    korepetytor: [
      { to: "/korepetytor", label: "Mój panel" },
      { to: "/korepetytor/terminy", label: "Moje terminy"},
      { to: "/korepetytor/profil", label: "Mój profil" },
      { to: "/korepetytor/rezerwacje", label: "Rezerwacje" },
      { to: "/korepetytor/zadania", label: "Zadania" }
    ],
    administrator: [{ to: "/admin", label: "Panel administratora" }],
};

//komponent - layout całej aplikacji
export function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    //blokada na frontendzie
    if (!user) {
        return null;
    }
    async function handleLogout() {
        await logout();
        navigate("/login", { replace: true });
    }
      return (
      <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to={homePath[user.role]} className={styles.brand}>How2<span>L3arn</span></Link>
          <nav className={styles.nav} aria-label="Nawigacja główna">
            {navByRole[user.role].map((item) => (
              //NavLink Link ktory zna aktualny adres (wie czy jest aktywny)
              <NavLink key={item.to} to={item.to} end
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ""}`}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className={styles.user}>
            <p className={styles.userName}>
              <span>{user.name} {user.surname}</span>
              <span className={styles.role}>{user.role}</span>
            </p>
            <Button variant="secondary" className={styles.logout} onClick={handleLogout}>Wyloguj</Button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      </>
  );
}