import { z } from "zod";

//konwersja stringa daty iso na obiekt Date jeżeli jest poprawna
const isoDate = z.iso.datetime({ offset: true, message: "Nieprawidłowa data" }).transform(
    (text) => new Date(text)
);

//pattern do walidacji dat terminów
export const slotPattern = z.object({
    start: isoDate,
    end: isoDate
    //superRefine - walidacja zależna od dwóch pól
}).superRefine(({start, end}, ctx) => {
    //jesli ktoras z dat jest nieprawidlowa - to nie ma co dalej sprawdzac
    if (!(start instanceof Date) || !(end instanceof Date)) {
        return;
    }

    //nie może być data z przeszlości
    if (start.getTime() <= Date.now()) {
        ctx.addIssue({ code: "custom", path: ["start"], message: "Termin nie może być z przeszłości" });
    }
    //dlugosc zajec
    const minuteLength = (end.getTime() - start.getTime()) / 60000;

    if (minuteLength < 30 || minuteLength > 180) {
        ctx.addIssue({ code: "custom", path: ["end"], message:
            "Zajęcia muszą trwać co najmniej 30 minut i co najwyżej 3 godziny"
        });
    }
});