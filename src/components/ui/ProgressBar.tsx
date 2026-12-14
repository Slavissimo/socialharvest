import "./ProgressBar.css";

type ProgressBarProps = {
  value: number;
  max: number;
  /** Text, ktorý prečíta čítačka obrazovky, napr. „120 z 300 komentárov“. */
  valueText: string;
  label: string;
};

/**
 * Ukazovateľ priebehu. SDS samostatný progress bar nemá, preto je zložený len z SDS tokenov
 * (rovnako ako vlastný komponent Progress Bar vo Figma prototype).
 */
export default function ProgressBar({ value, max, valueText, label }: ProgressBarProps) {
  const percent = max === 0 ? 100 : Math.round((value / max) * 100);
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
    >
      <span className="progress__value" style={{ width: `${percent}%` }} />
    </div>
  );
}
