import type { ObjectId } from "mongodb";
import { getDb } from "../config/database.js";
import type { Subject } from "./user.js";

//statusy rezerwacji
export const bookingStatuses = ["oczekująca", "potwierdzona", "odrzucona", "anulowana"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

//statusy aktywne (blokujące)
export const activeStatuses: BookingStatus[] = ["oczekująca", "potwierdzona"];

//interface - model rezerwacji zajęć
export interface Booking {
    _id?: ObjectId;
    slotId: ObjectId;
    tutorId: ObjectId;
    studentId: ObjectId;
    subject: Subject;
    note: string;
    status: BookingStatus;
    start: Date;
    end: Date;
    creationDate: Date;
    updateDate: Date;
}

//funkcja zwracająca kolekcję rezerwacji z bazy danych
export function bookingCollection() {
    return getDb().collection<Booking>("bookings");
}

//indeksy w kolekcji rezerwacji
export async function bookingIndexes() {
    //tworzymy indeks złożony - posortowane po id studenta a potem po dacie (rosnąco)
    await bookingCollection().createIndex({ studentId: 1, start: 1});
    //analogicznie indeks dla korepetytora
    await bookingCollection().createIndex({ tutorId: 1, start: 1});
    //indeks złożony blokujący stworzenie rezerwacji w tym samym terminie co inna aktywna rezerwacja
    await bookingCollection().createIndex({slotId: 1}, {
        unique: true, partialFilterExpression: { status: { $in: activeStatuses } }
    })
}

//interface obiektów osób wyświetlanych w rezerwacji - imie i nazwisko
export interface PersonSimple {
    _id: ObjectId;
    name: string;
    surname: string;
}

//interfejs rozszerzający rezerwację - dodatkowo imie i nazwisko ucznia i korepetytora
export interface BookingExtended extends Booking {
    studentData: PersonSimple;
    tutorData: PersonSimple; 
}

//funkcja zwracająca niewrazliwe i potrzebne dane rezerwacji
export function getBookingSimple(booking: BookingExtended) {
    const person = (p : PersonSimple) => ({
       id: p._id.toString(), name: p.name, surname: p.surname 
    });
    return {
        id: booking._id!.toString(),
        slotId: booking.slotId.toString(),
        subject: booking.subject,
        note: booking.note,
        status: booking.status,
        start: booking.start.toISOString(),
        end: booking.end.toISOString(),
        tutor: person(booking.tutorData),
        student: person(booking.studentData)
    }
}