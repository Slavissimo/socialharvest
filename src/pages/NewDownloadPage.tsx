import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import DownloadProgress from "../components/DownloadProgress";
import NetworkTags from "../components/NetworkTags";
import PageTitle from "../components/PageTitle";
import { Button, Icon, Notification, TextField } from "../components/ui";
import { useApp } from "../context/AppContext";
import { DEMO_LINK, DEMO_POSTS, totalCommentsFor, type Download } from "../data/mockData";
import usePageTitle from "../hooks/usePageTitle";
import { checkLink, detectNetwork, NETWORK_LOCATIVE, type Network } from "../lib/networks";
import { ofCount } from "../lib/text";
import "./NewDownloadPage.css";

type Job = { url: string; network: Network; postId: string; total: number };
type Phase =
  | { kind: "form" }
  | { kind: "checking" }
  | { kind: "downloading"; job: Job; done: number }
  | { kind: "interrupted"; job: Job; done: number }
  | { kind: "offline" };

const HINT = "Odkaz skopíruješ v sieti cez Zdieľať → Kopírovať odkaz.";
const DOWNLOAD_DURATION_MS = 4000;
const TICK_MS = 100;

export default function NewDownloadPage() {
  usePageTitle("Nové sťahovanie");
  const navigate = useNavigate();
  const { addDownload } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [clipboardHint, setClipboardHint] = useState("");
  const [phase, setPhase] = useState<Phase>({ kind: "form" });

  const network = detectNetwork(link);
  const check = checkLink(link);
  const recognized = check.ok ? check.network : null;

  // Simulované sťahovanie: počet stiahnutých komentárov rastie, kým nedosiahne celkový počet.
  useEffect(() => {
    if (phase.kind !== "downloading") return;
    const { job, done } = phase;
    if (done >= job.total) {
      finish(job, job.total);
      return;
    }
    const step = Math.max(1, Math.ceil(job.total / (DOWNLOAD_DURATION_MS / TICK_MS)));
    const timer = window.setTimeout(
      () => setPhase({ kind: "downloading", job, done: Math.min(job.total, done + step) }),
      TICK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  function finish(job: Job, downloaded: number) {
    const download: Download = {
      id: `${job.network.toLowerCase()}-${job.postId}`,
      url: job.url,
      network: job.network,
      title: DEMO_POSTS[job.postId]?.title ?? `príspevok ${job.postId.slice(0, 10)}`,
      totalComments: job.total,
      downloadedComments: downloaded,
      downloadedAt: new Date().toISOString(),
      exports: 0,
    };
    addDownload(download);
    navigate(`/stiahnute/${download.id}`, { state: { justDownloaded: true } });
  }

  function validate(value: string): boolean {
    const result = checkLink(value);
    if (result.ok) {
      setError("");
      return true;
    }
    setError(result.reason === "empty" ? "Najprv vlož odkaz na príspevok." : result.message);
    return false;
  }

  function changeLink(value: string, validateNow = false) {
    setLink(value);
    setClipboardHint("");
    if (validateNow) validate(value);
    else if (error) setError("");
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    if (!pasted) return;
    event.preventDefault();
    changeLink(pasted.trim(), true);
  }

  async function pasteFromClipboard() {
    try {
      const value = await navigator.clipboard.readText();
      if (!value.trim()) {
        setClipboardHint("Schránka je prázdna. Najprv skopíruj odkaz na príspevok.");
        inputRef.current?.focus();
        return;
      }
      changeLink(value.trim(), true);
    } catch {
      setClipboardHint(
        "Prehliadač nepovolil čítanie schránky. Klikni do poľa a stlač Ctrl+V (na Macu Cmd+V).",
      );
      inputRef.current?.focus();
    }
  }

  function clearLink() {
    setLink("");
    setError("");
    setClipboardHint("");
    setPhase({ kind: "form" });
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!validate(link)) {
      inputRef.current?.focus();
      return;
    }
    const result = checkLink(link);
    if (!result.ok) return;
    if (!navigator.onLine) {
      setPhase({ kind: "offline" });
      return;
    }
    // Simulácia overenia príspevku na strane siete.
    setPhase({ kind: "checking" });
    window.setTimeout(() => {
      if (DEMO_POSTS[result.postId]?.private) {
        setPhase({ kind: "form" });
        setError(
          "Tento príspevok je súkromný alebo bol zmazaný. Komentáre vieme stiahnuť len z verejných príspevkov.",
        );
        inputRef.current?.focus();
        return;
      }
      const job: Job = { ...result, total: totalCommentsFor(result.postId) };
      setPhase({ kind: "downloading", job, done: 0 });
    }, 600);
  }

  if (phase.kind === "downloading") {
    return (
      <div className="page fade-in">
        <PageTitle>Získaj komentáre z príspevku</PageTitle>
        <DownloadProgress
          done={phase.done}
          total={phase.job.total}
          networkLabel={NETWORK_LOCATIVE[phase.job.network].replace(/^na /, "z príspevku na ")}
          onCancel={() => setPhase({ kind: "interrupted", job: phase.job, done: phase.done })}
        />
      </div>
    );
  }

  const description =
    clipboardHint ||
    (recognized && !error ? `Odkaz vložený · rozpoznaná sieť: ${recognized}` : HINT);

  return (
    <div className="page fade-in">
      <PageTitle>Získaj komentáre z príspevku</PageTitle>
      <p className="page-lead">Vlož odkaz na verejný príspevok, sieť rozpoznáme sami.</p>

      {phase.kind === "interrupted" && (
        <Notification
          tone="warning"
          title="Sťahovanie prerušené"
          actions={
            <>
              <Button
                onClick={() => setPhase({ kind: "downloading", job: phase.job, done: phase.done })}
              >
                Pokračovať v sťahovaní
              </Button>
              <Button
                variant="neutral"
                disabled={phase.done === 0}
                onClick={() => finish(phase.job, phase.done)}
              >
                Ponechať stiahnuté komentáre
              </Button>
              <Button variant="subtle" onClick={clearLink}>
                Zahodiť
              </Button>
            </>
          }
        >
          Stiahli sme {phase.done.toLocaleString("sk-SK")} z {ofCount(phase.job.total)}.
        </Notification>
      )}

      {phase.kind === "offline" && (
        <Notification
          tone="warning"
          title="Sieť je teraz nedostupná"
          actions={<Button onClick={() => submit()}>Skúsiť znova</Button>}
        >
          Odkaz je v poriadku, ale nepodarilo sa pripojiť. Skontroluj internetové pripojenie a skús
          to znova.
        </Notification>
      )}

      <form className="link-form" onSubmit={submit} noValidate>
        <TextField
          ref={inputRef}
          label="Odkaz na príspevok"
          description={description}
          error={error}
          placeholder="https://www.instagram.com/p/…"
          value={link}
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => changeLink(event.target.value)}
          onPaste={handlePaste}
          onBlur={() => link && validate(link)}
          disabled={phase.kind === "checking"}
        />
        <div className="actions">
          {error ? (
            <Button variant="neutral" onClick={clearLink}>
              Vložiť iný odkaz
            </Button>
          ) : (
            <Button
              variant="neutral"
              onClick={pasteFromClipboard}
              disabled={phase.kind === "checking"}
            >
              <Icon name="clipboard" size={16} />
              Vložiť odkaz
            </Button>
          )}
          <Button type="submit" disabled={phase.kind === "checking"}>
            {phase.kind === "checking" ? "Overujem odkaz…" : "Stiahnuť komentáre"}
          </Button>
        </div>
        {!link && (
          <p className="text-secondary text-small">
            Nemáš po ruke odkaz?{" "}
            <button
              type="button"
              className="link-button"
              onClick={() => changeLink(DEMO_LINK, true)}
            >
              Použi ukážkový príspevok
            </button>
          </p>
        )}
      </form>

      <NetworkTags active={recognized ?? (error ? null : network)} />
    </div>
  );
}
