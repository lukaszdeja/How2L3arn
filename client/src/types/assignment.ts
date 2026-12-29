//typy odwzorowujące backend i baze danych - zadania
//status zadania
export type AssignmentStatus = "zadane" | "po terminie" | "oddane" | "oddane po terminie" | "ocenione";

//osoba imie i nazwisko - uczen i korepetytor w obiekcie zadania
export interface PersonSimple {
    id: string;
    name: string;
    surname: string;    
}

//przeslane rozwiazanie - tekst i ewentualnie plik
export interface Submission {
    text: string;
    submissionDate: string;
    file: { name: string; size: number } | null;
}

//obiekt zadania - zwracany przez backend na klienta (uproszczona wersja)
export interface Assignment {
    id: string;
    title: string;
    description: string;
    materials: string[];
    deadline: string;
    status: AssignmentStatus;
    submission: Submission | null;
    grade: number | null;
    feedback: string;
    tutor: PersonSimple;
    student: PersonSimple;
}