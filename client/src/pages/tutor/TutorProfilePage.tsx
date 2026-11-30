//strona z formularzem do wypełnienia profilu instruktora

import { useEffect, useState, type FormEvent } from "react";
import { tutorsApi } from "../../api/tutors";
import { ApiError } from "../../api/client";
import { SUBJECTS, LEVELS, type Subject, type Level } from "../../types/tutor";
import { ChoiceMulti } from "../../components/ui/ChoiceMulti";
import { TextField } from "../../components/ui/TextField";
import { TextAreaField } from "../../components/ui/TextAreaField";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import form from "../../styles/form.module.css";
import styles from "./TutorProfilePage.module.css";

//interfejs definiujący stan formularza
interface TutorDataForm {
    subjects: Subject[];
    levels: Level[];
    hourPrice: string;
    description: string;
}

//maksymalna dlugosc opisu
const descriptionMaxLength = 1000;

//komponent strony
export function TutorProfilePage() {
    //stan formularza
    const [tutorData, setTutorData] = useState<TutorDataForm>({subjects: [], levels: [], hourPrice: "", description: ""});
    //stan ladowania danych
    const [loading, setLoading] = useState(true);
    //stan ladowania bledow
    const [loadError, setLoadError] = useState<string | null>(null);
    //stan zapisu danych
    const [saving, setSaving] = useState(false);
    //stan bledow zapisu
    const [error, setError] = useState<string | null>(null);
    //stan czy udalo sie zapisac
    const [success, setSuccess] = useState(false);
    //stan bledy poszczegolnych pol
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

    //useEffect laduje aktualne dane korepetytora przy ladowaniu strony i wypelnia nimi formularz
    useEffect(() => {
        tutorsApi.getMyProfile().then((tutor) => {
            //jezeli korepetytor nie ma zadnych danych to po prostu zostawiamy pusty formularz
            if (!tutor.tutorData) {
                return;
            }
            const { subjects, levels, hourPrice, description } = tutor.tutorData;
            //nadpisujemy stan formularza
            setTutorData({ subjects, levels, hourPrice: String(hourPrice), description });
        }).catch(() => {
            setLoadError("Nie udało się wczytać danych");
        }).finally(() => {
            setLoading(false);
        })
    }, []); //pusta tablica zaleznosci - ladujemy raz na poczatku

    //funkcja generyczna do aktualizacji stanu formularza po zmianie ktoregokolwiek z pol - klucz dziedziczy typy
    //dzieki temu nie da sie innego przedmiotu ani poziomu dodac
    function update<T extends keyof TutorDataForm>(key: T, value: TutorDataForm[T]) {
        //dopisujemy nowa wartosc do stanu formularza
        setTutorData((old) => ({...old, [key] : value}));
        //stan sukcesu na falsz zeby znikal komunikat zapisano
        setSuccess(false);
    }

    //funkcja obslugujaca przeslanie formularza
    async function handleTutorData(e: FormEvent<HTMLFormElement>) {
        //blokujemy domyslne przeslanie z odswiezeniem
        e.preventDefault();
        setError(null);
        setSaving(true);
        setFieldErrors({});
        setSuccess(false);
        try {
            await tutorsApi.updateMyProfile({
                subjects: tutorData.subjects,
                levels: tutorData.levels,
                hourPrice: Number(tutorData.hourPrice), //na number zmieniamy bo funkcja z api wymaga liczby
                description: tutorData.description
            });
            setSuccess(true);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
                setFieldErrors(err.details ?? {}); //jesli puste (null coalescing) to pusty obiekt z prawej
            } else {
                setError("Błąd połączenia z serwerem");
            }
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p>Ładowanie...</p>
    }

    if (loadError) {
        return <Alert>{loadError}</Alert>
    }

    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Mój profil</h1>
                <p className={styles.subtitle}>
                    Uzupełnij profil, aby uczniowie mogli Cię wyszukiwać
                </p>
            </header>
            <form className={`${form.form} ${styles.card}`} onSubmit={handleTutorData} noValidate>
                <ChoiceMulti
                name="subjects"
                legend="Przedmioty"
                options={SUBJECTS}
                selected={tutorData.subjects}
                onChange={(subjects) => update("subjects", subjects)}
                errors={fieldErrors.subjects} />
                <ChoiceMulti
                name="levels"
                legend="Poziomy"
                options={LEVELS}
                selected={tutorData.levels}
                onChange={(levels) => update("levels", levels)}
                errors={fieldErrors.levels} />
                <div className={styles.price}>
                    <TextField 
                    id="hourPrice"
                    label="Stawka za godzinę w PLN"
                    type="number"
                    inputMode="numeric"
                    min={31}
                    max={200}
                    step={1}
                    value={tutorData.hourPrice}
                    onChange={(e) => update("hourPrice", e.target.value)}
                    errors={fieldErrors.hourPrice} />
                </div>
                <TextAreaField 
                id="description"
                label="O mnie"
                hint={`${tutorData.description.length}/${descriptionMaxLength} znaków`}
                maxLength={descriptionMaxLength}
                value={tutorData.description}
                onChange={(e) => update("description", e.target.value)}
                errors={fieldErrors.description} />

                {error && <Alert>{error}</Alert>}
                {success && <Alert variant="success">Profil został zapisany</Alert>}
                <div className={styles.actions}>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Zapisywanie…" : "Zapisz profil"}
                    </Button>
                </div>
            </form>
        </section>
    );
}