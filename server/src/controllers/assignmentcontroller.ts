//kontroler zadan domowych - cala logika zadawania zadan, przesylania rozwiazan, oceniania
import type { Request, Response } from "express";
import { ObjectId, type Filter } from "mongodb";
import { z } from "zod";
import { assignmentCollection, getAssignmentSimple, 
    type Assignment, type AssignmentExtended, type Submission
} from "../models/assignment.js";
import { bookingCollection } from "../models/booking.js";
import { userCollection } from "../models/user.js";
import { createAssignmentPattern, 
    updateAssignmentPattern, submissionPattern, gradePattern, 
} from "../validation/assignmentPattern.js";
import { peopleLookup } from "../utils/lookup.js";
import { saveFile, sendFile, deleteFile } from "../config/files.js";

const isObjectId = (id: unknown): id is string => typeof id === "string" && /^[a-f\d]{24}$/i.test(id);

//funkcja zwracajaca odpowiednie bledy w odpowiedzi z komunikatami z walidacji
function validationError(res: Response, message: string, error: z.ZodError) {
    return res.status(400).json({ error: message, details: z.flattenError(error).fieldErrors });
}

//funkcja zwracajaca zadania z dolaczonymi danymi ucznia i korepetytora (sklejanie kolekcji)
function findAssignmentsExtended(filter: Filter<Assignment>) {
    return assignmentCollection().aggregate<AssignmentExtended>([
        { $match: filter }, { $sort: { deadline: 1 }}, ...peopleLookup()
    ]).toArray();
}

//pomocnicza funkcja zwracajaca w odpowiedzi zadanie - wykorzystywana przez endpointy
//domyslny status 200
//robimy pomocnicza funkcje zeby uproscic i nie pisac w kazdym pobierania zadan z kolekcji
//poprzez await
async function assignmentResponse(res: Response, id: ObjectId, status = 200) {
    const [assignment] = await findAssignmentsExtended({ _id: id });
    return res.status(status).json(getAssignmentSimple(assignment));
}

//kontrola dostepu do zadan - uczniowie i korepetytorzy widzą swoje, admin wszystkie
function ownerFilter(req: Request) : Filter<Assignment> {
    const me = new ObjectId(req.user!.id);
    if (req.user!.role === "uczeń") {
        return { studentId: me };
    }
    if (req.user!.role === "korepetytor") {
        return { tutorId: me };
    }
    return {};
}

//endpoint korepetytora moi studenci ktorzy zarezerwowali jakies potwierdzone
//zajecia - do listy zeby moc im zadawac zadania (tylko tym co zarezerwowali)
export async function getMyStudents(req: Request, res: Response) {
    const students = await bookingCollection().aggregate<{ _id: ObjectId; name: string; surname: string}>([
        { $match: {tutorId: new ObjectId(req.user!.id), status: "potwierdzona" } },
        //grupowanie - kazdy uczen tylko raz na liscie
        { $group: {_id: "$studentId"} },
        { $lookup: { from: "users", localField: "_id", foreignField: "_id", pipeline: [{ $project: { name: 1, surname: 1 } }], as: "user" }},
        { $unwind: "$user" },
        { $project: { name: "$user.name", surname: "$user.surname" } },
        { $sort: {surname: 1, name: 1}}
    ]).toArray();
    res.json(students.map((s) => ({ id: s._id.toString(), name: s.name, surname: s.surname })));
}

