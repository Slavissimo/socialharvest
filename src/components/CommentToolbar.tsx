import type { FormEvent } from "react";
import { Button, Icon, SelectField } from "./ui";
import "./CommentToolbar.css";

export type KindFilter = "all" | "comments" | "replies";
export type PeriodFilter = "all" | "7" | "30";

type CommentToolbarProps = {
  searchDraft: string;
  onSearchDraftChange: (value: string) => void;
  onSearch: (value: string) => void;
  kind: KindFilter;
  onKindChange: (value: KindFilter) => void;
  period: PeriodFilter;
  onPeriodChange: (value: PeriodFilter) => void;
  onExport: () => void;
  exportDisabled: boolean;
};

/** Vyhľadávanie (SDS Search), filtre (SDS Select Field) a export nad zoznamom komentárov. */
export default function CommentToolbar({
  searchDraft,
  onSearchDraftChange,
  onSearch,
  kind,
  onKindChange,
  period,
  onPeriodChange,
  onExport,
  exportDisabled,
}: CommentToolbarProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onSearch(searchDraft.trim());
  }

  return (
    <div className="comment-toolbar">
      <form role="search" className="search" onSubmit={submit}>
        <label htmlFor="comment-search" className="sr-only">
          Hľadať v komentároch
        </label>
        <input
          id="comment-search"
          type="search"
          className="search__input"
          placeholder="Hľadať v komentároch"
          value={searchDraft}
          onChange={(event) => {
            onSearchDraftChange(event.target.value);
            if (!event.target.value) onSearch("");
          }}
        />
        <Button type="submit" variant="subtle" size="small" iconOnly aria-label="Hľadať">
          <Icon name="search" size={16} />
        </Button>
      </form>
      <SelectField
        label="Typ príspevkov"
        hideLabel
        value={kind}
        onChange={(event) => onKindChange(event.target.value as KindFilter)}
      >
        <option value="all">Všetky komentáre</option>
        <option value="comments">Len komentáre</option>
        <option value="replies">Len odpovede</option>
      </SelectField>
      <SelectField
        label="Obdobie"
        hideLabel
        value={period}
        onChange={(event) => onPeriodChange(event.target.value as PeriodFilter)}
      >
        <option value="all">Celé obdobie</option>
        <option value="7">Posledných 7 dní</option>
        <option value="30">Posledných 30 dní</option>
      </SelectField>
      <Button onClick={onExport} disabled={exportDisabled}>
        <Icon name="download" size={16} />
        Exportovať
      </Button>
    </div>
  );
}
