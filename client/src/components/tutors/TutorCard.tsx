import type { TutorSimple, TutorData } from "../../types/tutor";
import styles from "./TutorCard.module.css";
import { Link } from "react-router";

//komponent kartka pojedynczego instruktora
export function TutorCard({ tutor, tutorData} : { tutor: TutorSimple, tutorData: TutorData}) {
    //inicjaly do awataru
    const initials = `${tutor.name[0] ?? ""}${tutor.surname[0] ?? ""}`.toUpperCase();

    return (
        <article className={styles.card}>
            <div className={styles.top}>
                <span className={styles.avatar}>{initials}</span>
                <h2 className={styles.name}>{tutor.name} {tutor.surname}</h2>
                <p className={styles.price}>
                    {tutorData.hourPrice} zł <span className={styles.priceUnit}>/ godz.</span>
                </p>
            </div>
            <p className={styles.levels}>{tutorData.levels.join(" ")}</p>
            <ul className={styles.tags}>
                {tutorData.subjects.map(subject => (
                    <li key={subject} className={styles.tag}>{subject}</li>
                ))}
            </ul>
            {tutorData.description && <p className={styles.description}>{tutorData.description}</p>}
            <Link to={`/uczen/korepetytorzy/${tutor.id}`} className={styles.link}>Zobacz terminy</Link>
        </article>
    );
}