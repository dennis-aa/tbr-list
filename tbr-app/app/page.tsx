"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Book = {
  id: number;
  title: string;
  created_at: string;
};

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [title, setTitle] = useState("");

  async function loadBooks() {
    const { data } = await supabase.from("books").select("*").returns<Book[]>();
    setBooks(data ?? []);
  }

  async function addBook() {
    if (!title) return;
    await supabase.from("books").insert({ title });
    setTitle("");
    loadBooks();
  }

  useEffect(() => {
    async function fetchBooks() {
      await loadBooks();
    }
    fetchBooks();
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>Shared TBR</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a book..."
      />
      <button onClick={addBook}>Add</button>

      <ul>
        {books.map((b) => (
          <li key={b.id}>{b.title}</li>
        ))}
      </ul>
    </div>
  );
}
