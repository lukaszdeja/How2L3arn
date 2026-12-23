import { useState, useEffect } from "react";
import { bookingApi } from "../api/bookings";
import { ApiError } from "../api/client";
import type { Booking, TargetStatus } from "../types/booking";
import { useAuth } from "../context/AuthContext";
import { BookingCard } from "../components/bookings/bookingCard";
import { isBookingActive } from "../components/bookings/bookingStatus";
import { Button } from "../components/ui/Button";
import { Alert } from "../components/ui/Alert";
import styles from "./BookingPage.module.css";

//kompomnent - strona rezerwacji - kazdy widzi swoje rezerwacje ze statusami
export function BookingPage() {
    const { user } = useAuth();
    const isTutor = user?.role === "korepetytor";
    //stan aplikacji - rezerwacje, ladowanie, bledy
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    //id rezerwacji z którą coś robimy (zmieniamy) - zeby zablokowac przyciski na czas requesta
    const [changedBookingId, setChangedBookingId] = useState<string | null>(null);
    //na początek zaczytujemy rezerwacje
    useEffect(() => {
        bookingApi.getBookings().then(setBookings).catch(
            () => setError("Nie udało się zaczytać twoich rezerwacji")
        ).finally(() => setLoading(false));
    }, []);

    //funkcja modyfikująca status rezerwacji poprzez api
    async function changeStatus(booking: Booking, status: TargetStatus) {
        if (status === "odrzucona") {
            if (!window.confirm("Czy na pewno chcesz odrzucić rezerwację?")) {
                return;
            }
        }

        if (status === "anulowana") {
            if (!window.confirm("Czy na pewno chcesz anulować rezerwację?")) {
                return;
            }
        }

        setError(null);
        setChangedBookingId(booking.id);
        try {
            const updatedBooking = await bookingApi.updateBooking(booking.id, status);
            //podmieniamy zaczytane rezerwacje po zmianie
            setBookings((prev) => prev.map((b) => (b.id === updatedBooking.id ? updatedBooking : b)));
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Błąd połączenia z serwerem");
        } finally {
            setChangedBookingId(null);
        }
    }

    //podzial rezerwacji wedlug statusow - aktywne oraz historyczne nieaktywne oddzielnie
    const upcoming = bookings.filter((b) => isBookingActive(b));
    //oczekujace
    const pending = upcoming.filter((b) => b.status === "oczekująca");
    //potwierdzone
    const confirmed = upcoming.filter((b) => b.status === "potwierdzona");
    //pozostale
    const others = bookings.filter((b) => !isBookingActive(b)).reverse();

    //funkcja zwracajaca mozliwe guziki (aktywnosci)
    function buttonsForBooking(booking: Booking) {
        const isChanged = booking.id === changedBookingId;
        if (!isBookingActive(booking)) {
            return undefined;
        }
        return (
            <>
                {isTutor && booking.status === "oczekująca" && (
                    <>
                        <Button disabled={isChanged} onClick={() => changeStatus(booking, "potwierdzona")}>
                            Potwierdź
                        </Button>
                        <Button variant="secondary" disabled={isChanged} onClick={
                            () => changeStatus(booking, "odrzucona")
                        }> Odrzuć </Button>
                    </>
                )}
                {(!isTutor || booking.status === "potwierdzona") && (
                    <Button variant="secondary" disabled={isChanged} onClick={
                        () => changeStatus(booking, "anulowana")
                    }>Anuluj</Button>
                )}
            </>
        );
    }
    //ta sama strona dla ucznia i korepetytora wyswielta odpowiednio
    const personShown = isTutor ? "student" : "tutor";

    function renderList(items: Booking[], emptyText: string) {
        if (items.length === 0) {
            return <p className={styles.empty}>{emptyText}</p>;
        }
        return (
            <ul className={styles.list}>
                {items.map((b) => (
                    <li key={b.id}>
                        <BookingCard booking={b} personShown={personShown} actions={buttonsForBooking(b)} />
                    </li>
                ))}
            </ul>
        );
    }

    if (loading) {
        return <p>Ładowanie rezewacji...</p>
    }

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Twoje rezerwacje</h1>
                <p className={styles.subtitle}>
                    {isTutor ? "Potwierdzaj prośby uczniów i zarządzaj nadchodzącymi zajęciami." : 
                    "Twoje nadchodzące zajęcia i historia rezerwacji."}
                </p>
            </header>

            { error && <Alert>{error}</Alert>}
            {isTutor ? (
                <>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            Prośby o rezerwację {pending.length > 0 && <span className={styles.count}>{pending.length}</span> }
                        </h2>
                        {renderList(pending, "Brak nowych próśb.")}
                    </section>
                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            Nadchodzące zajęcia
                        </h2>
                        {renderList(confirmed, "Brak umówionych zajęć")}
                    </section>
                </>
            ) : (
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>
                        Nadchodzące zajecia
                    </h2>
                    {renderList(upcoming, "Nie masz zaplanowanych zajęć. Zarezerwuj najpierw u korepetytora")}
                </section>
            )}
            {others.length > 0 && (
                <details className={styles.history}>
                    <summary>
                        Historia ({others.length})                
                    </summary>
                    {renderList(others, "")}
                </details>
            )}
        </section>
    );
}