//kontroler tworzenia i zmian rezerwacji
import type { Request, Response } from "express";
import { ObjectId, MongoServerError, Filter } from "mongodb";
import { z } from "zod";
import { slotCollection } from "../models/slots.js";
import { userCollection } from "../models/user.js";
import { bookingCollection, getBookingSimple, activeStatuses, type Booking, type BookingExtended } from "../models/booking.js";
import { createBookingPattern, updateBookingPattern } from "../validation/bookingPattern.js";
import { canRoleSetStatus, statusesBeforeNew, releasesSlot } from "../rules/bookingRules.js";


export async function createBooking(req: Request, res: Response) {
    const bookingParsed = createBookingPattern.safeParse(req.body);
    if (!bookingParsed.success) {
        return res.status(400).json({ error: "Nieprawidłowe dane rezerwacji", details: z.flattenError(
            bookingParsed.error
        ).fieldErrors});
    }
    const { slotId, subject, note } = bookingParsed.data;
    const slotObjectId = new ObjectId(slotId);
    const studentId = new ObjectId(req.user!.id);
    const now = new Date();

    //sprawdzamy czy termin jest mozliwy, dostepny oraz czy korepetytor uczy tego przedmiotu
    const slot = await slotCollection().findOne({ _id: ObjectId });
    if (!slot || slot.start <= now) {
        return res.status(404).json({ error: "Termin upłynął lub nie istnieje" });
    }
    const tutor = await userCollection().findOne({
        _id: slot.tutorId, role: "korepetytor", isActive: true
    }, { projection : { tutorData: 1 }});

    if (!tutor?.tutorData) {
        return res.status(404).json({ error: "Korepetytor nie jest dostępny" });
    }
    if (!tutor.tutorData.subjects.includes(subject)) {
        return res.status(400).json({ error: "Ten korepetytor nie uczy wybranego przez Ciebie przedmiotu", details: {
            subject: ["Wybierz przedmiot z profilu korepetytora"]
        }})
    }

    //sprawdzamy czy termin nie koliduje z innymi zajeciami
    const collision = await bookingCollection().findOne({
        studentId,
        status: { $in: activeStatuses },
        start: { $lt: slot.end },
        end: { $gt: slot.start}
    });
    if (collision) {
        return res.status(409).json({ error: "Ten termin koliduje z twoimi innymi zajęciami" });
    }

    //zajecie terminu atomowe - sukces tylko jesli nikt nie byl szybszy 
    const reserved = await slotCollection().findOneAndUpdate(
        { _id: slotObjectId, isBooked: false},
        { $set: { isBooked: true}}
    );
    if (!reserved) {
        return res.status(409).json({ error: "Ten termin został już zarezerwowany" });
    }

    //zapisujemy rezerwację a jesli sie nie uda to zwalniamy termin
    const booking: Booking = {
        slotId: slotObjectId,
        tutorId: slot.tutorId,
        studentId,
        subject,
        note,
        status: "oczekująca",
        start: slot.start,
        end: slot.end,
        creationDate: now,
        updateDate: now
    };

    try {
        const result = await bookingCollection().insertOne(booking);
        booking._id = result.insertedId;
    } catch (err) {
        await slotCollection().updateOne({ _id: slotObjectId }, {
           $set: { isBooked: false }
        });
        if (err instanceof MongoServerError && err.code === 11000) {
            return res.status(409).json({ error: "Ten termin został już zarezerwowany" });
        }
        throw err;
    }
    //dolaczamy imiona i nazwiska ucznia i korepetytora i zwracamy
    const [created] = await findBookingsWithPeople({ _id: booking._id});
    res.status(201).json(getBookingSimple(created));
}

//funkcja zwracajaca rezerwacje (GET) zaleznie od roli uzytkownika
export async function getBookings(req: Request, res: Response) {
    const userId = new ObjectId(req.user!.id);
    //filtry - uczniowie i korepetytorzy widzą swoje rezerwacje a admin wszystko
    const filter : Filter<Booking> = req.user!.role === "uczeń" ? { studentId: userId } :
        req.user!.role === "korepetytor" ? { tutorId: userId } : {};
    
    const bookings = await findBookingsWithPeople(filter);
    res.json(bookings.map(getBookingSimple));
}


//pomocnicza funkcja zwracajaca rezerwacje z dodanymi imionami i nazwiskami
//robimy potok agregacji dokumentow mongo
function findBookingsWithPeople(filter: Filter<Booking>) {
    return bookingCollection().aggregate<BookingExtended>([
        { $match: filter }, { $sort: { start: 1 } },
        {
            $lookup: {
                from: "users",
                localField: "tutorId",
                foreignField: "_id",
                pipeline: [{ $project: { name: 1, surname: 1 } }],
                as: "tutor"
            }
        },
        {
            //lookup - laczenie kolekcji
            $lookup: {
                from: "users",
                localField: "studentId",
                foreignField: "_id",
                pipeline: [{ $project: { name: 1, surname: 1 } }],
                as: "student"
            }
        },
        //zamiana tablic na obiekty
        { $unwind: "$tutor" }, { $unwind: "$student" }
    ]).toArray();
}