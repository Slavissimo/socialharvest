import { useRef, useState, type FormEvent } from "react";
import PageTitle from "../components/PageTitle";
import { Button, Notification, TextareaField, TextField } from "../components/ui";
import { useApp } from "../context/AppContext";
import usePageTitle from "../hooks/usePageTitle";
import { isEmail } from "../lib/validation";
import "./FormPage.css";

type Errors = { name?: string; email?: string; message?: string };

export default function ContactPage() {
  usePageTitle("Kontakt");
  const { profile } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sentTo, setSentTo] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {
      name: name.trim() ? undefined : "Zadaj svoje meno.",
      email: isEmail(email)
        ? undefined
        : "Zadaj e-mail v tvare meno@domena.sk, aby sme ti mohli odpovedať.",
      message: message.trim() ? undefined : "Napíš správu, aby sme vedeli, s čím ti pomôcť.",
    };
    setErrors(next);
    if (next.name || next.email || next.message) {
      // Fokus na prvé chybné pole (po prekreslení), aby používateľ klávesnice a čítačky vedel, čo opraviť.
      window.setTimeout(
        () => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(),
        0,
      );
      return;
    }
    setSentTo(email.trim());
    setMessage("");
  }

  return (
    <div className="page fade-in">
      {sentTo && (
        <Notification tone="positive" title="Správa odoslaná" onClose={() => setSentTo("")}>
          Ďakujeme! Odpoveď ti pošleme na {sentTo} do 2 pracovných dní.
        </Notification>
      )}
      <PageTitle>Kontakt</PageTitle>
      <p className="page-lead">
        Máš otázku, našiel si chybu alebo máš nápad na zlepšenie? Napíš správcovi aplikácie. Odpoveď
        ti pošleme na e-mail do 2 pracovných dní.
      </p>
      <form ref={formRef} className="form-page" onSubmit={submit} noValidate>
        <TextField
          label="Meno"
          value={name}
          autoComplete="name"
          error={errors.name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label="E-mail"
          type="email"
          description="Vyplnené podľa tvojho profilu."
          value={email}
          autoComplete="email"
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextareaField
          label="Správa"
          placeholder="Napíš, s čím ti môžeme pomôcť…"
          value={message}
          error={errors.message}
          onChange={(event) => {
            setMessage(event.target.value);
            if (errors.message) setErrors((current) => ({ ...current, message: undefined }));
          }}
        />
        <div className="actions">
          <Button type="submit">Odoslať správu</Button>
        </div>
      </form>
    </div>
  );
}
