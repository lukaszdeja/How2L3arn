import type { ComponentProps } from "react";
import styles from "./Button.module.css";

//tworzymy typ Props dla Buttonow ktory zawiera atrybuty zwyklego przycisku plus dodatkowo nasze 2 - wariant i dlugosc
type ButtonProps = ComponentProps<"button"> & {
    variant?: "primary" | "secondary",
    fullWidth? : boolean
};

//komponent przycisku - rozpakowujemy propsy do zmiennych, po = to wartosci domyslne
export function Button({variant = "primary", fullWidth = false, className, type = "button", ...rest} : ButtonProps) {
    //budujemy liste klas, operator && - jesli po lewej prawda zwraca prawa, a jesli nie to lewa, usuwamy puste wartosci fullWidth - filter
    const classes = [styles.button, styles[variant], fullWidth && styles.fullWidth, className]
    .filter(Boolean).join(" ");
    return <button type={type} className={classes} {...rest} /> 
}