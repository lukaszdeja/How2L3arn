import { useState, type FormEvent } from "react";
import { assignmentApi } from "../../api/assignments";
import { ApiError } from "../../api/client";
import type { Assignment } from "../../types/assignment";
import { TextAreaField } from "../ui/TextAreaField";
import { TextField } from "../ui/TextField";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Alert";
import { acceptedFiles, maxFileSize } from "./assignmentStatus";
import styles from "./AssignmentForms.module.css"

//interface - propsy formularza ucznia
interface SubmissionFormProps {
    assignment: Assignment;
    onSubmission: (a: Assignment) => void;
    onCancel: () => void
}

//komponent - formularz do wysylania rozwiazan przez ucznia (nowych lub poprawionych)
export function SubmissionForm({ assignment, onSubmission, onCancel } : SubmissionFormProps) {
    //poprzednio wyslany plik
    const prevFile = assignment.submission?.file ?? null;
    //stan aplikacji - przeslany tekst, plik, bledy, czy przesylamy, 
    const [text, setText] = useState(assignment.submission?.text ?? "");
    const [file, setFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    
    //przeslanie rozwiazania
    async function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setFieldErrors({});

        //jesli nic nie wyslano to odrzucamy
        if (!text.trim() && !file && !prevFile) {
            setError("Dodaj rozwiązanie - tekst lub plik");
            return;
        }
        //zabezpieczenie przed zbyt duzym plikiem
        if (file && file.size > maxFileSize) {
            setFieldErrors({ file: ["Maksymalny rozmiar pliku to 5 MB"]});
            return;
        }

        setSaving(true);
        try {
            //proba przeslania zadania
            const result = await assignmentApi.submit(assignment.id, text, file);
            onSubmission(result);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
                setFieldErrors(err.details ?? {});
            } else {
                setError("Błąd połączenia z serwerem");
            }
        } finally {
            setSaving(false);
        }
    }
    //do id
    const prefix = `submission-${assignment.id}`;
    return (
        <form className={styles.panel} onSubmit={submit} noValidate>
            <TextAreaField id={`${prefix}-text`} label="Treść rozwiązania" value={text}
            onChange={(e) => setText(e.target.value)} maxLength={10000} errors={fieldErrors.text}
            hint="Treść zadania"/>
            <div>
                <TextField id={`${prefix}-file`} label="Plik (opcjonalny)" type="file" accept={acceptedFiles}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)} errors={fieldErrors.file} />
                <p className={styles.hint}>
                    pdf, jpg, png lub docx, maksymalnie 5MB.
                    {prevFile && ` Obecny plik: ${prevFile.name}. Możesz wybrać nowy aby go zastąpić.`}
                </p>
            </div>
            {error && <Alert>{error}</Alert>}
            <div className={styles.buttons}>
                <Button type="submit" disabled={saving}>
                    {saving ? "Wysyłanie" : "Wyślij rozwiązanie"}
                </Button>
                <Button variant="secondary" onClick={onCancel} disabled={saving}>
                    Anuluj
                </Button>
            </div>
        </form>
    );
}