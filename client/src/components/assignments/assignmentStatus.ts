import type { Assignment, AssignmentStatus } from "../../types/assignment";
import type { CircleColor } from "../ui/StatusCirc";

//logika wyswietlania statusów zadań

//reguly wyswietlania statusow
export const assignmentStatusRules: Record<AssignmentStatus, { label: string; color: CircleColor }> = {
    zadane: { label: "Do oddania", color: "primary" },
    "po terminie": { label: "Po terminie, nieoddane", color: "danger"},
    oddane: { label: "Oddane, czeka na ocenę", color: "warning" },
    "oddane po terminie": { label: "Oddane po terminie", color: "warning"},
    ocenione: { label: "Ocenione", color: "success" }
}

//rekord - oceny z nazwami
export const gradeNames: Record<number, string> = {
    1: "niedostateczny", 2: "dopuszczający", 3: "dostateczny", 4: "dobry", 5: "bardzo dobry",
    6: "celujący"
};

//dopuszczalny rozmiar plikow i formaty
export const maxFileSize = 5 * 1024 * 1024;
export const acceptedFiles = ".pdf,.jpg,.jpeg,.png,.docx";

//funkcje do podzialu zadan na sekcje (po statusach)
export const isWaiting = (a: Assignment) => a.submission === null;
export const isSubmitted = (a: Assignment) => a.submission !== null && a.grade === null;
export const isGraded = (a: Assignment) => a.grade !== null;

//funkcja do porownywania zadan po terminach (ktore ma wczesniejszy deadline)
export const byDeadline = (a: Assignment, b: Assignment) => a.deadline.localeCompare(b.deadline);

//formatowanie rozmiaru pliku (dokladnosc do KB)
export function fileSizeFormat(bytes: number) {
    if (bytes < 1024 * 1024) {
        return `${Math.ceil(bytes/1024)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}