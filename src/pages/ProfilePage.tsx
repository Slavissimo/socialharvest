import { Button, Field, PageTitle } from "../components/ui";

export default function ProfilePage() {
  return (
    <main className="page page--narrow fade-in">
      <PageTitle>Profil</PageTitle>
      <form className="profile-form">
        <Field label="Meno" value="Anna Nováková" readOnly />
        <Field label="E-mail" type="email" value="anna.novakova@student.example.sk" readOnly />
        <p className="sds-hint">Stiahnutia: 2 · Exporty: 1</p>
        <div className="form-actions">
          <Button disabled>Uložiť zmeny</Button>
          <Button variant="secondary">Odhlásiť sa</Button>
        </div>
      </form>
    </main>
  );
}
