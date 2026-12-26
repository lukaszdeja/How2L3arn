import { z } from "zod";

//walidacja id obiektow
const objectIdPattern = z.string().regex(/^[a-f\d]{24}$/i, "Nieprawidłowe id");
//daty
const isoDate = z.iso.datetime({ offset: true, message: "Nieprawidłowa data" }).transform((text) => new Date(text));

//walidacja tresci zadania od korepetytora
const assignmentFields = z.object({
    title: z.string().trim().min(5, "Tytuł musi mieć co najmniej 5 znaków").max(100, "Tytuł nie może mieć więcej niż 100 znaków"),
    description: z.string().trim().max(5000, "Opis może mieć maksymalnie 5000 znaków"),
    materials: z.array(z.url("Nieprawidłowy link")).max(10, "Maksymalnie 10 linków").default([]),
   deadline: isoDate 
});

//funkcja sprawdzająca czy termin oddania jest w przyszlosci, blokuje przeszle terminy
function futureDeadline(a: { deadline: unknown }, ctx: z.RefinementCtx) {
    if (a.deadline instanceof Date && a.deadline.getTime() <= Date.now()) {
        ctx.addIssue({ code: "custom", path: ["deadline"], message: "Termin oddania musi być z przyszłości"});
    }
}

//tworzymy gotowy schemat do walidacji utworzonych zadan
export const createAssignmentPattern = assignmentFields.extend({ studentId: objectIdPattern })
.superRefine(futureDeadline);

//do walidacji modyfikowanych zadan
export const updateAssignmentPattern = assignmentFields.superRefine(futureDeadline);

//walidacja przeslanej odpowiedzi (tekstu)
export const submissionPattern = z.object({
    text: z.string().trim().max(10000, "Rozwiązanie może mieć maksymalnie 10000 znaków")
});

//walidacja ocen
export const gradePattern = z.object({
    grade: z.number().int().min(1, "Ocena w skali szkolnej").max(6, "Ocena w skali szkolnej"),
    feedback: z.string().trim().max(2000, "Komentarz może mieć maksymalnie 2000 znaków")
});