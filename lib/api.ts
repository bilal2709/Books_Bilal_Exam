export const BASE_URL = "http://localhost:3000"; 

const http = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
};

export type Book = {
  id: number | string;
  name: string;
  author: string;
  publisher?: string;
  year?: number;
  read: boolean;
};
export type BookInput = Omit<Book, "id">;

const mapFromApi = (b: any): Book => ({
  id: b.id ?? b._id,
  name: b.name ?? b.title ?? "",
  author: b.author ?? "",
  publisher: b.editor ?? b.publisher,
  year: b.year ?? b.publishedYear,
  read: Boolean(b.read ?? b.lu ?? false),
});

const mapToApi = (b: BookInput) => ({
  name: b.name,
  author: b.author,
  editor: b.publisher,
  year: b.year,
  read: b.read,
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
};
