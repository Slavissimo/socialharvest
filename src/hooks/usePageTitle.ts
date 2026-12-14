import { useEffect } from "react";

/** Nastaví názov karty prehliadača, aby používateľ (aj s čítačkou) vedel, kde je. */
export default function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} – SocialHarvest`;
  }, [title]);
}
