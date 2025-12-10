"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Book type
type Book = {
  id: number;
  title: string;
  created_at: string;
};

// Watch item type
type WatchItem = {
  id: number;
  title: string;
  created_at: string;
};

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [watchlist, setWatchlist] = useState<WatchItem[]>([]);
  const [title, setTitle] = useState("");
  const [watchTitle, setWatchTitle] = useState("");
  const [selectedBooks, setSelectedBooks] = useState<number[]>([]);
  const [selectedWatch, setSelectedWatch] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Load all items from Supabase
  async function loadBooks() {
    setLoading(true);
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: true })
      .returns<Book[]>();
    if (error) console.error("Error loading books:", error.message);
    else setBooks(data ?? []);
    setLoading(false);
  }

  async function loadWatchlist() {
    setLoading(true);
    const { data, error } = await supabase
      .from("watchlist")
      .select("*")
      .order("created_at", { ascending: true })
      .returns<WatchItem[]>();
    if (error) console.error("Error loading watchlist:", error.message);
    else setWatchlist(data ?? []);
    setLoading(false);
  }

  // Add a book
  async function addBook() {
    if (!title.trim()) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("books")
      .insert({ title })
      .select()
      .returns<Book[]>();
    if (error) console.error("Error adding book:", error.message);
    else if (data && data.length > 0) {
      setBooks((prev) => [...prev, data[0]]);
      setTitle("");
    }
    setLoading(false);
  }

  // Add a watch item
  async function addWatchItem() {
    if (!watchTitle.trim()) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("watchlist")
      .insert({ title: watchTitle })
      .select()
      .returns<WatchItem[]>();
    if (error) console.error("Error adding watch item:", error.message);
    else if (data && data.length > 0) {
      setWatchlist((prev) => [...prev, data[0]]);
      setWatchTitle("");
    }
    setLoading(false);
  }

  // Delete selected books
  async function deleteSelectedBooks() {
    if (selectedBooks.length === 0) return;
    setLoading(true);
    const { error } = await supabase
      .from("books")
      .delete()
      .in("id", selectedBooks);
    if (error) console.error("Error deleting books:", error.message);
    else {
      setBooks((prev) => prev.filter((b) => !selectedBooks.includes(b.id)));
      setSelectedBooks([]);
    }
    setLoading(false);
  }

  // Delete selected watch items
  async function deleteSelectedWatch() {
    if (selectedWatch.length === 0) return;
    setLoading(true);
    const { error } = await supabase
      .from("watchlist")
      .delete()
      .in("id", selectedWatch);
    if (error) console.error("Error deleting watch items:", error.message);
    else {
      setWatchlist((prev) => prev.filter((w) => !selectedWatch.includes(w.id)));
      setSelectedWatch([]);
    }
    setLoading(false);
  }

  const toggleSelectBook = (id: number) => {
    setSelectedBooks((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectWatch = (id: number) => {
    setSelectedWatch((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    async function fetchAll() {
      await loadBooks();
      await loadWatchlist();
    }
    fetchAll();
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>Shared TBR + Watchlist</h1>

      {/* Books Section */}
      <section style={{ marginBottom: 40 }}>
        <h2>Books To Read</h2>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a book..."
        />
        <button onClick={addBook} disabled={loading}>
          {loading ? "Loading..." : "Add"}
        </button>

        {books.length > 0 && (
          <>
            <ul>
              {books.map((b) => (
                <li key={b.id}>
                  <input
                    type="checkbox"
                    checked={selectedBooks.includes(b.id)}
                    onChange={() => toggleSelectBook(b.id)}
                  />{" "}
                  {b.title}
                </li>
              ))}
            </ul>
            <button
              onClick={deleteSelectedBooks}
              disabled={selectedBooks.length === 0 || loading}
            >
              {loading
                ? "Processing..."
                : `Delete Selected (${selectedBooks.length})`}
            </button>
          </>
        )}
      </section>

      {/* Watchlist Section */}
      <section>
        <h2>Watch Later</h2>
        <input
          value={watchTitle}
          onChange={(e) => setWatchTitle(e.target.value)}
          placeholder="Add a show or movie..."
        />
        <button onClick={addWatchItem} disabled={loading}>
          {loading ? "Loading..." : "Add"}
        </button>

        {watchlist.length > 0 && (
          <>
            <ul>
              {watchlist.map((w) => (
                <li key={w.id}>
                  <input
                    type="checkbox"
                    checked={selectedWatch.includes(w.id)}
                    onChange={() => toggleSelectWatch(w.id)}
                  />{" "}
                  {w.title}
                </li>
              ))}
            </ul>
            <button
              onClick={deleteSelectedWatch}
              disabled={selectedWatch.length === 0 || loading}
            >
              {loading
                ? "Processing..."
                : `Delete Selected (${selectedWatch.length})`}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
