import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";
import type { RegisterData } from "../api/auth";
import { homePath } from "../routes/homePath";
import { AuthLayout } from "../components/layout/AuthLayout";
import { TextField } from "../components/ui/TextField";
import { Button } from "../components/ui/Button";
import { Alert } from "../components/ui/Alert";
import form from "../styles/form.module.css";
import { RoleChoice } from "../components/ui/RoleChoice";

//komponent strony rejestracji
export function RegisterPage() {
    //kontekst do rejestracji
    const { register } = useAuth();
    const navigate = useNavigate();

    //cały formularz jako stan aplikacji - typu RegisterData
    const [data, setData] = useState<RegisterData>({
        email: "",
        password: "",
        name: "",
        surname: "",
        role: "uczeń",
    });

    //ponownie czy kliknieto guzik - chroni przed podwójnymi żądaniami
    const [submit, setSubmit] = useState(false);

    //bledy zwrocone
    const [error, setError] = useState<string | null>(null);
    //bledy z walidacji z backendu przy konkretnych polach
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    //jedna funkcja do aktualizacji stanu formularza
    //parametr T - funkcję robimy jako generyczną tak żeby klucz musiał dziedziczyć po 
    //typach z RegisterData - dzięki temu nie da się administratora wpisac, bez tego by przepuscil zwykly string
    function update<T extends keyof RegisterData>(key: T, value: RegisterData[T]) {
        //aktualizujemy stan formularza, pozostałe pola bez zmian, tylko to które w danym wywołaniu się zmienilo sie zmienia
        setData((old) => ({...old, [key] : value}));
    }

    async function handleRegister(e: FormEvent<HTMLFormElement>) {
        //blokujemy standardowe wysyłanie formularza z odświeżaniem przez przeglądarkę
        e.preventDefault();
        setError(null);
        setSubmit(true);
        setFieldErrors({});
        try {
            //próba rejestracji 
            const user = await register(data);
            //przekierowanie na stronę domową
            navigate(homePath[user.role], { replace: true });
        } catch (err) {
            //ustawiamy informacje o błędach
            if (err instanceof ApiError) {
                setError(err.message);
                setFieldErrors(err.details ?? {}); //jezeli po lewej null to pusty obiekt
            } else {
                setError("Błąd połączenia z serwerem");
            }
        } finally {
            setSubmit(false);
        }
    }

    //zawartość strony rejestracji
    return (
        <AuthLayout title="Zarejestruj się" subtitle="Utwórz konto jako uczeń lub korepetytor"
        footer={<>Masz już konto? <Link to="/login">Zaloguj się</Link></>}>
            <form className={form.form} onSubmit={handleRegister}>
                <RoleChoice value={data.role} onChange={(role) => update("role", role)} />
                <div className={form.row}>
                    <TextField id="name" label="Imię" autoComplete="given-name" required value={data.name}
                    onChange={(e) => update("name", e.target.value)} errors={fieldErrors.name} />
                    <TextField id="surname" label="Nazwisko" autoComplete="family-name" required
                    value={data.surname} onChange={(e) => update("surname", e.target.value)} errors={fieldErrors.surname} />
                </div>
                <TextField id="email" label="Email" type="email" autoComplete="email" required
                value={data.email} onChange={(e) => update("email", e.target.value)} errors={fieldErrors.email} />
                <TextField id="password" label="Hasło" type="password" autoComplete="new-password" required
                value={data.password} onChange={(e) => update("password", e.target.value)} errors={fieldErrors.password} />
                {error && <Alert>{error}</Alert>}
                <Button type="submit" fullWidth disabled={submit}>
                {submit ? "Tworzenie konta…" : "Załóż konto"}
                </Button>
            </form>
        </AuthLayout>
    );
}