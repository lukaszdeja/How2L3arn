import styles from "./RoleChoice.module.css";
import type { RegisterData } from "../../api/auth";

type RegisterRole = RegisterData["role"];

const options: { value: RegisterRole; title: string; hint: string}[] = [
    { value: "uczeń", title: "Uczeń", hint: "Szukam korepetytora"},
    { value: "korepetytor", title: "korepetytor", hint: "Chcę prowadzić zajęcia"}
];

//komponent wyboru roli przy rejestracji
export function RoleChoice({ value, onChange } : { value: RegisterRole; onChange: (role: RegisterRole) => void}) {
    return (
        <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Rejestruję się jako</legend>
            <div className={styles.options}>
                {options.map((option) => (
                    //mapujemy opcje na "kartkę" (label otacza calosc zeby wystarczylo kliknac gdziekolwiek w kartke)
                    <label key={option.value} className={styles.option}>
                        <input type="radio" name="role" className={styles.radio} checked={value === option.value}
                        onChange={() => onChange(option.value)}/>
                        <span className={styles.optionTitle}>{option.title}</span>
                        <span className={styles.optionHint}>{option.hint}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}