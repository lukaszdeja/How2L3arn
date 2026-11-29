//odtworzenie typów dla korepetytora z serwera - tablica przedmiotów, poziomów, interfejs danych korepetytora
//i interface danych publicznych zwracanych dla korepetytora z serwera

//glebokie stale tylko do odczytu
export const SUBJECTS = ["matematyka", "fizyka", "chemia", "informatyka",
    "język angielski", "język polski", "biologia", "geografia", "historia", "język niemiecki"
] as const;

export const LEVELS = ["szkoła podstawowa", "liceum podstawa", "liceum rozszerzenie", "studia"] as const;

//eksportujemy jako typ te tablice
export type Subject = (typeof SUBJECTS)[number];
export type Level = (typeof LEVELS)[number];

//profil korepetytora
export interface TutorData {
    subjects: Subject[];
    levels: Level[];
    hourPrice: number;
    description: string;
}

export interface TutorSimple {
    id: string;
    name: string;
    surname: string;
    tutorData: TutorData | null;
}