import { useEffect, useState } from "react";
import { tutorsApi, type TutorFilters } from "../../api/tutors";
import { SUBJECTS, LEVELS, type Subject, type Level, type TutorSimple } from "../../types/tutor";
import { Select } from "../../components/ui/Select";
import { TextField } from "../../components/ui/TextField";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { TutorCard } from "../../components/tutors/TutorCard";
import styles from "./TutorCatalogPage.module.css";

//interface filtrow wyszukiwania
interface Filters {
    //unia typow - Subject albo pusty string
    subject: Subject | "";
    level: Level | "";
    maxPrice: string;
}

//funkcja konwertujaca filtry z interfejsu na typy pasujace do api
function filtersToApi(form: Filters) : TutorFilters {
    const price = Number(form.maxPrice);
    return {
        subject: form.subject || undefined,
        level: form.level || undefined,
        maxPrice: form.maxPrice !== "" && price > 0 ? price : undefined
    }
}

//komponent strony katalogu instruktorow
export function TutorCatalogPage() {
    //stan ustawionych filtrow
    const [filters, setFilters] = useState<Filters>({subject: "", level: "", maxPrice: ""});
    //stan zaczytanych korepetytorow
    const [tutors, setTutors] = useState<TutorSimple[]>([]);
    //stan czy jeszcze ladujemy
    const [loading, setLoading] = useState(true);
    //stan bledow
    const [error, setError] = useState<string | null>(null);

    //pobieranie korepetytorow przy wejsciu na strone i przy kazdej zmianie filtrow
    useEffect(() => {
        //zmienna do ignorowania zapytan zanim dotrze odpowiedz - zeby przy klikaniu wielu filtrow
        //nie wysylac zbyt wielu zapytan
        let ignore = false;
        tutorsApi.getTutors(filtersToApi(filters)).then((result) => {
            //pomijamy odpowiedz na stare filtry
            if (ignore) {
                return;
            }
            setTutors(result);
            setError(null);
        }).catch(() => {
            if (!ignore) {
                setTutors([]);
                setError("Nie udało się odczytać listy korepetytorów");
            }
        }).finally(() => {
            if (!ignore) {
                setLoading(false);
            }
        });
        return () => {
            ignore = true;
        };
    }, [filters]);

    //generyczna funkcja do aktualizacji stanu wybranych filtrow
    function update<T extends keyof Filters>(key: T, value: Filters[T]) {
        setFilters((old) => ({...old, [key] : value}));
    }
    //czy sa ustawione jakies filtry
    const hasFilters = filters.subject !== "" || filters.level !== "" || filters.maxPrice !== "";

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Znajdź korepetytora dla siebie</h1>
                <p className={styles.subtitle}>Wybierz przedmiot, poziom i cenę, a pokażemy pasujące osoby.</p>
            </header>
            <form className={styles.filters} role="search" onSubmit={(e) => { e.preventDefault(); }}>
                <Select id="subject" label="Przedmiot" value={filters.subject}
                onChange={(e) => update("subject", e.target.value as Subject | "")}>
                    <option value="">Wszystkie</option>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
                <Select id="level" label="Poziom" value={filters.level}
                onChange={(e) => update("level", e.target.value as Level | "")}>
                    <option value="">Wszystkie</option>
                    {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </Select>
                <TextField id="maxPrice" label="Maskymalna stawka (zł/godz.)" type="number" inputMode="numeric"
                min={31} step={1} placeholder="bez limitu" value={filters.maxPrice}
                onChange={(e) => update("maxPrice", e.target.value)} />
                <Button variant="secondary" disabled={!hasFilters} onClick={() => setFilters({subject: "", level: "", maxPrice: ""})}>
                    Wyczyść filtry
                </Button>
            </form>
            {error && <Alert>{error}</Alert>}
            {loading ? (
                <p>Ładowanie...</p>
            ) : tutors.length === 0 ? (
                <p className={styles.empty}>
                    {hasFilters ? "Brak korepetytorów spełniających kryteria. Spróbuj zmienić filtry." : "Nie ma jeszcze żadnych korepetytorów."}
                </p>
            ) : (
                <>
                <p className={styles.count}>Znaleziono: {tutors.length} korepetytorów</p>
                <ul className={styles.grid}>
                    {tutors.map((tutor) => tutor.tutorData && (
                        <li key={tutor.id}>
                            <TutorCard tutor={tutor} tutorData={tutor.tutorData}/>
                        </li>
                    ))}
                </ul>
                </>
            )}
        </section>
    );
}
