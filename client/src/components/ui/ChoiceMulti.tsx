import styles from "./ChoiceMulti.module.css";

//ten plik to uniwersalny komponent wyboru wielokrotnego z wielu opcji
//po prostu ladnie ostylowane checkboxy - wykorzystywane np do zaznaczenia wielu przedmiotow, poziomow itd

//interface propsow - generyczny parametr T to typ opcji (np Subjects, Levels itd)
interface ChoiceMultiProps<T extends string> {
    name: string;
    legend: string;
    //readonly - glebokie consty
    options: readonly T[];
    selected: T[];
    onChange: (selected: T[]) => void;
    errors?: string[]; 
}

//komponent wielokrotnego wyboru - generyczny z tego samego powodu co interfejs (zaleznie od typu opcji)
export function ChoiceMulti<T extends string>({name, legend, options, selected, onChange, errors} : ChoiceMultiProps<T>) {
    //dodaje lub usuwa z listy po kliknieciu
    function toggle(option: T) {
        //komponent nie przechowuje stanu, tylko zapisuje w props nowa tablice
        onChange(selected.includes(option) ? selected.filter((item) => item !== option) : [...selected, option]);
    }

    //konwersja na boola (!!)
    const hasErrors = !!errors && errors.length > 0;
    const errorsId = `${name}-errors`;

    return (
        <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>{legend}</legend>
            <div className={styles.options}>
                {options.map((option) => (
                    <label key={option} className={styles.chip}>
                        <input type="checkbox" name={name} value={option} className={styles.input}
                        checked={selected.includes(option)} onChange={() => toggle(option)} />
                        {option}
                    </label>
                ))}
            </div>
            {hasErrors && (
                <ul className={styles.errors} id={errorsId}>
                    {errors.map((msg) => <li key={msg}>{msg}</li>)}
                </ul>
            )}
        </fieldset>
    );
}