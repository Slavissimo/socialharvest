import { ofCount } from "../lib/text";
import { Button, ProgressBar } from "./ui";
import "./DownloadProgress.css";

type DownloadProgressProps = {
  done: number;
  total: number;
  networkLabel: string;
  onCancel: () => void;
};

/** Priebeh sťahovania s počtom komentárov a možnosťou zrušiť. */
export default function DownloadProgress({
  done,
  total,
  networkLabel,
  onCancel,
}: DownloadProgressProps) {
  return (
    <section className="download-progress" aria-labelledby="download-progress-title">
      <h2 id="download-progress-title" className="download-progress__title">
        Sťahujem komentáre {networkLabel}
      </h2>
      <ProgressBar
        value={done}
        max={total}
        label="Priebeh sťahovania"
        valueText={`${done} z ${ofCount(total)}`}
      />
      <p className="download-progress__count">
        {done.toLocaleString("sk-SK")} z {ofCount(total)}
      </p>
      <p className="text-secondary text-small" role="status">
        Sťahovanie trvá pár sekúnd. Stránku môžeš nechať otvorenú.
      </p>
      <div className="actions">
        <Button variant="neutral" onClick={onCancel}>
          Zrušiť sťahovanie
        </Button>
      </div>
    </section>
  );
}
