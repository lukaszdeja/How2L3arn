//kontroler terminow w harmonogramie korepetytora - dodawanie i usuwanie
import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { slotCollection, getSlotSimple, type Slot } from "../models/slots.js";
import { slotPattern } from "../validation/slotPattern.js";

//funkcja do tworzenia terminu korepetytora - POST /api/slots
export async function createSlot(req: Request, res: Response) {
    const slotParsed = slotPattern.safeParse(req.body);
    //błąd przy złych datach
    if (!slotParsed.success) {
        return res.status(400).json({ error: "Zły termin", details: z.flattenError(slotParsed.error).fieldErrors});
    }
    const { start, end } = slotParsed.data;
    const tutorId = new ObjectId(req.user!.id);
    //czy termin jest dostepny (czy nakłada się z jakimś innym terminem)
    const isOverlapping = await slotCollection().findOne({
        tutorId, start: { $lt: end }, end: { $gt: start}
    });
    if (isOverlapping) {
        return res.status(409).json({ error: "Podany termin nachodzi na twój inny termin" });
    }
    //tworzymy obiekt terminu i próbujemy dodać do kolekcji
    const newSlot: Slot = { tutorId, start, end, isBooked: false, creationDate: new Date() };
    const result = await slotCollection().insertOne(newSlot);
    newSlot._id = result.insertedId;
    res.status(201).json(getSlotSimple(newSlot));
}

//moje terminy
export async function getMySlots(req: Request, res: Response) {
    const mySlots = await slotCollection().find({
        tutorId: new ObjectId(req.user!.id), end: { $gt: new Date( )}    
    }).sort({ start: 1}).toArray();
    res.json(mySlots.map(getSlotSimple));
}

//usuniecie wlasnego slotu
export async function deleteSlot(req: Request, res: Response) {
    const slotId = req.params.id;
    if (typeof slotId !== "string" || !ObjectId.isValid(slotId)) {
        return res.status(400).json({ error: "Nieprawidłowe id terminu"});
    }

    //próba usunięcia niezajętego terminu
    const result = await slotCollection().deleteOne({
        _id: new ObjectId(slotId),
        tutorId: new ObjectId(req.user!.id),
        isBooked: false
    })

    //sprawdzamy czy udalo sie usunąc czy nie - jesli nie to komunikat
    if (result.deletedCount === 0) {
        const slot = await slotCollection().findOne({
            _id: new ObjectId(slotId),
            tutorId: new ObjectId(req.user!.id)
        });
        //jesli istnieje to sprawdzamy czy jest zarezerwowany
        if (slot?.isBooked) {
            return res.status(409).json({ error: "Nie można usunąć już zarezerwowanego terminu"});
        }
        return res.status(404).json({ error: "Nie znaleziono terminu"});
    }
    res.status(204).end();
}

//lista wolnych terminow korepetytora - dla wszystkich
export async function getTutorFreeSlots(req: Request, res: Response) {
    const tutorId = req.params.id;
    if (typeof tutorId !== "string" || !ObjectId.isValid(tutorId)) {
        return res.status(400).json({ error: "Nieprawidłowe id korepetytora"});
    }
    //pobieramy terminy
    const slots = await slotCollection().find({
        tutorId: new ObjectId(tutorId), isBooked: false, start: { $gt: new Date() }
    }).sort({ start: 1 }).limit(100).toArray();
    res.json(slots.map(getSlotSimple));
}