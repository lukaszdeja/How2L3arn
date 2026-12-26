//plik uruchamiający serwer

//importujemy zwalidowane zmienne środowiskowe
import { env } from "./config/checkenv.js"

//importujemy ze skompilowanego do jsa pliku app.ts obiekt aplikacji
import { app } from "./app.js";

//na podobnej zasadzie importujemy funkcję łączącą z bazą
import { connectDB } from "./config/database.js";

//import funkcji ustawiajacej index unique w kolekcji uzytkownikow
import { ensureUniqueEmail } from "./models/user.js";
//import funkcji ustawiającej index w kolekcji terminow
import { slotIndex } from "./models/slots.js";
//import funkcji ustawiajacej indeksy w kolekcji rezerwacji
import { bookingIndexes } from "./models/booking.js";
import { assignmentIndexes } from "./models/assignment.js";

//łączymy się z bazą danych (! - not null assertion)
await connectDB(env.MONGODB_URI!);

//ustawiamy indeksy w kolekcjach
await ensureUniqueEmail();
await slotIndex();
await bookingIndexes();
await assignmentIndexes();

//uruchamiamy aplikację na ustawionym porcie
app.listen(env.PORT, () => console.log(`Serwer: http://localhost:${env.PORT}`));