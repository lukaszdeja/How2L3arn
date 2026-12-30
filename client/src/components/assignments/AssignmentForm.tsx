import { useState, type FormEvent } from "react";
import { assignmentApi, type AssignmentData } from "../../api/assignments";
import { ApiError } from "../../api/client";
import type { Assignment, PersonSimple } from "../../types/assignment";
import { toInputTypeDatetime } from "../../utils/dates";
import { Select } from "../ui/Select";
import { TextField } from "../ui/TextField";
import { Button } from "../ui/Button";
import { Alert } from "../ui/Alert";
import formStyles from "../../styles/form.module.css";
import styles from "./AssignmentForms.module.css";
import { TextAreaField } from "../ui/TextAreaField";


//propsy formularza
interface AssignmentFormProps {
    students: PersonSimple[];
    //czy edytujemy zadanie czy nowe
    editing: Assignment | null;
    onSaved: (a: Assignment) => void;
    onCancel: () => void;
}

//komponent - formularz do tworzenia zadan lub edytowania przez korepetytora
export function AssignmentForm({ students, editing, onSaved, onCancel } : AssignmentFormProps) {
    //stan aplikacji - uczen ktoremu zadajemy, dane zadania, bledy, zapis, sukces
    //jezeli edytujemy zadanie to jego danymi wypelniamy stan
    const [studentId, setStudentId] = useState(editing?.student.id ?? "");
    const [title, setTitle] = useState(editing?.title ?? "");
    const [description, setDescription] = useState(editing?.description ?? "");
    const [materials, setMaterials] = useState(editing?.materials.join("\n") ?? "");
    const [deadline, setDeadline] = useState(editing ? toInputTypeDatetime(new Date(editing.deadline)) : "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [success, setSuccess] = useState(false);

    //przeslanie zadania (tworzenie, edytowanie zadania)
    async function sendAssignment(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError(null);
        setFieldErrors({});
        setSuccess(false);
        //bez ucznia odrzucamy
        if (!editing && !studentId) {
            setFieldErrors({ studentId: ["Wybierz ucznia"] });
            return;
        }
        //tak samo bez podanego terminu
        if (!deadline) {
            setFieldErrors({ deadline: ["Podaj termin oddania"]});
        }
        //dane zadania
        const assignmentData: AssignmentData = {
            title, description,
            materials: materials.split("\n").map((m) => m.trim()).filter(Boolean),
            deadline: new Date(deadline).toISOString()
        };
        setSaving(true);
        try {
            //probujemy utworzyc albo edytowac zadanie
            const result = editing ? await assignmentApi.updateAssignment(editing.id, 
            assignmentData) : await assignmentApi.createAssignment(studentId, assignmentData);
            onSaved(result);
            //czyscimy tresc po stworzeniu nowego zadania
            if (!editing) {
                setTitle("");
                setDescription("");
                setMaterials("");
                setDeadline("");
                setSuccess(true);
            }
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

    return (
        <form className={formStyles.form} onSubmit={sendAssignment} noValidate>
            { editing ? (
                <p>Uczeń: 
                    <strong>{editing.student.name} {editing.student.surname} </strong>
                </p>
            ) : (
                <div>
                    <Select id="assignment-student" label="Uczeń" value={studentId}
                    onChange={(e) => setStudentId(e.target.value)} >
                        <option value="">Wybierz ucznia</option>
                        {students.map((s) => (
                            <option key={s.id} value={s.id}>{s.name} {s.surname}</option>
                        ))}
                    </Select>
                    {fieldErrors.studentId && <Alert>{fieldErrors.studentId.join(" ")}</Alert>}
                </div>
            )}
            <div className={formStyles.row}>
                <TextField id="assignment-title" label="Tytuł" value={title}
                onChange={(e) => setTitle(e.target.value)} maxLength={100}
                errors={fieldErrors.title} />
                <TextField id="assignment-deadline" label="Termin oddania" type="datetime-local"
                value={deadline} min={toInputTypeDatetime(new Date())} onChange={(e) => setDeadline(e.target.value)}
                errors={fieldErrors.deadline} />
                <TextAreaField id="assignment-desc" hint="Treśc" label="Treść zadania" value={description}
                onChange={(e) => setDescription(e.target.value)} maxLength={5000}
                errors={fieldErrors.description} />
                <TextAreaField id="assignment-materials" hint="Linki w osobnych liniach"
                label="Materiały (opcjonalne)" value={materials} rows={3}
                onChange={(e) => setMaterials(e.target.value)} errors={fieldErrors.materials} />
                { error && <Alert>{error}</Alert> }
                { success && <Alert variant="success">Zadano zadanie</Alert> }
                <div className={styles.buttons}>
                    <Button type="submit" disabled={saving}>
                        { saving ? "Dodawanie" : editing ? "Zaktualizuj zadanie" : "Utwórz zadanie"}
                    </Button>
                    { editing && <Button variant="secondary" onClick={onCancel} disabled={saving}>
                        Anuluj
                    </Button> }
                </div>
            </div>
        </form>
    );
}