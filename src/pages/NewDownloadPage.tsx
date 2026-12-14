import { FormEvent, useEffect, useRef, useState } from "react";
import { FaFacebook, FaInstagram, FaReddit, FaXTwitter } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { Button, Field, PageTitle } from "../components/ui";

type Network = "Facebook" | "Instagram" | "X" | "Reddit";

const networks: { name: Network; icon: typeof FaFacebook }[] = [
  { name: "Facebook", icon: FaFacebook },
  { name: "Instagram", icon: FaInstagram },
  { name: "X", icon: FaXTwitter },
  { name: "Reddit", icon: FaReddit },
];

function detectNetwork(value: string): Network | null {
  try {
    const host = new URL(value).hostname.replace("www.", "");
    if (host.includes("facebook.com") || host === "fb.com") return "Facebook";
    if (host.includes("instagram.com")) return "Instagram";
    if (host === "x.com" || host.includes("twitter.com")) return "X";
    if (host.includes("reddit.com")) return "Reddit";
  } catch {
    return null;
  }
  return null;
}

export default function NewDownloadPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const network = detectNetwork(link);

  useEffect(() => {
    if (progress === null) return;
    const timer = window.setInterval(() => {
      setProgress((value) => {
        const next = Math.min((value || 0) + 8, 100);
        if (next === 100) {
          window.clearInterval(timer);
          window.setTimeout(() => navigate("/comments"), 300);
        }
        return next;
      });
    }, 240);
    return () => window.clearInterval(timer);
  }, [progress === null, navigate]);

  function validate(value: string) {
    if (!value) {
      setError("");
      return false;
    }
    try {
      new URL(value);
    } catch {
      setError("Zadaj platný odkaz na príspevok.");
      return false;
    }
    if (value.includes("Dk3Pr1vAt9X")) {
      setError(
        "Tento príspevok je súkromný alebo bol zmazaný. Komentáre vieme stiahnuť len z verejných príspevkov.",
      );
      return false;
    }
    if (!detectNetwork(value)) {
      setError("Táto sociálna sieť nie je podporovaná.");
      return false;
    }
    setError("");
    return true;
  }

  function changeLink(value: string) {
    setLink(value);
    if (value) validate(value);
    else setError("");
  }

  async function pasteLink() {
    try {
      const value = await navigator.clipboard.readText();
      changeLink(value);
    } catch {
      inputRef.current?.focus();
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (validate(link)) setProgress(4);
  }

  if (progress !== null) {
    const count = Math.min(300, Math.round(progress * 3));
    return (
      <main className="page page--narrow fade-in">
        <PageTitle>Získaj komentáre z príspevku</PageTitle>
        <p className="page-lead">Vlož odkaz na verejný príspevok, sieť rozpoznáme sami.</p>
        <Field label="Odkaz na príspevok" value={link} disabled />
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={300}
          aria-valuenow={count}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="progress-label" aria-live="polite">
          Sťahujem komentáre… {count} z 300
        </p>
        <p className="sds-hint">Môže to trvať asi 10 sekúnd.</p>
        <Button variant="secondary" onClick={() => setProgress(null)}>
          Zrušiť sťahovanie
        </Button>
      </main>
    );
  }

  const hint =
    network && !error
      ? `Odkaz vložený · rozpoznaná sieť: ${network}`
      : "Odkaz skopíruješ v sieti cez Zdieľať → Kopírovať odkaz.";

  return (
    <main className="page page--narrow fade-in">
      <PageTitle>Získaj komentáre z príspevku</PageTitle>
      <p className="page-lead">Vlož odkaz na verejný príspevok, sieť rozpoznáme sami.</p>
      <form onSubmit={submit}>
        <Field
          ref={inputRef}
          label="Odkaz na príspevok"
          hint={hint}
          error={error}
          placeholder="https://…"
          value={link}
          onChange={(event) => changeLink(event.target.value)}
          inputMode="url"
        />
        <div className="form-actions">
          {!link && (
            <Button variant="secondary" onClick={pasteLink}>
              <img className="sds-icon sds-icon--small" src="/assets/8dc005d09e1b0f78.svg" alt="" />
              Vložiť odkaz
            </Button>
          )}
          {error && (
            <Button
              variant="secondary"
              onClick={() => {
                setLink("");
                setError("");
                inputRef.current?.focus();
              }}
            >
              Vložiť iný odkaz
            </Button>
          )}
          {!error && (
            <Button type="submit" disabled={!network}>
              Stiahnuť komentáre
            </Button>
          )}
        </div>
      </form>
      <div className="network-list" aria-label="Podporované siete">
        <span>Podporované siete:</span>
        {networks.map(({ name, icon: Icon }) => (
          <span key={name} className={`sds-tag ${network === name ? "sds-tag--active" : ""}`}>
            <Icon aria-hidden="true" />
            {name}
          </span>
        ))}
      </div>
    </main>
  );
}
