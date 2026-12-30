import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./context/AuthProvider";
import { RequireAuth } from "./routes/RequireAuth";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { TempHomePage } from "./pages/TempHomePage";
import { HomeRedirect } from "./pages/HomeRedirect";
import { AppLayout } from "./components/layout/AppLayout";
import { TutorProfilePage } from "./pages/tutor/TutorProfilePage";
import { TutorCatalogPage } from "./pages/student/TutorCatalogPage";
import { TutorSlotsPage } from "./pages/tutor/TutorSlotsPage";
import { TutorDetailsPage } from "./pages/student/TutorDetailsPage";
import { BookingPage } from "./pages/BookingPage";
import { TutorAssignmentPage } from "./pages/tutor/TutorAssignmentPage";
import { StudentAssignmentPage } from "./pages/student/StudentAssignmentPage";

//główny komponent całej aplikacji
//określa trasowanie ścieżek - renderuje odpowiednie komponenty reactowe
//AuthProvider rozprowadza do wszystkich dzieci kontekst tego kto jest zalogowany i procedury autoryzacji/uwierzytelniania
//komponenty chronione rolą (wymagające dostępu) są owinięte komponentem RequireAuth
export default function App() {
    return (
    <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route path="/" element={<HomeRedirect />}/>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route element={<RequireAuth />}>
                    <Route element={<AppLayout />}>
                        <Route element={<RequireAuth roles={["uczeń"]} />}>
                            <Route path="/uczen" element={<TempHomePage title="Panel ucznia" />} />
                            <Route path="/uczen/korepetytorzy" element={<TutorCatalogPage />} />
                            <Route path="/uczen/korepetytorzy/:id" element={<TutorDetailsPage />} />
                            <Route path="/uczen/rezerwacje" element={<BookingPage />} />
                            <Route path="/uczen/zadania" element={<StudentAssignmentPage />} />
                        </Route>
                        <Route element={<RequireAuth roles={["korepetytor"]} />}>
                            <Route path="/korepetytor" element={<TempHomePage title="Panel korepetytora" />} />
                            <Route path="/korepetytor/profil" element={<TutorProfilePage />} />
                            <Route path="/korepetytor/terminy" element={<TutorSlotsPage />} />
                            <Route path="/korepetytor/rezerwacje" element={<BookingPage />} />
                            <Route path="/korepetytor/zadania" element={<TutorAssignmentPage />} />
                        </Route>
                        <Route element={<RequireAuth roles={["administrator"]} />}>
                            <Route path="/admin" element={<TempHomePage title="Panel administratora" />} />
                        </Route>
                    </Route>
                </Route>
                <Route path="*" element={<HomeRedirect />} />
            </Routes>
        </AuthProvider>
    </BrowserRouter>
    );
}