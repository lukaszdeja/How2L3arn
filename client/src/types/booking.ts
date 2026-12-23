import type { Subject } from "./tutor";

//typy związane z rezerwacjami (odwzorowanie backendu)

export type BookingStatus = "oczekująca" | "potwierdzona" | "odrzucona" | "anulowana";
export type TargetStatus = Exclude<BookingStatus, "oczekujaca">;

interface Person {
    id: string;
    name: string;
    surname: string;
}

export interface Booking {
    id: string;
    slotId: string;
    subject: Subject;
    note: string;
    status: BookingStatus;
    start: string;
    end: string;
    tutor: Person;
    student: Person
}