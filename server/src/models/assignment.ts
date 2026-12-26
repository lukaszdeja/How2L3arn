//model - zadanie dla ucznia do rozwiazania
import type { ObjectId } from "mongodb";
import { getDb } from "../config/database.js";

//interface - plik przeslany przez ucznia
export interface SubmittedFile {
    fileId: ObjectId;
    name: string;
    size: number;
    //MIME - naglowek content-type, mowi przegladarce jak interpretowac bajty pliku
    //np text/plain, application/json itd
    mimeType: string;
}

//interface - obiekt przeslania zadania - zagniezdzamy w nim plik
export interface Submission {
    text: string;
    file: SubmittedFile | null;
    submissionDate: Date;
}

//interface - cale zadanie (zadane przez korepetytora)
export interface Assignment {
    _id?: ObjectId;
    tutorId: ObjectId;
    studentId: ObjectId;
    title: string;
    description: string;
    //linki od prowadzacego
    materials: string[];
    deadline: Date;
    submission: Submission | null;
    grade: number | null;
    feedback: string;
    gradeDate: Date | null;
    creationDate: Date;
    updateDate: Date;
}

//kolekcja zadan
export function assignmentCollection() {
    return getDb().collection<Assignment>("assignments");
}

//indkesy w kolekcji zadan
export async function assignmentIndexes() {
    await assignmentCollection().createIndex({ studentId: 1, deadline: 1});
    await assignmentCollection().createIndex({ tutorId: 1, deadline: 1});
}

//status wykonania zadania
export type AssignmentStatus = "zadane" | "po terminie" | "oddane" | "oddane po terminie" | "ocenione";

//statusu nie zapisujemy w bazie tylko wyliczamy go z innych pól
export function getAssignmentStatus(a: Assignment, now = new Date()): AssignmentStatus {
    if (a.grade !== null) {
        return "ocenione";
    }
    if (a.submission) {
        return a.submission.submissionDate > a.deadline ? "oddane po terminie" : "oddane";
    }
    return a.deadline < now ? "po terminie" : "zadane";
}

//imie i nazwisko ucznia i korepetytora
interface PersonSimple {
    _id: ObjectId;
    name: string;
    surname: string;
}

//dodajemy imie i nazwisko ucznia i korepetytora do zadania
export interface AssignmentExtended extends Assignment {
    tutor: PersonSimple;
    student: PersonSimple;
}

//obiekt zadania uproszczony (zwracany dla uzytkownika aplikacji)
export function getAssignmentSimple(a: AssignmentExtended) {
    const person = (p: PersonSimple) => ({ _id: p._id.toString(), name: p.name, surname: p.surname });
    return {
        id: a._id!.toString(),
        title: a.title,
        description: a.description,
        materials: a.materials,
        deadline: a.deadline.toISOString(),
        status: getAssignmentStatus(a),
        submission: a.submission && {
            text: a.submission.text,
            submissionDate: a.submission.submissionDate.toISOString(),
            file: a.submission.file && { name: a.submission.file.name, size: a.submission.file.size } 
        },
        grade: a.grade,
        feedback: a.feedback,
        tutor: person(a.tutor),
        student: person(a.student)
    }
}