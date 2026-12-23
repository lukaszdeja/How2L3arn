import { useState, useEffect, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { tutorsApi } from "../../api/tutors";
import { bookingApi } from "../../api/bookings";
import { ApiError } from "../../api/client";
import type { TutorSimple, Subject } from "../../types/tutor";
import type { Slot } from "../../types/slot";
import { formatDate, formatTime, groupByDay } from "../../utils/dates";
import { Select } from "../../components/ui/Select";
import { TextAreaField } from "../../components/ui/TextAreaField";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import styles from "./TutorDetailsPage.module.css";

//komponent - strona ze szczegółami korepetytora po kliknięciu na konkretnego korepetytora
//uczeń moze zobaczyc profil korepetytora i zarezerwowac lekcje
export function TutorDetailsPage() {
    //id korepetytora z adresu
    const { id } = useParams();
    //stan aplikacji - aktualnie wybrany korepetytor, zaladowane terminy, formularz bledy itd
    const [tutor, setTutor] = useState<TutorSimple | null>(null);
    const [slots, setSlots] = useState<Slot[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    //formularz
    const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
    const [subject, setSubject] = useState<Subject | "">("");
    const [note, setNote] = useState("");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    //przy wejsciu na strone ladujemy profil korepetytora oraz dostepne terminy jednoczesnie
    useEffect(() => {
        if (!id) {
            return;
        }
        //flaga sprawdzająca czy odpowiedz nalezy zignorowac - gdyby ktos szybko zmienial korepetytorow
        //i odpowiedz 1 nie zdazyla przyjsc przed kliknieciem 2
        let ignore = false;
        //wysylamy oba żądania jednoczesnie i czekamy tylko na to z nich ktore trwa dluzej
        //przyspiesza to dzialanie strony w stosunku do podwojnego await (wtedy bylaby suma czasow)
        //obydwu odpowiedzi
        Promise.all([tutorsApi.getTutor(id), tutorsApi.getTutorSlots(id)]).then(([tutorResult, slotsResult]) => {
            if (ignore) {
                return;
            }
            setTutor(tutorResult);
            setSlots(slotsResult);
            //jezeli korepetytor uczy tylko jednego przedmiotu to od razu go wybieramy
            const subjects = tutorResult.tutorData?.subjects ?? [];
            if (subjects.length === 1) {
                setSubject(subjects[0]);
            }
        }).catch((err) => {
            if (!ignore) {
                setLoadError(err instanceof ApiError && err.status === 404 ? "Nie znaleziono korepetytora" : "Nie udało się zaczytać danych");
            }
        }).finally(() => {
            if (!ignore) {
                setLoading(false);
            }
        });
        return () => {
            ignore = true;
        };
    }, [id]);

    //funkcja do wyboru terminu i zapisania go w stanie aplikacji
    function selectSlot(slot: Slot) {
        setSelectedSlot((prev) => (prev?.id === slot.id ? null : slot));
        setFormError(null);
        setSuccess(null);
    }

    async function bookSlot(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!selectedSlot) {
            return;
        }
        if (!subject) {
            setFormError("Wybierz przedmiot");
            return;
        }
        setFormError(null);
        setSaving(true);
        try {
            //probujemy zarezerwowac lekcje
            await bookingApi.createBooking({ slotId: selectedSlot.id, subject, note});
            //kasujemy zarezerwowany termin z listy wolnych terminow
            setSlots((prev) => prev.filter((s) => s.id !== selectedSlot.id));
            setSuccess(`Zarezerwowano termin: ${formatDate(new Date(selectedSlot.start))}, ${formatTime(new Date(selectedSlot.start))}.
            Korepetytor musi potwierdzić rezerwację.
            `);
            setSelectedSlot(null);
            setNote("");
        } catch (err) {
            if (err instanceof ApiError) {
                setFormError(err.message);
                //jesli ktos zajal termin szybciej niz my to usuwamy go z listy
                if (err.status === 409 && err.message.includes("zarezerwowany")) {
                    setSlots((prev) => prev.filter((s) => s.id !== selectedSlot.id));
                    setSelectedSlot(null);
                }
            } else {
               setFormError("Błąd połączenia z serwerem");
               console.error(err); 
            }
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p>Ładowanie...</p>;
    }
    if (loadError || !tutor?.tutorData) {
        return (
            <section className={styles.page}>
                <Alert>{loadError && "Ten korepetytor jeszcze nie wypełnił swojego profilu"}</Alert>
                <Link to="/uczen/korepetytorzy" className={styles.back}>Wróć do katalogu korepetytorów</Link>
            </section>
        );
    }

    const tutorData = tutor.tutorData;
    const initials = `${tutor.name[0] ?? ""}${tutor.surname[0] ?? ""}`.toUpperCase();

    return (
        <section className={styles.page}>
            <Link to="/uczen/korepetytorzy" className={styles.back}>Wróć do katalogu korepetytorów</Link>
            <article className={styles.profile}>
                <div className={styles.profileTop}>
                    <span className={styles.avatar}>
                        {initials}
                    </span>
                    <div>
                        <h1>{tutor.name} {tutor.surname}</h1>
                        <p className={styles.muted}>
                            { tutorData.levels.join(" - ") }
                        </p>
                    </div>
                    <p className={styles.price}>{tutorData.hourPrice} zł<span className={styles.priceUnit}>/ godz.</span></p>
                </div>
                <ul className={styles.tags}>
                    {tutorData.subjects.map((s) => <li key={s} className={styles.tag}>{s}</li>)}
                </ul>
                {tutorData.description && <p>{tutorData.description}</p>}
            </article>
            {success && <Alert variant="success">
                {success} <Link to="/uczen/rezerwacje">Zobacz rezerwacje</Link>    
            </Alert>}

            <h2 className={styles.sectionTitle}>Wolne terminy</h2>
            {slots.length === 0 ? (
                <p className={styles.empty}>Korepetytor nie ma aktualnie wolnych terminów</p>
            ) : (
                <ul className={styles.days}>
                    {groupByDay(slots).map(([day , daySlots]) => (
                        <li key={day}>
                            <h3 className={styles.dayTitle}>{formatDate(new Date(daySlots[0].start))}</h3>
                            <ul className={styles.slots}>
                                {daySlots.map((s) => (
                                    <li key={s.id}>
                                        <button type="button" className={styles.slotButton}
                                        onClick={() => selectSlot(s)}>
                                            {formatTime(new Date(s.start))} - {formatTime(new Date(s.end))}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            )}

            { selectedSlot && (
                <form className={styles.bookingForm} onSubmit={bookSlot} noValidate>
                    <h2 id="booking-title" className={styles.sectionTitle}>
                        Rezerwacja terminu: {formatDate(new Date(selectedSlot.start))}, {formatTime(new Date(selectedSlot.start))} - {formatTime(new Date(selectedSlot.end))}
                    </h2>
                    <Select id="booking-subject" label="Przedmiot" value={subject}
                    onChange={(e) => setSubject(e.target.value as Subject | "")}>
                        <option value="" disabled>Wybierz przedmiot</option>
                        {tutorData.subjects.map((s) => <option key={s}>{s}</option>)}
                    </Select>
                    <TextAreaField id="booking-note" label="Wiadomość dla korepetytora (nieobowiązkowa)"
                    hint={`${note.length}/300 znaków`} maxLength={300} placeholder="Czego chciałbyś sie nauczyć"
                    value={note} onChange={(e) => setNote(e.target.value)}/>
                    {formError && <Alert>{formError}</Alert>}
                    <div className={styles.formActions}>
                        <Button variant="secondary" onClick={() => setSelectedSlot(null)}>Anuluj</Button>
                        <Button type="submit" disabled={saving}>{saving ? "Rezerwowanie..." : "Zarezerwuj"}</Button>
                    </div>
                </form>
            )}
        </section>
    );
}