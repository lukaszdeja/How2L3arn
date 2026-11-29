//tymczasowa strona główna do testów logowania
import { useAuth } from "../context/AuthContext";

//komponent
export function TempHomePage(props: {title: string}) {
    const title = props.title;
    const { user } = useAuth();
    return (
        <main>
            <h1>{title}</h1>
            <p> Zalogowano jako: {user?.name} {user?.surname} {user?.role} </p>
        </main>
    );
}