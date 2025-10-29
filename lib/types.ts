export type Book = {
id: number | string;
name: string;
author: string;
publisher?: string;
year?: number;
read: boolean;
favorite?: boolean;
rating?: number;
cover?: string | null;
theme?: string;
};

export type BookInput = Omit<Book, "id">;