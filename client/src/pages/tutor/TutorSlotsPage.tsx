import { useState, useEffect, type FormEvent } from "react";
import { slotsApi } from "../../api/slots";
import { ApiError } from "../../api/client";
import type { Slot } from "../../types/slot";
import { formatDate, formatTime, groupByDay, toInputTypeDate } from "../../utils/dates";
import { TextField } from "../../components/ui/TextField";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import styles from "./TutorSlotsPage.module.css";

const slotDurations = [30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180];

//komparator do sortowania po datach startu
const compareDates = (a: Slot, b: Slot) => a.start.localeCompare(b.start);

//komponent strony terminów korepetytora
export function TutorSlotsPage() {
    //stan aplikacji - ladowanie, terminy, bledy
    const [slots, setSlots] = useState<Slot[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    //formularz - stan
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    //domyslnie godzina
    const [duration, setDuration] = useState(60);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [success, setSuccess] = useState(false);

    //id usuwanego terminu zeby zablokowac przycisk
    const [deletingId, setDeletingId] = useState<string | null>(null);

    //po wejsciu na strony ladujemy terminy
    useEffect(() => {
        slotsApi.getMySlots().then(setSlots).catch(
            () => setLoadError("Nie udało się pobrać terminów")
        ).finally(() => setLoading(false));
    }, []);

    async function addSlot(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});
        setSuccess(false);

        if (!date || !time) {
            setFormError("Podaj dzień i godzinę rozpoczęcia terminu");
            return;
        }
        //czas rozpoczęcia terminu
        const start = new Date(`${date}T${time}`);
        //wyliczony czas końca terminu
        const end = new Date(start.getTime() + duration * 60000);   

        setSaving(true);
        try {
            const newSlot = await slotsApi.createSlot(start.toISOString(), end.toISOString());
            setSlots((pr) => [...pr, newSlot].sort(compareDates));
            setTime("");
            setSuccess(true);
        } catch (err) {
            if (err instanceof ApiError) {
                setFormError(err.message);
                setFieldErrors(err.details ?? {});
            } else {
                setFormError("Błąd połączenia z serwerem");
            }
        } finally {
            setSaving(false);
        }
    }

    async function deleteSlot(id: string) {
        setDeletingId(id);
        try {
            await slotsApi.deleteSlot(id);
            setSlots((pr) => pr.filter(
                (slot) => slot.id !== id
            ));
        } catch (err) {
            setLoadError(err instanceof ApiError ? err.message : "Błąd połączenia z serwerem");
        } finally {
            setDeletingId(null);
        }
    }

    const datesErrors = [...(fieldErrors.start ?? []), ...(fieldErrors.end ?? [])];

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Moje terminy</h1>
                <p className={styles.subtitle}>
                    Dodaj terminy, w których możesz prowadzić zajęcia, aby uczniowie mogli je rezerwować.
                </p>
            </header>
            <section className={styles.card}>
                <h2 id="add-slot-title" className={styles.cardTitle}>Dodaj termin</h2>
                <form className={styles.addForm} onSubmit={addSlot} noValidate>
                    <TextField id="slot-date" label="Data" type="date" value={date} 
                    min={toInputTypeDate(new Date())} onChange={(e) => setDate(e.target.value)} />
                    <TextField id="slot-time" label="Godzina rozpoczęcia" type="time" value={time} 
                    step={900} onChange={(e) => setTime(e.target.value)} />  
                    <Select id="slot-duration" label="Czas trwania zajęć" value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}>
                        {slotDurations.map((d) => <option key={d} value={d}>
                            {d} minut
                        </option>)}
                    </Select>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Dodawanie..." : "Dodaj termin"}
                    </Button>
                </form>
                {(formError || success) && (
                    <div className={styles.formMessages}>
                        {formError && (
                            <Alert>
                                {formError}
                                {datesErrors.length > 0 && `: ${datesErrors.join(", ")}`}
                            </Alert>
                        )}
                        {success && <Alert variant="success">Termin został dodany</Alert>}
                    </div>
                )}
            </section>
            {loadError && <Alert>{loadError}</Alert>}

            {loading ? (
                <p>Ładowanie terminów...</p>
            ) : slots.length === 0 ? (
                <p className={styles.empty}>Nie ma terminów do załadowania</p>
            ) : (
                <ul className={styles.days}>
                    {groupByDay(slots).map(([day , daySlots]) => (
                        <li key={day}>
                            <h2 className={styles.dayTitle}>
                                {formatDate(new Date(daySlots[0].start))}
                            </h2>
                            <ul className={styles.slots}>
                                {daySlots.map((slot) => (
                                    <li key={slot.id} className={styles.slot}>
                                        <span className={styles.time}>
                                            {formatTime(new Date(slot.start))} – {formatTime(new Date(slot.end))}
                                        </span>
                                        <span className={`${styles.status} ${slot.isBooked ? styles.booked : styles.free}`}>
                                            {slot.isBooked ? "Zarezerwowany" : "Wolny"}
                                        </span>
                                        {!slot.isBooked && (
                                            <Button variant="secondary" className={styles.slotAction} disabled={deletingId === slot.id}
                                            onClick={() => deleteSlot(slot.id)}>
                                                {deletingId === slot.id ? "Usuwanie..." : "Usuń"}
                                            </Button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            )
            }
        </section>
    );
}