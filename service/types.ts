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