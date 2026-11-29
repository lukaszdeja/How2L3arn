//ten komponent to layout karty na stronach logowania i rejestracji

import type { ReactNode } from "react";
import styles from "./AuthLayout.module.css";

//tutaj interfejs tworzymy przed funkcją a nie w nawiasach bo jest długi
interface AuthLayoutProps {
    title: string;
    subtitle: string;
    footer: ReactNode;
    children: ReactNode;
};

export function AuthLayoutProps({title, subtitle, footer, children}: AuthLayoutProps) {
    return (
        <main className={styles.page}>
            <p className={styles.brand}>How2<span>L3arn</span></p>
            <section className={styles.card}>
                <header className={styles.header}>
                    <h1 className={styles.title}>{title}</h1>
                    <p className={styles.subtitle}>{subtitle}</p>
                </header>
               {children}
               <p className={styles.footer}>{footer}</p> 
            </section>
        </main>
    );
}

