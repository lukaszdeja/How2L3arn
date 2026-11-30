import type { ComponentProps } from "react";
import styles from "./TextField.module.css"

//do propsow taga select dodajemy id i label
interface SelectProps extends ComponentProps<"select"> {
  id: string;
  label: string;
}

//komponent ladnego pola select
export function Select({id, label, className, children, ...rest} : SelectProps) {
    return (
        <div className={styles.field}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <select id={id} className={[styles.input, styles.select, className].filter(Boolean).join(" ")} 
            {...rest}>
                {children}
            </select>
        </div>
    );
}