//utworzenie zadania przez korepetytora
export async function createAssignment(req: Request, res: Response) {
    const parsedAssignment = createAssignmentPattern.safeParse(req.body);
    if (!parsedAssignment.success) {
        return validationError(res, "Błędne dane zadania", parsedAssignment.error);
    }

    const { studentId, title, description, materials, deadline } = parsedAssignment.data;
    const tutorId = new ObjectId(req.user!.id);
    const student = new ObjectId(studentId);

    //sprawdzamy czy uczen istnieje
    const studentExists = await userCollection().findOne({ _id: student, role: "uczeń",  isActive: true}, {
        projection: { _id: 1}
    });

    if (!studentExists) {
        return res.status(404).json({ error: "Nie znaleziono ucznia"});
    }
    //sprawdzamy czy uczen mial potwierdzone zajecia z tym korepetytorem
    //jesli nie mial to nie mozna zadac zadania
    const hadClasses = await bookingCollection().findOne({ tutorId, studentId: student, status: "potwierdzona" }, {
        projection: { _id: 1}
    });
    if (!hadClasses) {
        return res.status(403).json({ error: "Można zadawać zadania tylko tym uczniom z którymi miało się potwierdzone zajęcia" });
    }
    //tworzymy zadanie i zapisujemy
    const now = new Date();
    const assignment: Assignment = {
        tutorId, studentId: student, title, description, materials, deadline, submission: null,
        grade: null, feedback: "", gradeDate: null, creationDate: now, updateDate: now
    };
    const result = await assignmentCollection().insertOne(assignment);
    await assignmentResponse(res, result.insertedId, 201);
}

//pobranie zadan zalezne od roli
export async function getAssignments(req: Request, res: Response) {
    const assignments = await findAssignmentsExtended(ownerFilter(req));
    res.json(assignments.map(getAssignmentSimple));
}

//edycja zadania przez korepetytora gdy uczen jeszcze nic nie wyslal (put)
export async function updateAssignment(req: Request, res: Response) {
    if (!isObjectId(req.params.id)) {
        return res.status(400).json({ error: "Nieprawidłowe id zadania" });
    }
    const parsedAssignment = updateAssignmentPattern.safeParse(req.body);
    if (!parsedAssignment.success) {
        return validationError(res, "Błędne dane zadania", parsedAssignment.error);
    }
    //zamieniamy na objectId z mongodb
    const id = new ObjectId(req.params.id);
    const updatedAssignment = await assignmentCollection().findOneAndUpdate(
        { _id: id, tutorId: new ObjectId(req.user!.id), submission: null },
        { $set: { ...parsedAssignment.data, updateDate: new Date() }}
    );
    if (!updatedAssignment) {
        return assignmentFail(req, res, id, "Nie można edytowac zadania, dla którego uczeń wysłał rozwiązanie");
    }
    await assignmentResponse(res, id);
}

//usuniecie zadania - mozliwe tylko gdy uczen jeszcze nic nie wyslal
export async function deleteAssignment(req: Request, res: Response) {
    if (!isObjectId(req.params.id)) {
        return res.status(400).json({ error: "Nieprawidłowe id zadania" });
    }
    const id = new ObjectId(req.params.id);
    //probujemy usunac
    const result = await assignmentCollection().deleteOne(
        { _id: id, tutorId: new ObjectId(req.user!.id), submission: null }
    );
    if (result.deletedCount === 0) {
        return assignmentFail(req, res, id, "Nie można usuwać zadań dla których uczeń przesłał już rozwiązanie");
    }
    res.status(204).end();
}

