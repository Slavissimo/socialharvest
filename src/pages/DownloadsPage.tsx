import { useNavigate } from "react-router-dom";
import { Button, Card, PageTitle } from "../components/ui";
import { downloads } from "../data/mockData";

export default function DownloadsPage() {
  const navigate = useNavigate();
  return (
    <main className="page page--narrow fade-in">
      <PageTitle>Moje sťahovania</PageTitle>
      <p className="page-lead">
        Stiahnuté komentáre sa ti tu uložia, môžeš sa k nim kedykoľvek vrátiť.
      </p>
      <div className="card-list">
        {downloads.map((download) => (
          <Card key={download.id}>
            <h2>{download.title}</h2>
            <p>{download.detail}</p>
            <Button
              variant="secondary"
              onClick={() => navigate(download.empty ? "/comments?empty=1" : "/comments")}
            >
              Otvoriť komentáre
            </Button>
          </Card>
        ))}
      </div>
    </main>
  );
}
