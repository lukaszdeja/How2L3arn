import type { ReactNode } from "react";
import type { Booking } from "../../types/booking";
import { StatusCirc } from "../ui/StatusCirc";
import { StatusRules } from "./bookingStatus";
import styles from "./bookingCard.module.css";
import { formatDateShort, formatTime } from "../../utils/dates";

interface BookingCardProps {
    booking: Booking;
    //jeden komponent wystarczy dla obu ról - prop personShown decyduje
    //dla ucznia pokazujemy korepetytora i na odwrot dla korepetytora
    personShown: "tutor" | "student";
    //to wyswietla przyciski na karcie - strona decyduje jakie przyciski i przekazuje kartce
    actions?: ReactNode;
}

//komponent - pojedyncza kartka na podstronie pokazujacej wszystkie rezerwacje
export function BookingCard({ booking, personShown, actions } : BookingCardProps) {
    const start = new Date(booking.start);
    const end = new Date(booking.end);
    const person = booking[personShown];
    const status = StatusRules[booking.status];

    return (
        <article className={styles.card}>
            <p className={styles.when}>
                <time className={styles.day} dateTime={booking.start}>
                    {formatDateShort(start)}
                </time>
                <span className={styles.time}>
                    {formatTime(start)} - {formatTime(end)}
                </span>
            </p>
            <div className={styles.info}>
                <h3 className={styles.title}>
                    {person.name} {person.surname} <span className={styles.subject}>
                        - {booking.subject}
                    </span>
                </h3>
                <StatusCirc color={status.color}>{status.label}</StatusCirc>
                { booking.note && <p className={styles.note}>
                    "{booking.note}"
                </p> }
            </div>
            {actions && <div className={styles.actions}> {actions}</div>}
        </article>
    );
}