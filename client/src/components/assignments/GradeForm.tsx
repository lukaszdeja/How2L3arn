import { useState, type FormEvent } from "react";
import { assignmentApi } from "../../api/assignments";
import { ApiError } from "../../api/client";
import type { Assignment } from "../../types/assignment";
import { Select } from "../ui/Select";
import { TextAreaField } from "../ui/TextAreaField";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Alert";
import { gradeNames } from "./assignmentStatus";
import styles from "./AssignmentForms.module.css";


//propsy formualrza oceniania
interface GradeFormProps {
    assignment: Assignment;
    onGraded: (a: Assignment) => void;
    onCancel: () => void;
}

const grades = [1, 2, 3, 4, 5, 6];

//komponent - formularz do oceny zadan przez korepetytora
export function GradeForm({ assignment, onGraded, onCancel } : GradeFormProps) {
    //stan - ocena, komentarz, zapis, bledy
    //domyslnie 5
    const [grade, setGrade] = useState(assignment.grade ?? 5);
    const [feedback, setFeedback] = useState(assignment.feedback);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    //przeslanie oceny zadania
    async function gradeAssignment(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setSaving(true);
        try {
            //proba przeslania oceny
            const result = await assignmentApi.grade(assignment.id, grade, feedback);
            onGraded(result);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Błąd połączenia z serwerem");
        } finally {
            setSaving(false);
        }
    }
    //do id
    const prefix = `grade-${assignment.id}`;
    return (
        <form className={styles.panel} onSubmit={gradeAssignment}>
            <Select id={`${prefix}-grade`} label="Ocena" value={grade}
            onChange={(e) => setGrade(Number(e.target.value))}>
                {grades.map((g) => (
                    <option key={g} value={g}>{g} ({gradeNames[g]})</option>
                ))}
            </Select>
            <TextAreaField id={`${prefix}-feedback`} label="Komentarz (opcjonalny)" 
            value={feedback} hint="Komentarz" maxLength={2000}
            onChange={(e) => setFeedback(e.target.value)}/>
            {error && <Alert>{error}</Alert>}
            <div className={styles.buttons}>
                <Button type="submit" disabled={saving}>
                    {saving ? "Ocenianie" : "Oceń zadanie"}
                </Button>
                <Button variant="secondary" onClick={onCancel} disabled={saving}>
                    Anuluj
                </Button>
            </div>
        </form>
    );
}