import { z } from "zod";
import { SUBJECTS } from "../models/user.js";

//id - 24 znaki w systemie szesnastkowym
const objectIdPattern = z.string().regex(/^[a-f\d]{24}$/i, "Nieprawidłowy identyfikator");

//schemat do walidacji tworzonych obiektów rezerwacji
export const createBookingPattern = z.object({
    slotId: objectIdPattern,
    subject: z.enum(SUBJECTS),
    note: z.string().trim().max(500, "Wiadomość może mieć maksymalnie 500 znaków").default("")
});

//przy aktualizacji tylko poniższe 3 statusy są możliwe
export const updateBookingPattern = z.object({
    status: z.enum(["potwierdzona", "odrzucona", "anulowana"])
});