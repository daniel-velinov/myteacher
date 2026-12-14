"use client";

import { usePathname } from "next/navigation";
import { englishRoomStarters } from "@/english/starters";

export function SiteFooter() {
  const path = usePathname();
  const bulgarian = path === "/balgarski" || path.startsWith("/balgarski/");
  const english = path === "/english" || path.startsWith("/english/");
  const resource = english
    ? { url: englishRoomStarters, title: "Original practice tests · The English Room" }
    : bulgarian
    ? {
      url: "https://bg.izzi.digital/DOS/9563/datastore/blocks/1801117/index.html?page=1",
      title: "Учебник по български език",
    }
    : {
      url: "https://resource.klett.bg/e-books/b2mat_14_04_26/index.html?page=1",
      title: "Учебник по математика",
    };

  return (
    <footer className="site-footer frame">
      <span>Уроци и игри за 2. клас</span>
      {path !== "/english" && (
        <a href={resource.url} lang={english ? "en" : undefined} target="_blank" rel="noreferrer">{resource.title} <span aria-label="(отваря се в нов раздел)">↗</span></a>
      )}
    </footer>
  );
}
