import React, { useEffect } from "react";
import axios from "axios";
import { create } from "zustand";
import { persist } from "zustand/middleware";

/* ===================== ZUSTAND STORE ===================== */
const useMusicStore = create(
  persist(
    (set, get) => ({
      songs: [],
      activeSong: null,
      isPlaying: false,
      genre: "All",
      theme: "light",
      loading: false,
      error: null,

      fetchSongs: async () => {
        set({ loading: true });
        try {
          const res = await axios.get(
            "https://mocki.io/v1/6c5b2f6b-78c7-4f78-9f52-07bbd0a1e11f"
          );
          set({ songs: res.data, loading: false });
        } catch {
          set({ error: "Failed to load songs", loading: false });
        }
      },

      playSong: (song) =>
        set({ activeSong: song, isPlaying: true }),

      togglePlay: () =>
        set({ isPlaying: !get().isPlaying }),

      setGenre: (genre) => set({ genre }),

      toggleTheme: () =>
        set({ theme: get().theme === "light" ? "dark" : "light" })
    }),
    { name: "music-store" }
  )
);

/* ===================== COMPONENTS ===================== */

const Header = () => {
  const { toggleTheme, theme } = useMusicStore();
  return (
    <header style={styles.header}>
      <h2>🎵 Spotify App (Zustand)</h2>
      <button onClick={toggleTheme}>
        {theme === "light" ? "Dark" : "Light"} Mode
      </button>
    </header>
  );
};

const Sidebar = () => {
  const { setGenre } = useMusicStore();
  const genres = ["All", "Pop", "Rock", "Hip-Hop", "Jazz"];

  return (
    <aside style={styles.sidebar}>
      <h3>Genres</h3>
      {genres.map((g) => (
        <button key={g} onClick={() => setGenre(g)}>
          {g}
        </button>
      ))}
    </aside>
  );
};

const SongCard = ({ song }) => {
  const { playSong } = useMusicStore();
  return (
    <div style={styles.card} onClick={() => playSong(song)}>
      <img src={song.image} style={styles.img} />
      <h4>{song.title}</h4>
      <p>{song.artist}</p>
    </div>
  );
};

const SongList = () => {
  const { songs, genre, loading, error } = useMusicStore();

  if (loading) return <p>Loading songs...</p>;
  if (error) return <p>{error}</p>;

  const filtered =
    genre === "All" ? songs : songs.filter((s) => s.genre === genre);

  return (
    <div style={styles.grid}>
      {filtered.map((song) => (
        <SongCard key={song.id} song={song} />
      ))}
    </div>
  );
};

const TopPlay = () => {
  const { songs } = useMusicStore();
  return (
    <aside style={styles.topPlay}>
      <h3>Top Plays</h3>
      {songs.slice(0, 3).map((s) => (
        <p key={s.id}>{s.title}</p>
      ))}
    </aside>
  );
};

const Player = () => {
  const { activeSong, isPlaying, togglePlay } = useMusicStore();

  if (!activeSong)
    return <div style={styles.player}>Select a song</div>;

  return (
    <div style={styles.player}>
      <img src={activeSong.image} style={styles.playerImg} />
      <div>
        <h4>{activeSong.title}</h4>
        <p>{activeSong.artist}</p>
        <button onClick={togglePlay}>
          {isPlaying ? "Pause ⏸" : "Play ▶"}
        </button>
      </div>
    </div>
  );
};

/* ===================== MAIN APP ===================== */
export default function App() {
  const { fetchSongs, theme } = useMusicStore();

  useEffect(() => {
    fetchSongs();
  }, []);

  return (
    <div
      style={{
        ...styles.app,
        background: theme === "dark" ? "#111" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        transition: "all 0.3s ease"
      }}
    >
      <Header />
      <div style={styles.main}>
        <Sidebar />
        <SongList />
        <TopPlay />
      </div>
      <Player />
    </div>
  );
}

/* ===================== STYLES ===================== */
const styles = {
  app: { minHeight: "100vh" },
  header: {
    padding: 10,
    display: "flex",
    justifyContent: "space-between"
  },
  main: {
    display: "grid",
    gridTemplateColumns: "200px 1fr 200px",
    gap: 10
  },
  sidebar: {
    padding: 10,
    borderRight: "1px solid #ccc"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
    gap: 10,
    padding: 10
  },
  card: {
    padding: 10,
    border: "1px solid #ccc",
    cursor: "pointer",
    transition: "transform 0.2s",
  },
  img: { height: 120, width: "100%", objectFit: "cover" },
  topPlay: {
    padding: 10,
    borderLeft: "1px solid #ccc"
  },
  player: {
    display: "flex",
    gap: 10,
    padding: 10,
    borderTop: "1px solid #ccc"
  },
  playerImg: { height: 60 }
};
