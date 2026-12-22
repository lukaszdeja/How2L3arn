//plik obsługujący zmianę statusów rezerwacji i reguły tych zmian
import type { BookingStatus } from "../models/booking.js";
import type { Role } from "../models/user.js";

//mozna zmienic status na 3 - poza oczekującą
type TargetStatus = Exclude<BookingStatus, "oczekująca">;

//reguły z jakich statusow mozna przejsc do kazdego statusu
const allowedFlow: Record<TargetStatus, BookingStatus[]> = {
    potwierdzona: ["oczekująca"],
    odrzucona: ["oczekująca"],
    anulowana: ["oczekująca", "potwierdzona"]
};

//reguły jakie statusy może ustawic dana rola
const allowedRoles: Record<Role, TargetStatus[]> = {
    "uczeń": ["anulowana"],
    korepetytor: ["potwierdzona", "odrzucona", "anulowana"],
    administrator: ["anulowana"]
};

//funkcja sprawdzajaca czy uzytkownik z dana rolą moze ustawic dany status
export function canRoleSetStatus(role: Role, status: TargetStatus) {
    return allowedRoles[role].includes(status);
}
//funkcja zwracajaca statusy z jakich mozna ustawic nowy
export function statusesBeforeNew(status: TargetStatus) {
    return allowedFlow[status]; 
}

//funkcja sprawdzajaca czy zmiana statusu zwalnia termin (anulowanie, odrzucenie)
export function releasesSlot(status: TargetStatus) {
    return status === "odrzucona" || status === "anulowana";
}