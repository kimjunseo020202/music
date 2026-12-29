import { useEffect, useState } from 'react';

const STORAGE_KEY = 'mood-music-favorites';

// 즐겨찾기 목록을 LocalStorage에 저장하고 불러오는 훅입니다.
export function useFavorites() {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
    } catch {
      return [];
    }
  });

  // 목록이 바뀔 때마다 LocalStorage에 저장합니다.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const isFavorite = (id) => favorites.some((track) => track.id === id);

  const toggleFavorite = (track) => {
    setFavorites((prev) =>
      prev.some((item) => item.id === track.id)
        ? prev.filter((item) => item.id !== track.id)
        : [...prev, track]
    );
  };

  // 즐겨찾기를 모두 지웁니다.
  const clearFavorites = () => setFavorites([]);

  return { favorites, isFavorite, toggleFavorite, clearFavorites };
}
