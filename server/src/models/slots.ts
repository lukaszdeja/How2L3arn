//model terminu w grafiku korepetytora

import type { ObjectId } from "mongodb";
import { getDb } from "../config/database.js";

//interface terminu - id korepetytora, daty i czy zajęty
export interface Slot {
    _id?: ObjectId;
    tutorId: ObjectId;
    start: Date;
    end: Date;
    isBooked: boolean;
    creationDate: Date;
}

//pobranie kolekcji z terminami
export function slotCollection() {
    return getDb().collection<Slot>("slots");
}

//index na id korepetytora i date startu do szybszego wyszukiwania
export async function slotIndex() {
    await slotCollection().createIndex({ tutorId: 1, start: 1});
}

//zwraca termin w formie do odczytu
export function getSlotSimple(slot: Slot) {
    return {
        id: slot._id!.toString(),
        tutorId: slot.tutorId.toString(),
        start: slot.start.toISOString(),
        end: slot.end.toISOString(),
        isBooked: slot.isBooked
    }
}