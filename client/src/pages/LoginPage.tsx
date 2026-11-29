import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import { homePath } from "../routes/homePath";
import { AuthLayout } from "../components/layout/AuthLayout";
import { TextField } from "../components/ui/TextField";
import { Button } from "../components/ui/Button";
import { Alert } from "../components/ui/Alert";
import form from "../styles/form.module.css";

//komponent strony logowania
export function LoginPage() {
    //kontekst udostepniony z AuthContext - czy ktos jest zalogowany
    const { login } = useAuth();
    const navigate = useNavigate();
    //email, haslo - jako stan aplikacji
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    //po kliknieciu zaloguj zmiana - określa czy logowanie trwa (czy kliknieto guzik)
    //zabezpiecza przed podwójnym kliknieciem - podwójnym żądaniem
    const [submit, setSubmit] = useState(false);
    //bledy zwrocone
    const [error, setError] = useState<string | null>(null);

    async function handleLogin(e: FormEvent<HTMLFormElement>) {
        //blokujemy standardowe wysłanie formularza przez przeglądarkę
        e.preventDefault();
        setError(null);
        setSubmit(true);
        try {
            //próba wykonania logowania
            const user = await login(email, password);
            //przekierowanie na home page użytkownika
            navigate(homePath[user.role], { replace: true });
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Błąd połączenia z serwerem");
        } finally {
            //niezaleznie czy sie uda czy nie, cofamy submit na false
            setSubmit(false);
        }
    }
    //kod jsx komponentu - html i komponenty
    return (
        <AuthLayout title="Zaloguj się" subtitle="Witaj! Podaj dane logowania"
        footer={<>Nie masz konta? <Link to="/register">Zarejestruj się</Link></>}>
            <form className={form.form} onSubmit={handleLogin}>
                <TextField id="email" label="Email" type="email" autoComplete="email"
                required value={email} onChange={(e) => setEmail(e.target.value)}/>
                <TextField id="password" label="Hasło" type="password" autoComplete="current-password"
                required value={password} onChange={(e) => setPassword(e.target.value)}/>
                { error && <Alert>{error}</Alert>}
                <Button type="submit" fullWidth disabled={submit}>
                    {submit ? "Logowanie..." : "Zaloguj się"}
                </Button>
            </form>
        </AuthLayout>
    );
} 