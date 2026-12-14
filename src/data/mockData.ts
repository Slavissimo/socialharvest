import seedComments from "./comments.json";

export type Comment = {
  id: number;
  author: string;
  date: string;
  dateLabel: string;
  text: string;
  reply: boolean;
};

export const comments: Comment[] = Array.from({ length: 300 }, (_, index) => {
  const source = seedComments[index % seedComments.length];
  return { ...source, id: index + 1 };
});

export const visibleCommentIds = new Set([1, 2, 3, 4, 5, 6]);

export const downloads = [
  {
    id: 1,
    title: "Instagram · kampaň SportLine SK",
    detail: "300 komentárov · stiahnuté 18. 11. 2026",
    empty: false,
  },
  {
    id: 2,
    title: "Reddit · diskusia v r/Slovakia",
    detail: "0 komentárov · stiahnuté 10. 11. 2026",
    empty: true,
  },
];
