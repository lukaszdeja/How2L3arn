//konfiguracja przechowywania plików w bazie mongo - przy uzyciu GridFS - duze pliki 
//sa dzielone na male kawalki i sklejane przy odczycie

import { GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { Response } from "express";
import { getDb } from "./database.js";

//uchwyt do bucketa gridfs o nazwie submission - po to aby mongo nie wrzucalo danych plikow
//oraz tresci do domyslnych kolekcji tylko submission.files (metadane) i submission.chunks(kawalki pliku)
function bucket() {
    return new GridFSBucket(getDb(), { bucketName: "submission" });
}

//zapis pliku do bazy danych - zwraca id pliku
//mimetype - etykieta jakie typu dane sa przesylane (np text/plain, application/json)
export async function saveFile(buffer: Buffer, name: string, mimeType: string) {
    //otwieramy strumien zapisu do bazy danych podajac typ pliku w metadanych
    const upload = bucket().openUploadStream(name, { metadata: {mimeType} });
    //Wyciagamy dane pliku z pamieci RAM, zamieniamy w strumien i wypompowujemy do bazy 
    //(automatycznie podzielone na kawalki)
    await pipeline(Readable.from(buffer), upload);
    return upload.id;
}

//wyslanie pliku do uzytkownika - do pobrania
export async function sendFile(res: Response, fileId: ObjectId, name: string, mimeType: string) {
    //ustawiamy naglowek - informuje przegladarke jakiego typu dane sa przesylane
    res.setHeader("Content-Type", mimeType);
    //wymuszamy pobranie na dysk zamiast otwarcia w przegladarce, filename*=UTF-8
    //wymusza prawidlowy odczyt polskich znakow
    res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
    //wyciagamy kawalki pliku z bazy i przesylamy w odpowiedneij kolejnosci, odbiorca skleja w plik
    await pipeline(bucket().openDownloadStream(fileId), res);
}

//usuwanie pliku z bazy
export async function deleteFile(fileId: ObjectId) {
    await bucket().delete(fileId);
}