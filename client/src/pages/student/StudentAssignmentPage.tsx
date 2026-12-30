import { useState, useEffect } from "react";
import { assignmentApi } from "../../api/assignments";
import type { Assignment } from "../../types/assignment";
import { AssignmentCard } from "../../components/assignments/AssignmentCard";
import { SubmissionForm } from "../../components/assignments/SubmissionForm";
import { byDeadline, isGraded, isSubmitted, isWaiting } from "../../components/assignments/assignmentStatus";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import styles from "../../styles/page.module.css";

//komponent - strona zadan (uczen) - przesylanie rozwiazan
export function StudentAssignmentPage() {
    //stan aplikacji - zadania, ladowanie, bledy, id otwartego zadania
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [openId, setOpenId] = useState<string | null>(null);
    //po zaladowaniu strony wczytujemy zadania ucznia
    useEffect(() => {
        assignmentApi.getAssignments().then(setAssignments).catch(
            () => setError("Nie udało sie pobrać zadań")
        ).finally(() => setLoading(false))
    }, []);

    //po przeslaniu rozwiazania odswiezamy liste
    function afterSubmit(a: Assignment) {
        setAssignments((prev) => prev.map((as) => (as.id === a.id ? a : as)).sort(byDeadline));
        setOpenId(null);
    }

    //renderowanie karty z zadaniem
    function renderAssignment(a: Assignment) {
        const isOpen = openId === a.id;
        //czy mozna przeslac rozwiazanie (tylko przed ocenieniem)
        const canSubmit = !isGraded(a);
        return (
            <AssignmentCard assignment={a} personShown="tutor" actions={canSubmit && !isOpen && (
                <Button variant={isWaiting(a) ? "primary" : "secondary"}
                onClick={() => setOpenId(a.id)}>
                    {isWaiting(a) ? "Prześlij rozwiązanie" : "Popraw rozwiązanie"}
                </Button>
            )}>
            {isOpen && (
                <SubmissionForm assignment={a} onSubmission={afterSubmit} onCancel={() => setOpenId(null)} />
            )}
            </AssignmentCard>
        );
    }
    //renderowanie listy zadan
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
    const waitingAssignments = assignments.filter(isWaiting);
    const submittedAsignments = assignments.filter(isSubmitted);
    const gradedAssignments = assignments.filter(isGraded);
    return (
        <section className={styles.page}>
            <header className={styles.header}>
                <h1>Moje zadania</h1>
                <p className={styles.subtitle}>Zadania, które zadali Ci Twoi korepetytorzy. Rozwiązania można poprawiać dopóki nie zostaną ocenione</p>
            </header>
            { error && <Alert>{error}</Alert>}
            <section className={styles.section}>
                <h2 id="waiting-title" className={styles.sectionTitle}>
                    Do zrobienia: { waitingAssignments.length > 0 && <span className={styles.count}>
                        {waitingAssignments.length}
                    </span>}
                </h2>
                { renderAssignmentList(waitingAssignments, "Nie masz zadań do zrobienia")}
            </section>
            <section className={styles.section}>
                <h2 id="submitted-title" className={styles.section}>Oddane zadania, czekają na ocenę</h2>
                { renderAssignmentList(submittedAsignments, "Nie masz oddanych zadań czekających na ocenę")}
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