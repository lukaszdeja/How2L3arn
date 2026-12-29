import { request } from "./client";
import type { Assignment, PersonSimple } from "../types/assignment";

//tresc zadania - tworzenie i modyfikowanie (do przesylania na backend utworzonych zadan)
export interface AssignmentData {
    title: string;
    description: string;
    materials: string[];
    deadline: string;
}

//cale api zadan
export const assignmentApi = {
    getAssignments: () => request<Assignment[]>("/assignments"),
    getMyStudents: () => request<PersonSimple[]>("/assignments/students"),
    createAssignment: (studentId: string, data: AssignmentData) => request<Assignment>(
        "/assignments", { method: "POST", body: JSON.stringify({ studentId, ...data}) }
    ),
    updateAssignment: (id: string, data: AssignmentData) => request<Assignment>(
        `/assignments/${id}`, { method: "PUT", body: JSON.stringify(data) }
    ),
    deleteAssignment: (id: string) => request<void>(`/assignments/${id}`, { method: "DELETE" }),

    //rozwiazania zadan (multipart/form-data (plik))
    submit: (id: string, text: string, file: File | null) => {
        const body = new FormData();
        body.append("text", text);
        if (file) {
            body.append("file", file);
        }
        return request<Assignment>(`/assignments/${id}/submission`, {
            //pierwsze i kazde kolejne przesylamy jako PUT zeby uproscic
            method: "PUT", body
        })
    },

    //ocenienie zadania
    grade: (id: string, grade: number, feedback: string) => request<Assignment>(
        `/assignments/${id}/grade`, { method: "PATCH", body: JSON.stringify({grade, feedback}) }
    ),
    //pobranie pliku
    fileUrl: (id: string) => `/api/assignments/${id}/file`,
}