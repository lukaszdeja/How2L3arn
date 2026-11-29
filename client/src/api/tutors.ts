//ten plik odpowiada za kominikacje z backendem dla api korepetytorów - przy użyciu generycznej metody request
import { request } from "./client";
import type { TutorData, TutorSimple } from "../types/tutor";

//obiekt obslugujacy to api - odpowiednie nazwy dla przesylania na odpowiednie endpointy
export const tutorsApi = {
    getMyProfile: () => request<TutorSimple>("/tutors/me"),
    updateMyProfile: (data: TutorData) => request<TutorSimple>(
        "/tutors/me", 
        { method: "PUT", body: JSON.stringify(data)}
    )
};