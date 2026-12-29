import { useEffect, useRef, useState } from 'react';
import { MOODS } from './moods.js';
import { searchMusic } from './api/itunes.js';
import { useFavorites } from './hooks/useFavorites.js';
import { THEMES, useTheme } from './hooks/useTheme.js';
import TrackCard from './components/TrackCard.jsx';
import NavMenu from './components/NavMenu.jsx';
import './App.css';

export default function App() {
  const [mood, setMood] = useState(MOODS[0]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // 현재 화면: home(추천) / search / favorites(내 음악) / settings(설정)
  const [view, setView] = useState('home');
  const showFavorites = view === 'favorites';
  const setShowFavorites = (on) => setView(on ? 'favorites' : 'home');
  const [playingId, setPlayingId] = useState(null);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [progress, setProgress] = useState(0);
  // 값이 바뀌면 추천 곡을 다시 불러옵니다 (새로고침, 다시 시도 버튼용).
  const [retryKey, setRetryKey] = useState(0);

  // 햄버거 메뉴(☰)가 열려 있는지 여부입니다.
  const [menuOpen, setMenuOpen] = useState(false);

  const audioRef = useRef(null);
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites();
  const { theme, setTheme } = useTheme();

  // 기분이 바뀔 때마다 새 노래를 검색합니다.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    searchMusic(mood.artists)
      .then((list) => {
        if (!ignore) setTracks(list);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [mood, retryKey]);

  // 페이지를 떠날 때 음악을 멈춥니다.
  useEffect(() => {
    return () => audioRef.current?.pause();
  }, []);

  function handleTogglePlay(track) {
    const audio = audioRef.current ?? (audioRef.current = new Audio());

    // 같은 곡을 다시 누르면 멈춥니다.
    if (playingId === track.id) {
      audio.pause();
      setPlayingId(null);
      return;
    }

    audio.pause();
    audio.src = track.previewUrl;
    // 재생 위치가 바뀔 때마다 진행 막대를 갱신합니다.
    audio.ontimeupdate = () =>
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    audio.onended = () => {
      setPlayingId(null);
      setProgress(0);
    };
    audio.play().catch(() => setPlayingId(null));
    setPlayingId(track.id);
    setNowPlaying(track);
    setProgress(0);
  }

  function handleStop() {
    audioRef.current?.pause();
    setPlayingId(null);
    setNowPlaying(null);
    setProgress(0);
  }

  function handleSelectMood(nextMood) {
    audioRef.current?.pause();
    setPlayingId(null);
    setNowPlaying(null);
    setProgress(0);
    setMood(nextMood);
    setShowFavorites(false);
  }

  const list = view === 'settings' ? [] : showFavorites ? favorites : tracks;

  return (
    <div className="app">
      <section className="hero" style={{ background: mood.background }}>
        <div className="hero-inner">
          <nav className="topbar">
            <div className="brand">🎧 Mood Music</div>
            <NavMenu view={view} onChange={setView} className="top-menu" />

            <div className="hamburger-wrap">
              <button
                className="hamburger"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="메뉴 열기"
                aria-expanded={menuOpen}
              >
                ☰
              </button>
              {menuOpen && (
                <NavMenu
                  view={view}
                  onChange={(next) => {
                    setView(next);
                    setMenuOpen(false);
                  }}
                  className="menu-dropdown"
                />
              )}
            </div>
          </nav>
          <p className="hero-sub">지금 이 기분에 딱 맞는</p>
          <h1 className="hero-title">{mood.message}</h1>

          <div className="now-card">
            <div className="now-icon">{mood.emoji}</div>
            <div className="now-text">
              <span>지금 기분</span>
              <strong>{mood.label}</strong>
              <small>{mood.tags}</small>
            </div>
            <button
              className="refresh"
              onClick={() => setRetryKey((k) => k + 1)}
              aria-label="추천 새로고침"
            >
              ↻
            </button>
          </div>
        </div>
      </section>

      <nav className="moods">
        {MOODS.map((item) => (
          <button
            key={item.id}
            className={!showFavorites && item.id === mood.id ? 'mood active' : 'mood'}
            onClick={() => handleSelectMood(item)}
          >
            <span className="mood-icon" style={{ background: item.accent }}>
              {item.emoji}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="tabs">
        <button
          className={!showFavorites ? 'tab active' : 'tab'}
          onClick={() => setShowFavorites(false)}
        >
          추천곡
        </button>
        <button
          className={showFavorites ? 'tab active' : 'tab'}
          onClick={() => setShowFavorites(true)}
        >
          즐겨찾기 ({favorites.length})
        </button>
      </div>

      {view === 'settings' && (
        <section className="settings">
          <h2 className="section-title">설정</h2>
          <h3 className="settings-label">테마</h3>
          <div className="theme-options">
            {THEMES.map((item) => (
              <button
                key={item.id}
                className={theme === item.id ? 'theme-option active' : 'theme-option'}
                aria-pressed={theme === item.id}
                onClick={() => setTheme(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p>자동은 기기의 밝기 설정을 따라가요.</p>

          <h3 className="settings-label">즐겨찾기</h3>
          <p>즐겨찾기 목록({favorites.length}곡)을 모두 지울 수 있어요.</p>
          <button
            className="retry"
            onClick={() => {
              if (window.confirm('즐겨찾기를 모두 지울까요?')) clearFavorites();
            }}
          >
            즐겨찾기 모두 지우기
          </button>
        </section>
      )}

      {view === 'search' && (
        <p className="status">검색 기능은 준비 중이에요. 지금은 기분 아이콘으로 음악을 찾아 주세요.</p>
      )}

      {view === 'home' && <h2 className="section-title">추천 음악</h2>}
      {view === 'home' && loading && <p className="status">불러오는 중...</p>}
      {view === 'home' && error && (
        <div className="status error">
          <p>{error}</p>
          <button className="retry" onClick={() => setRetryKey((k) => k + 1)}>
            다시 시도
          </button>
        </div>
      )}
      {showFavorites && favorites.length === 0 && (
        <p className="status">아직 즐겨찾기한 곡이 없어요. ☆을 눌러 저장해 보세요.</p>
      )}

      <section className="grid">
        {list.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
            isPlaying={playingId === track.id}
            onTogglePlay={handleTogglePlay}
            isFavorite={isFavorite(track.id)}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </section>

      <NavMenu view={view} onChange={setView} className="bottom-menu" />

      {nowPlaying && (
        <footer className="player">
          <div className="player-info">
            <strong>{nowPlaying.title}</strong>
            <span>{nowPlaying.artist}</span>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{ width: `${progress * 100}%` }} />
          </div>
          <button className="play" onClick={() => handleTogglePlay(nowPlaying)}>
            {playingId === nowPlaying.id ? '⏸' : '▶'}
          </button>
          <button className="play" onClick={handleStop}>⏹</button>
        </footer>
      )}
    </div>
  );
}
