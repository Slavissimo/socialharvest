import { useState, type FormEvent } from "react";
import PageTitle from "../components/PageTitle";
import { Avatar, Button, Notification, TextField } from "../components/ui";
import { useApp } from "../context/AppContext";
import usePageTitle from "../hooks/usePageTitle";
import { isEmail } from "../lib/validation";
import "./FormPage.css";

export default function ProfilePage() {
  usePageTitle("Profil");
  const { profile, updateProfile, downloads } = useApp();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [saved, setSaved] = useState(false);
  const changed = name !== profile.name || email !== profile.email;
  const exports = downloads.reduce((sum, item) => sum + item.exports, 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      name: name.trim() ? undefined : "Zadaj svoje meno.",
      email: isEmail(email) ? undefined : "Zadaj e-mail v tvare meno@domena.sk.",
    };
    setErrors(next);
    if (next.name || next.email) {
      window.setTimeout(
        () => document.querySelector<HTMLElement>(".form-page [aria-invalid='true']")?.focus(),
        0,
      );
      return;
    }
    updateProfile({ name: name.trim(), email: email.trim() });
    setSaved(true);
  }

  return (
    <div className="page fade-in">
      <PageTitle>Profil</PageTitle>
      {saved && (
        <Notification tone="positive" title="Zmeny sú uložené" onClose={() => setSaved(false)} />
      )}
      <div className="profile-summary">
        <Avatar name={profile.name} size="large" />
        <p className="text-secondary">
          Stiahnutia: {downloads.length} · Exporty: {exports}
        </p>
      </div>
      <form className="form-page" onSubmit={submit} noValidate>
        <TextField
          label="Meno"
          value={name}
          autoComplete="name"
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value);
            setSaved(false);
          }}
        />
        <TextField
          label="E-mail"
          type="email"
          value={email}
          autoComplete="email"
          error={errors.email}
          onChange={(event) => {
            setEmail(event.target.value);
            setSaved(false);
          }}
        />
        <div className="actions">
          <Button type="submit" disabled={!changed}>
            Uložiť zmeny
          </Button>
        </div>
      </form>
    </div>
  );
}
