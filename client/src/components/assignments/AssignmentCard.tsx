import type { ReactNode } from "react";
import type { Assignment } from "../../types/assignment";
import { assignmentApi } from "../../api/assignments";
import { formatDate, formatTime } from "../../utils/dates";
import { StatusCirc } from "../ui/StatusCirc";
import { assignmentStatusRules, gradeNames, fileSizeFormat } from "./assignmentStatus";
import styles from "./AssignmentCard.module.css";

//propsy komponentu - zadanie, pokazana osoba, guziki
interface AssignmentCardProps {
    assignment: Assignment;
    personShown: "tutor" | "student";
    actions?: ReactNode;
    children?: ReactNode; //formularze odpowiednie przekazywane przez strony kor. lub uczn.
}

//wyswietlane daty
function formatWhen(iso: string) {
    const date = new Date(iso);
    return `${formatDate(date)}, ${formatTime(date)}`;
}

//komponent - kartka (pojedyncze zadanie na panelach)
export function AssignmentCard({ assignment, personShown, actions, children } : AssignmentCardProps) {
    //wypakowujemy z obiektu assignment potrzebne rzeczy - przeslanie, osobe do pokazania i status
    const { submission } = assignment;
    const person = assignment[personShown];
    const status = assignmentStatusRules[assignment.status];

    return (
        <article className={styles.card}>
            <header className={styles.header}>
                <div className={styles.heading}>
                    <h3 className={styles.title}>{assignment.title}</h3>
                    <p className={styles.meta}>
                        { personShown === "student" ? "Uczeń" : "Korepetytor" }: {person.name} {person.surname}
                        {"  "} termin: <time dateTime={assignment.deadline}>{formatWhen(assignment.deadline)}</time>
                    </p>
                </div>
                <StatusCirc color={status.color}>{status.label}</StatusCirc>
            </header>
            {assignment.description && <p className={styles.text}>{assignment.description}</p> }
            {assignment.materials.length > 0 && (
                <div className={styles.block}>
                    <h4 className={styles.blockTitle}>Materiały</h4>
                    <ul className={styles.links}>
                        {assignment.materials.map((l) => (
                            <li key={l}>
                                <a href={l} target="_blank" rel="noopener noreferrer">{l}</a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            { submission && (
                <div className={styles.block}>
                    <h4 className={styles.blockTitle}>
                        Rozwiązanie <span className={styles.muted}>oddane {formatWhen(submission.submissionDate)}</span>
                    </h4>
                    {submission.text && <p className={styles.text}>{submission.text}</p>}
                    {submission.file && (
                        <a className={styles.file} href={assignmentApi.fileUrl(assignment.id)} >
                            Pobierz plik: {submission.file.name} ({fileSizeFormat(submission.file.size)})
                        </a>
                    )}
                </div>
            )}
            { assignment.grade !== null && (
                <div className={`${styles.block} ${styles.grade}`}>
                    <p>
                        Ocena: <strong className={styles.gradeValue}>{assignment.grade}</strong> ({gradeNames[assignment.grade]})
                    </p>
                    { assignment.feedback && <p className={styles.text}>{assignment.feedback}</p>}
                </div>
            )}
            { children }
            { actions && <div className={styles.actions}>{actions}</div> }
        </article>
    );
}