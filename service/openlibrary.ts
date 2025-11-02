
export type OLDoc = {
title?: string;
author_name?: string[];
first_publish_year?: number;
publisher?: string[];
isbn?: string[];
};

type OLResponse = {
  docs: OLDoc[];
};

export async function searchOpenLibrary(title: string, author?: string) {
const q = new URLSearchParams({ q: `${title} ${author ?? ""}`.trim() });
const res = await fetch(`https://openlibrary.org/search.json?${q.toString()}`);
if (!res.ok) throw new Error("OpenLibrary error");
const json = await res.json() as OLResponse;
const docs: OLDoc[] = json.docs ?? [];
return docs.slice(0, 5).map(d => ({
title: d.title ?? "",
author: d.author_name?.[0] ?? "",
publisher: d.publisher?.[0],
year: d.first_publish_year,
isbn: d.isbn?.[0],
}));
}