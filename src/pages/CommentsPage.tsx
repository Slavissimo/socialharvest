import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import CommentList from "../components/CommentList";
import CommentToolbar, { type KindFilter, type PeriodFilter } from "../components/CommentToolbar";
import ExportDialog from "../components/ExportDialog";
import { NETWORK_LOGOS } from "../components/NetworkTags";
import PageTitle from "../components/PageTitle";
import { Button, EmptyState, Notification } from "../components/ui";
import { useApp } from "../context/AppContext";
import { generateComments } from "../data/mockData";
import usePageTitle from "../hooks/usePageTitle";
import { daysBefore, fileDate, formatDate } from "../lib/dates";
import { buildExport, saveFile, type ExportFormat } from "../lib/exporters";
import { NETWORK_LOCATIVE, shortLink } from "../lib/networks";
import { countLabel, normalize, ofCount, plural } from "../lib/text";
import "./CommentsPage.css";

const PAGE_SIZE = 20;

export default function CommentsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { downloads, recordExport } = useApp();
  const download = downloads.find((item) => item.id === id);
  usePageTitle(download ? `Komentáre (${download.downloadedComments})` : "Sťahovanie sa nenašlo");

  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [period, setPeriod] = useState<PeriodFilter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exportedFile, setExportedFile] = useState("");
  const [showDownloaded, setShowDownloaded] = useState(Boolean(location.state?.justDownloaded));

  const comments = useMemo(
    () => (download ? generateComments(download) : []),
    [download?.id, download?.downloadedComments],
  );

  const periodStart =
    download && period !== "all" ? daysBefore(download.downloadedAt, Number(period)) : null;

  const filtered = useMemo(() => {
    const query = normalize(search);
    return comments.filter((comment) => {
      if (query && !normalize(`${comment.author} ${comment.text}`).includes(query)) return false;
      if (kind === "comments" && comment.reply) return false;
      if (kind === "replies" && !comment.reply) return false;
      if (periodStart && new Date(comment.date) < periodStart) return false;
      return true;
    });
  }, [comments, search, kind, periodStart?.getTime()]);

  if (!download) {
    return (
      <div className="page fade-in">
        <PageTitle>Sťahovanie sa nenašlo</PageTitle>
        <EmptyState
          title="Tieto komentáre už nie sú uložené"
          actions={
            <Button variant="neutral" onClick={() => navigate("/stiahnute")}>
              Otvoriť Moje sťahovania
            </Button>
          }
        >
          Možno boli stiahnuté v inom prehliadači. Stiahni ich znova z odkazu na príspevok.
        </EmptyState>
      </div>
    );
  }

  const Logo = NETWORK_LOGOS[download.network];
  const isFiltered = Boolean(search) || kind !== "all" || period !== "all";
  const partial = download.downloadedComments < download.totalComments;

  function resetPaging() {
    setVisible(PAGE_SIZE);
  }

  function exportComments(format: ExportFormat, anonymize: boolean) {
    if (!download) return;
    const filename = `komentare_${download.network.toLowerCase()}_${fileDate(download.downloadedAt)}${isFiltered ? "_vyber" : ""}.${format}`;
    saveFile(buildExport(filtered, format, anonymize), filename);
    recordExport(download.id);
    setDialogOpen(false);
    setExportedFile(`${filename}${anonymize ? " (mená autorov sú nahradené)" : ""}`);
  }

  return (
    <div className="page page--wide fade-in">
      {showDownloaded && !exportedFile && (
        <Notification
          tone="positive"
          title="Komentáre sú stiahnuté"
          onClose={() => setShowDownloaded(false)}
        >
          Uložili sme ich do Mojich sťahovaní, nájdeš ich tam aj neskôr.
        </Notification>
      )}
      {exportedFile && (
        <Notification
          tone="positive"
          title="Export je hotový"
          onClose={() => setExportedFile("")}
          actions={
            <Button variant="neutral" size="small" onClick={() => navigate("/stiahnute")}>
              Otvoriť Moje sťahovania
            </Button>
          }
        >
          Súbor {exportedFile} sa stiahol do priečinka Stiahnuté.
        </Notification>
      )}

      <PageTitle>Komentáre ({download.downloadedComments.toLocaleString("sk-SK")})</PageTitle>
      <p className="comments-meta text-secondary text-small">
        <Logo aria-hidden="true" focusable="false" />
        <span>
          {download.network} · {download.title} · stiahnuté {formatDate(download.downloadedAt)} ·{" "}
          <a href={download.url} target="_blank" rel="noreferrer">
            {shortLink(download.url)}
            <span className="sr-only"> (otvorí sa v novom okne)</span>
          </a>
        </span>
      </p>
      {partial && (
        <p className="comments-partial text-small">
          Sťahovanie bolo prerušené: máš {download.downloadedComments} z{" "}
          {ofCount(download.totalComments)}. <Link to="/">Stiahnuť znova</Link>
        </p>
      )}

      {download.downloadedComments === 0 ? (
        <EmptyState
          title="Príspevok zatiaľ nemá žiadne komentáre"
          actions={
            <Button variant="neutral" onClick={() => navigate("/")}>
              Vložiť iný odkaz
            </Button>
          }
        >
          Keď sa pri príspevku objavia komentáre, môžeš ho stiahnuť znova.
        </EmptyState>
      ) : (
        <>
          <CommentToolbar
            searchDraft={searchDraft}
            onSearchDraftChange={setSearchDraft}
            onSearch={(value) => {
              setSearch(value);
              resetPaging();
            }}
            kind={kind}
            onKindChange={(value) => {
              setKind(value);
              resetPaging();
            }}
            period={period}
            onPeriodChange={(value) => {
              setPeriod(value);
              resetPaging();
            }}
            onExport={() => setDialogOpen(true)}
            exportDisabled={filtered.length === 0}
          />

          <p className="comments-results text-small" aria-live="polite">
            {search && filtered.length > 0 && (
              <strong>
                {countLabel(filtered.length)}{" "}
                {plural(filtered.length, "obsahuje", "obsahujú", "obsahuje")} „{search}“.{" "}
              </strong>
            )}
            Zobrazených {Math.min(visible, filtered.length)} z {ofCount(filtered.length)}
            {isFiltered && ` (spolu ${download.downloadedComments})`}
            {periodStart &&
              ` · obdobie ${formatDate(periodStart)} – ${formatDate(download.downloadedAt)}`}
          </p>

          {filtered.length > 0 ? (
            <>
              <CommentList comments={filtered.slice(0, visible)} query={search} />
              {visible < filtered.length && (
                <div className="comments-more">
                  <Button
                    variant="neutral"
                    onClick={() => setVisible((count) => count + PAGE_SIZE)}
                  >
                    Zobraziť ďalšie ({Math.min(PAGE_SIZE, filtered.length - visible)})
                  </Button>
                </div>
              )}
            </>
          ) : search ? (
            <EmptyState
              title={`Žiadny komentár neobsahuje „${search}“`}
              actions={
                <Button
                  variant="neutral"
                  onClick={() => {
                    setSearch("");
                    setSearchDraft("");
                  }}
                >
                  Zrušiť vyhľadávanie
                </Button>
              }
            >
              Skús iný výraz. Na diakritike nezáleží, „cena“ nájde aj „Cena“ či „ceňa“.
            </EmptyState>
          ) : (
            <EmptyState
              title="Vo zvolenom výbere nie sú žiadne komentáre"
              actions={
                <Button
                  variant="neutral"
                  onClick={() => {
                    setKind("all");
                    setPeriod("all");
                  }}
                >
                  Zrušiť filtre
                </Button>
              }
            />
          )}
        </>
      )}

      {dialogOpen && (
        <ExportDialog
          count={filtered.length}
          source={`z príspevku ${NETWORK_LOCATIVE[download.network]}`}
          filtered={isFiltered}
          onClose={() => setDialogOpen(false)}
          onExport={exportComments}
        />
      )}
    </div>
  );
}
