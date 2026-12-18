//interface terminu zgodny z bazą danych i z backendem
export interface Slot {
    id: string;
    tutorId: string;
    start: string;
    end: string;
    isBooked: boolean;
}