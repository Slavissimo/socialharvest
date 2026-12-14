import { useNavigate } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import { Button, EmptyState } from "../components/ui";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Stránka neexistuje");
  const navigate = useNavigate();
  return (
    <div className="page fade-in">
      <PageTitle>Stránka neexistuje</PageTitle>
      <EmptyState
        title="Túto stránku sme nenašli"
        actions={<Button onClick={() => navigate("/")}>Nové sťahovanie</Button>}
      >
        Skontroluj adresu alebo pokračuj na úvodnú stránku.
      </EmptyState>
    </div>
  );
}
