import type { ReactNode } from "react";
import styles from "./Alert.module.css";

//komponent komunikatu po akcji - dla sukcesu lub bledu inny styl
export function Alert({ variant = "error", children } : {variant?: "error" | "success", children: ReactNode}) {
    return ( 
        <p role={variant === "error" ? "alert" : "status"}
        className={`${styles.alert} ${styles[variant]}`}>
            {children}
        </p>
    );
}