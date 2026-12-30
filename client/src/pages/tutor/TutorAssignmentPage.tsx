import { useState, useEffect, useRef } from "react";
import { assignmentApi } from "../../api/assignments";
import { ApiError } from "../../api/client";
import type { Assignment, PersonSimple } from "../../types/assignment";
import { AssignmentCard } from "../../components/assignments/AssignmentCard";
import { AssignmentForm } from "../../components/assignments/AssignmentForm";
import { GradeForm } from "../../components/assignments/GradeForm";
import { byDeadline, isGraded, isWaiting, isSubmitted } from "../../components/assignments/assignmentStatus";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import styles from "../../styles/page.module.css";

//komponent - strona korepetytora do zadawania i oceniania zadan uczniow
export function TutorAssignmentPage() {
    //stan aplikacji - zadania, uczniowie, ladowanie, bledy, edytowane zadanie (do childa)
    //id do oceny, zadanie do usuniecia lub edytowania
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [students, setStudents] = useState<PersonSimple[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [editing, setEditing] = useState<Assignment | null>(null);
    const [gradingId, setGradingId] = useState<string | null>(null);
    const [currentAssignmentId, setCurrentAssignmentId] = useState<string | null>(null);
    //referencja do aktualnie wyswietlanego formularza (do przewijania strony)
    const formRef = useRef<HTMLElement>(null);

    //po wejsciu na strone zaczytujemy z backendu zadania i uczniow
    useEffect(() => {
        Promise.all([assignmentApi.getAssignments(), assignmentApi.getMyStudents()]).then(
            ([loadedAssignments, loadedStudents]) => {
                setAssignments(loadedAssignments);
                setStudents(loadedStudents);
            }
        ).catch(() => setError("Nie udało się pobrać danych")).finally(
            () => setLoading(false)
        )
    }, []);

    //funkcja pomocnicza podmieniajaca obiekt zadania na jego wersje z serwera
    function replaceAssignment(a: Assignment) {
        setAssignments((prev) => prev.map((as) => (as.id === a.id ? a : as)).sort(byDeadline));
    }
    //po przeslaniu formularza - podmieniamy na wersje z serwera lub dodajemy jesli to nowe zadanie
    function afterSend(a: Assignment) {
        if (editing) {
            replaceAssignment(a);
            setEditing(null);
        } else {
            setAssignments((prev) => [...prev, a].sort(byDeadline));
        }
    }
    //po kliknieciu edycji - ustawiamy stan i przewijamy do odpowiedniego formularza
    function edit(a: Assignment) {
        setEditing(a);
        formRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    //usuniecie zadania
    async function deleteAssignment(a: Assignment) {
        if (!window.confirm(`Czy na pewno chcesz usunąć zadanie: ${a.title}`)) {
            return;
        }
        setError(null);
        setCurrentAssignmentId(a.id);
        try {
            await assignmentApi.deleteAssignment(a.id);
            setAssignments((prev) => prev.filter((as) => as.id !== a.id));
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Błąd połączenia z serwerem");
        } finally {
            setCurrentAssignmentId(null);
        }
    }

    //funkcja renderujaca odpowiednio dostosowany komponent kartki z zadaniem
    function renderAssignment(a: Assignment) {
        const isGrading = gradingId === a.id;
        const isCurrent = currentAssignmentId === a.id;
        let buttons = null;
        if (isWaiting(a)) {
            buttons = (
                <>
                    <Button variant="secondary" onClick={() => edit(a)} disabled={isCurrent}>
                        Edytuj
                    </Button>
                    <Button variant="secondary" onClick={() => deleteAssignment(a)} disabled={isCurrent}>
                        Usuń
                    </Button>
                </>
            );
        } else if (!isGrading) {
            buttons = (
                <Button variant={isGraded(a) ? "secondary" : "primary"} onClick={() => setGradingId(a.id)}>
                    {isGraded(a) ? "Zmień ocenę" : "Oceń zadanie"}
                </Button>
            )
        }

        return (
            <AssignmentCard assignment={a} personShown="student" actions={buttons}>
                {isGrading && (
                    <GradeForm assignment={a} onGraded={(u) => {
                        replaceAssignment(u);
                        setGradingId(null)
                    }} onCancel={() => setGradingId(null)} />
                )}
            </AssignmentCard>
        );
    }
    //pomocnicza funkcja renderujaca listy zadan (do oceny i nieocenione)
    function renderAssignmentList(assignments: Assignment[], textEmpty: string) {
        if (assignments.length === 0) {
            return <p className={styles.empty}>{textEmpty}</p>;
        }
        return (
            <ul className={styles.list}>
                {assignments.map((a) => <li key={a.id}>{renderAssignment(a)}</li>)}
            </ul>
        );
    }
    if (loading) {
        return <p>Ładowanie</p>;
    }
    //podzial na sekcje
    const assignmentsToGrade = assignments.filter(isSubmitted);
    const watingAssignments = assignments.filter(isWaiting);
    const gradedAssignments = assignments.filter(isGraded).reverse();
    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Zadania</h1>
                <p className={styles.subtitle}>
                    Zadawaj zadania swoim uczniom i oceniaj rozwiązania.
                </p>
            </header>
            {error && <Alert>{error}</Alert>}
            <section ref={formRef} className={styles.card}>
                <h2 id="assignment-form-title" className={styles.sectionTitle}>
                    {editing ? "Edytuj zadanie" : "Utwórz zadanie"}
                </h2>
                {students.length === 0 && !editing ? (
                    <p className={styles.subtitle}>
                        Nie masz jeszcze uczniów, którym można zadać zadania.
                    </p>
                ) : (
                    <AssignmentForm key={editing?.id ?? "newAssignment"} students={students}
                    editing={editing} onSaved={afterSend} onCancel={() => setEditing(null)} />
                )}
            </section>
            <section className={styles.section}>
                <h2 id="grade-title" className={styles.sectionTitle}>
                    Do oceny: {assignmentsToGrade.length > 0 && 
                    <span className={styles.count}>{assignmentsToGrade.length}</span>}
                </h2>
                {renderAssignmentList(assignmentsToGrade, "Nie ma rozwiązań do oceny.")}
            </section>
            <section className={styles.section}>
                <h2 id="waiting-title" className={styles.sectionTitle}>
                    Zadania bez przesłanych rozwiązań.
                </h2>
                {renderAssignmentList(watingAssignments, "Brak zadań czekających na rozwiązanie.")}
            </section>
            {gradedAssignments.length > 0 && (
                <details className={styles.history}>
                    <summary>Ocenione ({gradedAssignments.length})</summary>
                    {renderAssignmentList(gradedAssignments, "")}
                </details>
            )}
        </section>
    );
}