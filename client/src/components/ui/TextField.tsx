import type { ComponentProps } from "react";
import styles from "./TextField.module.css";

//typ props dla TextField - czyli input z dodatkową etykietą i błędami (& przeciecie dziala tylko dla type a dla interface nie)
type TextFieldProps = ComponentProps<"input"> & {
    id: string,
    label: string,
    errors?: string[]
};

//komponent TextField - input z etykietą i ewentualnymi błędami
export function TextField({ id, label, errors, className, ...rest} : TextFieldProps) {
    //!! rzutuje errors na boola (operator rzutowania na typ logiczny)
    const hasErrors = !!errors && errors.length > 0;
    const errorsId = `{$id}-errors`;
    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <input id={id} className={[styles.input, hasErrors && styles.invalid, className].filter(Boolean).join(" ")}
             {...rest} />
            {hasErrors && (
                <ul id = {errorsId} className={styles.errors}>
                    {errors.map((msg) => <li key={msg}>{msg}</li>)}
                </ul>
            )}
        </div>
    );
}