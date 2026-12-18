import { request } from "./client";
import type { Slot } from "../types/slot";

//obiekt api terminow - odpowiednie nazwy dla wywolywanych funkcji laczacych sie z backendem
export const slotsApi = {
    getMySlots: () => request<Slot[]>("/slots/me"),
    createSlot: (start: string, end: string) => request<Slot>("/slots", {
        method: "POST",
        body: JSON.stringify({start, end})
    }),
    deleteSlot: (id: string) => request<void>(`/slots/${id}`, {
        method: "DELETE"
    })
};