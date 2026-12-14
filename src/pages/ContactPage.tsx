import { FormEvent, useState } from "react";
import { Button, Field, Notification, PageTitle, TextareaField } from "../components/ui";

export default function ContactPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) {
      setError("Napíš správu, ktorú nám chceš poslať.");
      setSent(false);
      return;
    }
    setError("");
    setSent(true);
    setMessage("");
  }

  return (
    <main className="page page--narrow fade-in">
      {sent && (
        <Notification title="Správa bola odoslaná" onClose={() => setSent(false)}>
          Ďakujeme. Odpoveď ti pošleme na e-mail do 2 pracovných dní.
        </Notification>
      )}
      <PageTitle>Kontakt</PageTitle>
      <p className="page-lead">
        Máš otázku, našiel si chybu alebo máš nápad na zlepšenie? Napíš správcovi aplikácie. Odpoveď
        ti pošleme na e-mail do 2 pracovných dní.
      </p>
      <form onSubmit={submit}>
        <Field label="Meno" value="Anna Nováková" readOnly />
        <Field
          label="E-mail"
          hint="Vyplnené podľa tvojho profilu."
          value="anna.novakova@student.example.sk"
          readOnly
        />
        <TextareaField
          label="Správa"
          placeholder="Napíš, s čím ti môžeme pomôcť…"
          value={message}
          error={error}
          onChange={(event) => {
            setMessage(event.target.value);
            if (error) setError("");
          }}
        />
        <Button type="submit">Odoslať správu</Button>
      </form>
    </main>
  );
}
