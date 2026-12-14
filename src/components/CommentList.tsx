import type { ReactNode } from "react";
import type { Comment } from "../data/mockData";
import { formatDate } from "../lib/dates";
import { normalize } from "../lib/text";
import { Avatar } from "./ui";
import "./CommentList.css";

/** Zvýrazní hľadaný výraz v texte (porovnáva bez diakritiky). */
function highlight(text: string, query: string): ReactNode {
  if (!query) return text;
  const needle = normalize(query);
  const haystack = normalize(text);
  const parts: ReactNode[] = [];
  let from = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1 && needle) {
    parts.push(text.slice(from, index));
    parts.push(<mark key={index}>{text.slice(index, index + needle.length)}</mark>);
    from = index + needle.length;
    index = haystack.indexOf(needle, from);
  }
  parts.push(text.slice(from));
  return parts;
}

export default function CommentList({ comments, query }: { comments: Comment[]; query: string }) {
  return (
    <ol className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className={`comment ${comment.reply ? "comment--reply" : ""}`}>
          <Avatar name={comment.author} size="small" />
          <div className="comment__body">
            <p className="comment__meta">
              <span className="comment__author">{highlight(comment.author, query)}</span>
              <span className="text-secondary">
                {comment.reply ? "Odpoveď · " : ""}
                <time dateTime={comment.date}>{formatDate(comment.date)}</time>
              </span>
            </p>
            <p>{highlight(comment.text, query)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
