import { request } from "./client";
import type { Booking, TargetStatus } from "../types/booking";
import type { Subject } from "../types/tutor";

//uproszczona rezerwacja - rzeczy które się klika na frontendzie (to przyjmuje backend)
export interface NewBooking {
    slotId: string;
    subject: Subject;
    note: string;
}

//obiekt z funkcjami obsługującymi api rezerwowania terminów
export const bookingApi = {
    getBookings: () => request<Booking[]>("/bookings"),
    createBooking: (bookingData: NewBooking) => request<Booking>("/bookings", {
        method: "POST", body: JSON.stringify(bookingData)
    }),
    updateBooking: (id: string, status: TargetStatus) => request<Booking>(`/bookings/${id}`, {
        method: "PATCH", body: JSON.stringify({status})
    })
};