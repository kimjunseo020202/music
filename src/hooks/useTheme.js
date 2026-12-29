import { useEffect, useState } from 'react';

// 설정에서 고를 수 있는 테마입니다. 'auto'는 기기 설정(밝기)을 따릅니다.
export const THEMES = [
  { id: 'light', label: '라이트' },
  { id: 'dark', label: '다크' },
  { id: 'auto', label: '자동' },
];

const STORAGE_KEY = 'mood-music-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readSavedTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return THEMES.some((t) => t.id === saved) ? saved : 'auto';
}

export function useTheme() {
  const [theme, setTheme] = useState(readSavedTheme);
  // 실제로 적용되는 색 모드(light 또는 dark)입니다.
  const [resolved, setResolved] = useState('light');

  // 테마 선택을 저장합니다.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // 자동이면 기기 설정을 읽고, 기기 설정이 바뀌면 따라서 바꿉니다.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const update = () => {
      if (theme === 'auto') setResolved(media.matches ? 'dark' : 'light');
      else setResolved(theme);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [theme]);

  // <html data-theme="dark"> 처럼 표시해서 CSS가 색을 바꾸게 합니다.
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  return { theme, setTheme };
}
