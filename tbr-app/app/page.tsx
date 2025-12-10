"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Home() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState("");

  async function loadBooks() {
    const { data } = await supabase
      .from("books")
      .select("*")
      .order("created_at");
    setBooks(data);
  }

  async function addBook() {
    if (!title) return;
    await supabase.from("books").insert({ title });
    setTitle("");
    loadBooks();
  }

  useEffect(() => {
    loadBooks();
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
