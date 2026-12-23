import type { ReactNode } from "react";
import styles from "./StatusCirc.module.css";

export type CircleColor = "success" | "primary" | "warning" | "danger" | "muted";

//komponent kolorowych kropeczek (statusy rezerwacji)
export function StatusCirc({color, children} : { color: CircleColor; children: ReactNode}) {
    return <span className={`${styles.status} ${styles[color]}`}>{ children }</span>
}