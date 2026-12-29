//plik odpowiedzialny za konwersję i operacje na datach na frontendzie

//wbudowany obiekt ładnie formatujący daty w języku polskim
const dayFormat = new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long"});
//dzien - wersja krotka
const dayShortFormat = new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "numeric", month: "short" });
//analogicznie godziny
const timeFormat = new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit"});

//funkcja formatująca datę
export function formatDate(date: Date) {
    return dayFormat.format(date);
}

export function formatDateShort(date: Date) {
    return dayShortFormat.format(date);
}

//funkcja formatująca czas
export function formatTime(date: Date) {
    return timeFormat.format(date);
}

//funkcja zwracająca datę sformatowaną w stylu pola input type date
export function toInputTypeDate(date: Date) {
    const numberTwoDigit = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${numberTwoDigit(date.getMonth() + 1)}-${numberTwoDigit(date.getDate())}`;
}

//funkcja zwracajaca date sformatowana w stylu pola input type datetime
export function toInputTypeDatetime(date: Date) {
    const twoDigits = (n: number) => String(n).padStart(2, "0"); 
    return `${toInputTypeDate(date)}T${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
}   

//funkcja grupująca terminy po dniach, generyczna bo przyda się też do rezerwacji później
//generyczna - moze byc dla kazdego typu ktory ma pole start string
export function groupByDay<T extends {start: string }>(slots: T[]) {
    //mapa trzyma kolejność elementów po kolejnosci dodawanych kluczy, wiec przekazujemy
    //posortowane terminy
    const groups = new Map<string, T[]>();
    for (const slot of slots) {
        const key = toInputTypeDate(new Date(slot.start));
        const group = groups.get(key);
        if (group) {
            group.push(slot);
        } else {
            groups.set(key, [slot]);
        }
    }
    return [...groups.entries()];
}