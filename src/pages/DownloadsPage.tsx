import { useNavigate } from "react-router-dom";
import { NETWORK_LOGOS } from "../components/NetworkTags";
import PageTitle from "../components/PageTitle";
import { Button, Card, EmptyState } from "../components/ui";
import { useApp } from "../context/AppContext";
import usePageTitle from "../hooks/usePageTitle";
import { formatDate } from "../lib/dates";
import { countLabel, plural } from "../lib/text";
import "./DownloadsPage.css";

export default function DownloadsPage() {
  usePageTitle("Moje sťahovania");
  const navigate = useNavigate();
  const { downloads } = useApp();

  return (
    <div className="page fade-in">
      <PageTitle>Moje sťahovania</PageTitle>
      <p className="page-lead">
        Stiahnuté komentáre sa ti tu uložia, môžeš sa k nim kedykoľvek vrátiť.
      </p>
      {downloads.length === 0 ? (
        <EmptyState
          title="Zatiaľ nemáš nič stiahnuté"
          actions={<Button onClick={() => navigate("/")}>Nové sťahovanie</Button>}
        >
          Vlož odkaz na verejný príspevok a komentáre sa uložia sem.
        </EmptyState>
      ) : (
        <ul className="downloads">
          {downloads.map((download) => {
            const Logo = NETWORK_LOGOS[download.network];
            return (
              <li key={download.id}>
                <Card>
                  <h2 className="downloads__title">
                    <Logo aria-hidden="true" focusable="false" />
                    {download.network} · {download.title}
                  </h2>
                  <p className="text-secondary text-small">
                    {countLabel(download.downloadedComments)}
                    {download.downloadedComments < download.totalComments &&
                      ` (prerušené, z ${download.totalComments})`}{" "}
                    · stiahnuté {formatDate(download.downloadedAt)}
                    {download.exports > 0 &&
                      ` · ${download.exports} ${plural(download.exports, "export", "exporty", "exportov")}`}
                  </p>
                  <Button
                    variant="neutral"
                    size="small"
                    onClick={() => navigate(`/stiahnute/${download.id}`)}
                    aria-label={`Otvoriť komentáre: ${download.network} · ${download.title}`}
                  >
                    Otvoriť komentáre
                  </Button>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