//uczen - wyslanie zadania lub modyfikacja (tekst i/lub plik)
export async function submitAssignment(req: Request, res: Response) {
    if (!isObjectId(req.params.id)) {
        return res.status(400).json({ error: "Nieprawidłowe id zadania" });
    }
    const submissionParsed = submissionPattern.safeParse(req.body);
    if (!submissionParsed.success) {
        return validationError(res, "Błędne rozwiązanie", submissionParsed.error);
    }
    const { text } = submissionParsed.data;
    const id = new ObjectId(req.params.id);
    //filter - warunek kiedy mozna oddac zadanie - moje zadanie i nie ocenione
    const submittable: Filter<Assignment> = { _id: id, studentId: new ObjectId(req.user!.id), grade: null };
    //szukamy zadania do ktorego mozna cos przeslac lub edytowac wyslane
    const current = await assignmentCollection().findOne(submittable);
    if (!current) {
        return assignmentFail(req, res, id, "Nie można przesłać rozwiązania do zadania, które już jest ocenione");
    }
    //plik opcjonalny - jesli istnieje to go sobie zapisujemy w zmiennej
    let file = current.submission?.file ?? null;
    let newFileId: ObjectId | null = null;
    //sprawdzamy czy w ogole przeslano plik w rozwiazaniu
    if (req.file) {
        //jak tak to go zapisujemy w bazie
        newFileId = await saveFile(req.file.buffer, req.file.originalname, req.file.mimetype);
        //plik do zmiennej
        file = { fileId: newFileId, name: req.file.originalname, size: req.file.size, mimeType: req.file.mimetype };
    }
    //jezeli plik i tresc pusta to odrzucamy
    if (!text && !file) {
        return res.status(400).json({ error: "Dodaj treść rozwiązania lub plik z rozwiązaniem", details: { text: ["Dodaj treść rozwiązania lub plik"] }});
    }
    //nowe rozwiazanie
    const submission: Submission = { text, file, submissionDate: new Date() };
    //dodajemy do kolekcji
    const updatedSubmission = await assignmentCollection().findOneAndUpdate(submittable, { 
        $set: { submission, updateDate: new Date() } 
    });
    //zadanie zostalo ocenione
    if (!updatedSubmission) {
        //jesli sie nie udalo zapisac to usuwamy plik
        if (newFileId) {
            await deleteFile(newFileId);
        }
        return res.status(409).json({ error: "Zadanie zostało juz ocenione"});
    }
    //usuwamy stary plik jesli zastapil go nowy
    const oldFileId = current.submission?.file?.fileId;
    if (newFileId && oldFileId) {
        await deleteFile(oldFileId);
    }

    await assignmentResponse(res, id);
}


//korepetytor - ocenianie zadan (patch)
export async function gradeAssignment(req: Request, res: Response) {
    if (!isObjectId(req.params.id)) {
        return res.status(400).json({ error: "Nieprawidłowe id zadania" });
    }
    const gradeParsed = gradePattern.safeParse(req.body);
    if (!gradeParsed.success) {
        return validationError(res, "Błędna ocena", gradeParsed.error);
    }

    const id = new ObjectId(req.params.id);
    const updatedGrade = await assignmentCollection().findOneAndUpdate(
        { _id: id, tutorId: new ObjectId(req.user!.id), submission: { $ne: null } },
        { $set: { grade: gradeParsed.data.grade, feedback: gradeParsed.data.feedback, gradedAt: new Date(), updateDate: new Date() }}
    );
    if (!updatedGrade) {
        return assignmentFail(req, res, id, "Można oceniać tylko zadania z przesłanym rozwiązaniem");
    }

    await assignmentResponse(res, id);
}

//get - pobieranie przeslanych plikow (osoby uprawnione - uczen swoje, korepetytor swoich uczniow, admin wszystko)
export async function downloadFile(req: Request, res: Response) {
    if (!isObjectId(req.params.id)) {
        return res.status(400).json({ error: "Nieprawidłowe id zadania" });
    }
    const assignment = await assignmentCollection().findOne(
        { _id: new ObjectId(req.params.id), ...ownerFilter(req) }
    );
    const file = assignment?.submission?.file;
    if (!file) {
        return res.status(404).json({ error: "Nie znaleziono pliku"});
    }
    await sendFile(res, file.fileId, file.name, file.mimeType);
}

//wspolna funkcja gdy atomowa operacja sie nie udala - zadania nie istnieja (404) lub konflikt (409)
async function assignmentFail(req: Request, res: Response, id: ObjectId, conflictMessage: string) {
    const exists = await assignmentCollection().findOne({ _id: id, ...ownerFilter(req) }, 
        { projection: { _id: 1 } }
    );
    if (!exists) { 
        return res.status(404).json({ error: "Nie znaleziono zadania" });
    }
    return res.status(409).json({ error: conflictMessage });
}