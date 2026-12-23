//ten plik odpowiada za kominikacje z backendem dla api korepetytorów - przy użyciu generycznej metody request
import { request } from "./client";
import type { Level, Subject, TutorData, TutorSimple } from "../types/tutor";
import type { Slot } from "../types/slot";

//interface filtrow wyszukwiania korepetytorow
export interface TutorFilters {
    subject?: Subject;
    level?: Level;
    maxPrice?: number; 
}

//obiekt obslugujacy to api - odpowiednie nazwy dla przesylania na odpowiednie endpointy
export const tutorsApi = {
    getTutors: (filters: TutorFilters = {}) => {
        //budujemy zapytanie get - parametry filtrow (klasa do budowania adresow url)
        const params = new URLSearchParams();
        if (filters.subject) {
            params.set("subject", filters.subject);
        }
        if (filters.level) {
            params.set("level", filters.level);
        }
        if (filters.maxPrice !== undefined) {
            params.set("maxPrice", String(filters.maxPrice));
        }
        const query = params.toString();
        return request<TutorSimple[]>(query ? `/tutors?${query}` : "/tutors");
    },
    getMyProfile: () => request<TutorSimple>("/tutors/me"),
    updateMyProfile: (data: TutorData) => request<TutorSimple>(
        "/tutors/me", 
        { method: "PUT", body: JSON.stringify(data)}
    ),
    getTutor: (id: string) => request<TutorSimple>(`/tutors/${id}`),
    getTutorSlots: (id: string) => request<Slot[]>(`/tutors/${id}/slots`)
};