import type { BookingStatus, Booking } from "../../types/booking";
import type { CircleColor } from "../ui/StatusCirc";

//rekord zasad wyswietlania kazdego ze statusow rezerwacji na frontendzie
export const StatusRules : Record<BookingStatus, { label: string, color: CircleColor }> = {
    "oczekująca": { label: "Oczekuje na potwierdzenie", color: "warning"},
    potwierdzona: { label: "Potwierdzona", color: "success" },
    odrzucona: { label: "Odrzucona", color: "danger" },
    anulowana: { label: "Anulowana", color: "muted"}
};

//funkcja sprawdzająca czy rezerwację można jeszcze w jakis sposob zmienic
export function isBookingActive(booking: Booking, now = Date.now()) {
    const active = booking.status === "oczekująca" || booking.status === "potwierdzona";
    return active && new Date(booking.start).getTime() > now;
}