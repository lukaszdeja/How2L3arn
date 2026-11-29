import type { ComponentProps } from "react";
import styles from "./TextField.module.css";

//propsy dla pola textarea do wpisania opisu (tworzymy przez type zeby moc zastosowac & (przeciecie))
type TextAreaFieldProps = ComponentProps<"textarea"> & {
    id: string;
    label: string;
    hint: string;
    errors?: string[];
}

//komponent rozbudowanego pola textarea do wpisywania opisow z bledami i podpowiedziami
export function TextAreaField({id, label, hint, errors, className, ...rest} : TextAreaFieldProps) {
    const hasErrors = !!errors && errors.length > 0;
    const errorsId = `${id}-errors`;
    const hintId = `${id}-hint`;

    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <textarea id={id} 
            className={[styles.input, styles.textarea, hasErrors && styles.invalid, className].filter(Boolean).join(" ")}
            {...rest}/>
            {hint && <p id={hintId} className={styles.hint}>{hint}</p>}
            {hasErrors && (
            <ul id={errorsId} className={styles.errors}>
                {errors.map((msg) => <li key={msg}>{msg}</li>)}
            </ul>)}
        </div>
    );
}