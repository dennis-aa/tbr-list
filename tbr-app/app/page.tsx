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
    <div
      style={{
        padding: 40,
        fontFamily: "sans-serif",
        background: "#1a1a1a", // dark background for the page
        color: "#e0e0e0", // light text
        minHeight: "100vh",
      }}
    >
      <h1 style={{ fontSize: "28px", marginBottom: "30px" }}>
        Shared TBR + Watchlist
      </h1>

      <div
        style={{
          display: "flex",
          gap: "40px",
          flexWrap: "wrap",
        }}
      >
        {/* Books Section */}
        <section
          style={{
            flex: 1,
            minWidth: "300px",
            background: "#2a2a2a", // dark card background
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: "15px" }}>
            Books To Read
          </h2>
          <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
            <input
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #555",
                backgroundColor: "#1a1a1a",
                color: "#e0e0e0",
              }}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a book..."
            />
            <button
              onClick={addBook}
              disabled={loading}
              style={{
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#4f46e5",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 500,
              }}
            >
              {loading ? "Loading..." : "Add"}
            </button>
          </div>

          {books.length > 0 && (
            <>
              <ul
                style={{ listStyle: "none", padding: 0, marginBottom: "15px" }}
              >
                {books.map((b) => (
                  <li
                    key={b.id}
                    style={{
                      padding: "8px 0",
                      borderBottom: "1px solid #444",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedBooks.includes(b.id)}
                      onChange={() => toggleSelectBook(b.id)}
                    />
                    <span>{b.title}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={deleteSelectedBooks}
                disabled={selectedBooks.length === 0 || loading}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "none",
                  backgroundColor: "#ef4444",
                  color: "#fff",
                  cursor: selectedBooks.length > 0 ? "pointer" : "not-allowed",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                {loading
                  ? "Processing..."
                  : `Delete Selected (${selectedBooks.length})`}
              </button>
            </>
          )}
        </section>

        {/* Watchlist Section */}
        <section
          style={{
            flex: 1,
            minWidth: "300px",
            background: "#2a2a2a",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: "15px" }}>
            Watch Later
          </h2>
          <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
            <input
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #555",
                backgroundColor: "#1a1a1a",
                color: "#e0e0e0",
              }}
              value={watchTitle}
              onChange={(e) => setWatchTitle(e.target.value)}
              placeholder="Add a show or movie..."
            />
            <button
              onClick={addWatchItem}
              disabled={loading}
              style={{
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#4f46e5",
                color: "#fff",
                cursor: "pointer",
                fontWeight: 500,
              }}
            >
              {loading ? "Loading..." : "Add"}
            </button>
          </div>

          {watchlist.length > 0 && (
            <>
              <ul
                style={{ listStyle: "none", padding: 0, marginBottom: "15px" }}
              >
                {watchlist.map((w) => (
                  <li
                    key={w.id}
                    style={{
                      padding: "8px 0",
                      borderBottom: "1px solid #444",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedWatch.includes(w.id)}
                      onChange={() => toggleSelectWatch(w.id)}
                    />
                    <span>{w.title}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={deleteSelectedWatch}
                disabled={selectedWatch.length === 0 || loading}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "none",
                  backgroundColor: "#ef4444",
                  color: "#fff",
                  cursor: selectedWatch.length > 0 ? "pointer" : "not-allowed",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                {loading
                  ? "Processing..."
                  : `Delete Selected (${selectedWatch.length})`}
              </button>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
