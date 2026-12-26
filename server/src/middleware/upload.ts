//middleware ktore przechwytuje przesylany formularzem plik - reczna obsluga multipart/form-data
import type { Request, Response, NextFunction } from "express";
import multer, { MulterError } from "multer";

//maksymalny rozmiar - 5MB
export const maxFileSize = 5 * 1024 * 1024;

//dozwolone typy plikow
const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document" //.docx
];

//multer - middleware expressa sluzace do odbierania plikow przesylanych przez formularze
//konfigurujemy obiekt multera do przesylania plikow
const upload = multer({
    //nie zapisujemy na dysku serwera tylko przechowujemy w RAM
    storage: multer.memoryStorage(),
    //limity
    limits: { fileSize: maxFileSize, files: 1 },
    //filtrujemy przed wgraniem do pamieci
    fileFilter: (_req, file, accept) => {
        //czy dozwolony format (mime)
        if (allowedTypes.includes(file.mimetype)) {
            return accept(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "file"));
        }
        //zamieniamy latin1 na UTF-8 zeby zapisywalo poprawnie nazwy z polskimi znakami
        file.originalname = Buffer.from(file.originalname, "latin1").toString("utf8");
        //jak jest okej - nie pokazujemy bledu i przyjmujemy plik
        accept(null, true);
    }
})


//middleware sprawdzajace odebrany plik i zwracajace odpowiednie bledy dla bledow multera
//jak nie ma bledow to przekazuje gotowy plik do kontrolera
export function uploadFile(req: Request, res: Response, next: NextFunction) {
    //oczekujemy ze bedzie 1 plik (lub 0)
    upload.single("file")(req, res, (err: unknown) => {
        //sprawdzamy czy blad jest z multera i po kodzie odpowiedni komunikat
        if (err instanceof multer.MulterError) {
            const message = err.code === "LIMIT_FILE_SIZE" ? 
            "Plik może mieć maksymalnie 5 MB" : "Dozwolone formaty: PDF, PNG, JPG, DOCX";
            return res.status(400).json({ error: message, details: {file: [message]}});
        }
        if (err) {
            return next(err);
        }
        next();
    }); 
}