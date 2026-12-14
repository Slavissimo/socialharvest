import { FormEvent, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ExportDialog from "../components/ExportDialog";
import { Button, Notification, PageTitle, SelectField } from "../components/ui";
import { comments, visibleCommentIds } from "../data/mockData";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("sk");
}

export default function CommentsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const isEmptyPost = params.get("empty") === "1";
  const [draftSearch, setDraftSearch] = useState("");
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exportedFile, setExportedFile] = useState("");

  const filtered = useMemo(() => {
    if (isEmptyPost) return [];
    const query = normalize(search);
    return comments.filter((comment) => {
      const matchesSearch =
        !query || normalize(`${comment.author} ${comment.text}`).includes(query);
      const matchesKind = kind === "all" || (kind === "replies" ? comment.reply : !comment.reply);
      const day = Number(comment.date.slice(-2));
      const matchesDate = dateFilter === "all" || (dateFilter === "7" ? day >= 11 : day >= 1);
      return matchesSearch && matchesKind && matchesDate;
    });
  }, [search, kind, dateFilter, isEmptyPost]);

  const displayed = filtered
    .filter((comment) => visibleCommentIds.has(((comment.id - 1) % 6) + 1))
    .slice(0, 12);

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    setSearch(draftSearch.trim());
  }

  function exportComments(format: string, anonymous: boolean) {
    const filename = `komentare_instagram_2026-11-18.${format}`;
    const exportData = filtered.map((comment, index) => ({
      ...comment,
      author: anonymous ? `Autor ${index + 1}` : comment.author,
    }));
    const content =
      format === "json"
        ? JSON.stringify(exportData, null, 2)
        : [
            "Autor,Dátum,Komentár",
            ...exportData.map(
              (item) => `"${item.author}","${item.dateLabel}","${item.text.replaceAll('"', '""')}"`,
            ),
          ].join("\n");
    const blob = new Blob([content], {
      type: format === "json" ? "application/json" : "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    setDialogOpen(false);
    setExportedFile(filename);
  }

  const total = isEmptyPost ? 0 : 300;

  return (
    <main className="page page--wide fade-in">
      {exportedFile && (
        <Notification
          title="Export je hotový"
          onClose={() => setExportedFile("")}
          action={
            <Button variant="secondary" onClick={() => navigate("/downloads")}>
              Otvoriť Moje sťahovania
            </Button>
          }
        >
          Súbor {exportedFile} sa stiahol do priečinka Stiahnuté.
        </Notification>
      )}
      <PageTitle>Komentáre ({total})</PageTitle>
      <p className="sds-hint">
        {isEmptyPost
          ? "Reddit · stiahnuté 10. 11. 2026 · reddit.com/r/Slovakia"
          : "Instagram · stiahnuté 18. 11. 2026 · instagram.com/p/C8xYz12AbCd"}
      </p>
      {!isEmptyPost && (
        <>
          <div className="comments-toolbar">
            <form className="search-box" onSubmit={submitSearch}>
              <label htmlFor="comment-search" className="sr-only">
                Hľadať v komentároch
              </label>
              <input
                id="comment-search"
                value={draftSearch}
                onChange={(event) => setDraftSearch(event.target.value)}
                placeholder="Hľadať v komentároch"
              />
              <Button variant="icon" type="submit" aria-label="Hľadať">
                <img
                  className="sds-icon sds-icon--small"
                  src="/assets/a78752faf5454c26.svg"
                  alt=""
                />
              </Button>
            </form>
            <SelectField
              label="Typ komentára"
              hideLabel
              value={kind}
              onChange={(event) => setKind(event.target.value)}
            >
              <option value="all">Všetky komentáre</option>
              <option value="original">Len komentáre</option>
              <option value="replies">Len odpovede</option>
            </SelectField>
            <SelectField
              label="Obdobie"
              hideLabel
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            >
              <option value="all">Celé obdobie</option>
              <option value="7">Posledných 7 dní</option>
              <option value="30">Posledných 30 dní</option>
            </SelectField>
            <Button onClick={() => setDialogOpen(true)}>Exportovať</Button>
          </div>
          <p className="results-info">Zobrazených {filtered.length} z 300 komentárov</p>
        </>
      )}
      {isEmptyPost ? (
        <section className="empty-state">
          <h2>Tento príspevok nemá žiadne komentáre</h2>
          <p>Keď sa pri príspevku objavia komentáre, môžeš ich stiahnuť znova.</p>
          <Button variant="secondary" onClick={() => navigate("/")}>
            Nové sťahovanie
          </Button>
        </section>
      ) : displayed.length ? (
        <ol className="comment-list">
          {displayed.map((comment) => (
            <li
              key={comment.id}
              className={comment.reply ? "comment-item comment-item--reply" : "comment-item"}
            >
              <span className="comment-avatar" aria-hidden="true">
                {comment.author[0]}
              </span>
              <div>
                <div className="comment-meta">
                  <strong>{comment.author}</strong>
                  <span>
                    {comment.reply ? "Odpoveď · " : ""}
                    {comment.dateLabel}
                  </span>
                </div>
                <p>{comment.text}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <section className="empty-state">
          <h2>Žiadny komentár neobsahuje „{search}“</h2>
          <p>Skús iný výraz alebo zmeň filtre.</p>
        </section>
      )}
      {dialogOpen && (
        <ExportDialog onClose={() => setDialogOpen(false)} onExport={exportComments} />
      )}
    </main>
  );
}
