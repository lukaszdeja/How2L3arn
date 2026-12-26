//lookup - wspolny plik (funkcjonalnosc) do laczenia i agregacji danych z roznych kolekcji
//(skleja imie i nazwisko ucznia oraz korepetytora) - wykorzystywane w rezerwacjach i zadaniach
//doklejamy do rezerwacji/zadan

export function peopleLookup() {
    const person = (localField: string, as: string) => ({
        $lookup: {
            //doklejamy z users
            from: "users",
            //pole lokalne np tutorId
            localField,
            //pole w users z ktorym porownujemy
            foreignField: "_id",
            //bierzemy tylko imie i nazwisko
            pipeline: [ { $project: { name: 1, surname: 1} }],
            //jako kto
            as
        }
    });

    return [ person("tutorId", "tutor"), person("studentId", "student"),
        { $unwind: "$tutor" }, { $unwind: "$student"}
    ];
}