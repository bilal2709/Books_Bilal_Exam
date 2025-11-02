export const BASE_URL = "http://localhost:3000"; 

const http = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as unknown as T;

  const text = await res.text();
  if (!text) return undefined as unknown as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined as unknown as T;
  }
};

export type Book = {
  id: number | string;
  name: string;
  author: string;
  publisher?: string; 
  year?: number;
  read: boolean;
  cover?: string | null; 
  favorite?: boolean;
  rating?: number;
  theme?: string;
};

export type BookInput = Omit<Book, "id">;

export type Note = {
  id: string | number;
  content: string;
  createdAt: string;
};

const mapFromApi = (b: any): Book => ({
  id: b.id ?? b._id,
  name: b.name ?? b.title ?? "",
  author: b.author ?? "",
  publisher: b.editor ?? b.publisher,
  year: typeof b.year === "number" ? b.year : parseInt(String(b.year ?? ""), 10) || undefined,
  read: Boolean(b.read ?? b.lu ?? false),

  // 🆕
  cover: b.cover ?? null,
  favorite: b.favorite,
  rating: b.rating,
  theme: b.theme,
});

const mapToApi = (b: BookInput) => ({
  name: b.name,
  author: b.author,
  editor: b.publisher,
  year: b.year,
  read: b.read,
  cover: b.cover,
  favorite: b.favorite,
  rating: b.rating,
  theme: b.theme,
});

export const BooksApi = {
  list: async (): Promise<Book[]> => {const res = await http<any>("/books");
  const arr = Array.isArray(res) ? res : (res.data ?? res.books ?? res.items ?? []);
  return (arr as any[]).map(mapFromApi);
    },
  get: async (id: string | number): Promise<Readonly<Book>> => mapFromApi(await http(`/books/${id}`)),
  create: async (v: BookInput): Promise<Book> => mapFromApi(await http("/books", { method: "POST", body: JSON.stringify(mapToApi(v)) })),
  update: async (id: string | number, v: BookInput): Promise<Book> =>
    mapFromApi(await http(`/books/${id}`, { method: "PUT", body: JSON.stringify(mapToApi(v)) })),
  remove: async (id: string | number): Promise<void> => { await http(`/books/${id}`, { method: "DELETE" }); },
  toggleRead: async (id: string | number, next: boolean): Promise<Book> => {
    const cur = mapFromApi(await (await fetch(`${BASE_URL}/books/${id}`)).json());
    const updated = { ...cur, read: next };
    const res = await fetch(`${BASE_URL}/books/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
    if (!res.ok) throw new Error("Toggle failed");
    return mapFromApi(await res.json());
  },
  toggleFavorite: async (id: string | number, next: boolean): Promise<Book> => {
    const cur = mapFromApi(await (await fetch(`${BASE_URL}/books/${id}`)).json());
    const updated = { ...cur, favorite: next };
    const res = await fetch(`${BASE_URL}/books/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
    if (!res.ok) throw new Error("Toggle favorite failed");
    return mapFromApi(await res.json());
  },

  // Notes
  listNotes: async (id: string | number): Promise<Note[]> => {
    const res = await http<any>(`/books/${id}/notes`);
    const arr = Array.isArray(res) ? res : (res.data ?? res.items ?? res.notes ?? []);
    return (arr as any[]).map((n) => ({ id: n.id ?? n._id, content: n.content ?? n.text ?? "", createdAt: n.createdAt ?? n.created_at ?? n.date ?? new Date().toISOString() }));
  },
  createNote: async (id: string | number, content: string): Promise<Note> => {
    const res = await http<any>(`/books/${id}/notes`, { method: "POST", body: JSON.stringify({ content }) });
    const n = Array.isArray(res) ? res[0] : (res.data ?? res.note ?? res);
    return { id: n.id ?? n._id, content: n.content ?? n.text ?? "", createdAt: n.createdAt ?? n.created_at ?? n.date ?? new Date().toISOString() };
  },
};
