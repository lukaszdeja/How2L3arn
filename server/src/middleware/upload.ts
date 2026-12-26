//middleware ktore przechwytuje przesylany formularzem plik - reczna obsluga multipart/form-data
import type { Request, Response, NextFunction } from "express";
import path from "node:path";
import multer from "multer";

//maksymalny rozmiar - 5MB
export const maxFileSize = 5 * 1024 * 1024;

//dozwolone typy plikow, rozszerzenia i sygnatury - pierwsze bajty (sprawdzamy czy ktos
//nie podmienil naglowka wirusa .exe na pdf i nie chce oszukac i przeslac)
const allowedFiles: Record<string, {extensions: string[]; signature: number[]} > = {
    "application/pdf": { extensions: [".pdf"], signature: [0x25, 0x50, 0x44, 0x46] },
    "image/jpeg": { extensions: [".jpg", ".jpeg"], signature: [0xff, 0xd8, 0xff] },
    "image/png": { extensions: [".png"], signature: [0x89, 0x50, 0x4e, 0x47] },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
        extensions: [".docx"], signature: [0x50, 0x4b, 0x03, 0x04],
    }
};

//multer - middleware expressa sluzace do odbierania plikow przesylanych przez formularze
//konfigurujemy obiekt multera do przesylania plikow
const upload = multer({
    //nie zapisujemy na dysku serwera tylko przechowujemy w RAM
    storage: multer.memoryStorage(),
    //limity
    limits: { fileSize: maxFileSize, files: 1 },
    //filtrujemy przed wgraniem do pamieci
    fileFilter: (_req, file, accept) => {
        //zamieniamy latin1 na UTF-8 zeby zapisywalo poprawnie nazwy z polskimi znakami
        file.originalname = Buffer.from(file.originalname, "latin1").toString("utf8");
        //typ i rozszerzenie musza pasowac do siebie oraz znajdowac sie na liscie
        const allowed = allowedFiles[file.mimetype];
        const extension = path.extname(file.originalname).toLowerCase();
        //jak cos sie nie zgadza z plikiem to odrzucamy
        if (!allowed || !allowed.extensions.includes(extension)) {
            return accept(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "file"));
        }
        //jak jest okej - nie pokazujemy bledu i przyjmujemy plik
        accept(null, true);
    }
});

//sprawdzamy czy plik ma poprawna sygnature - pierwsze bajty
//czy nie jest to na przyklad wirus (.exe) z podmienionym naglowkiem na pdf
function checkSignature(file: Express.Multer.File) {
    const { signature } = allowedFiles[file.mimetype];
    return signature.every((byte, i) => file.buffer[i] === byte);
}

//funkcja do generowania bledow przyjecia pliku
function fileError(res: Response, message: string) {
    return res.status(400).json({ error: message, details: {file: [message]}});
}


//middleware sprawdzajace odebrany plik i zwracajace odpowiednie bledy dla bledow multera
//jak nie ma bledow to przekazuje gotowy plik do kontrolera
export function uploadFile(req: Request, res: Response, next: NextFunction) {
    //oczekujemy ze bedzie 1 plik (lub 0) (file jest opcjonalne)
    upload.single("file")(req, res, (err: unknown) => {
        //sprawdzamy czy blad jest z multera i po kodzie odpowiedni komunikat
        if (err instanceof multer.MulterError) {
            return fileError(res, err.code === "LIMIT_FILE_SIZE" ? "Plik może mieć maksymalnie 5MB" :
                "Dozwolone formaty: PDF, JPG, PNG, DOCX"
            );
        }
        if (err) {
            return next(err);
        }
        if (req.file && !checkSignature(req.file)) {
            return fileError(res, "Plik jest uszkodzony lub jego zawartość nie jest zgodna z rozszerzeniem");
        }
        next();
    }); 
}