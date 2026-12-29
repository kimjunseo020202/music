// 상단 메뉴(PC)와 하단 메뉴(모바일)가 함께 쓰는 공통 메뉴입니다.
const ITEMS = [
  { id: 'home', icon: '🏠', label: '홈' },
  { id: 'search', icon: '🔍', label: '검색' },
  { id: 'favorites', icon: '👤', label: '내 음악' },
  { id: 'settings', icon: '⚙️', label: '설정' },
];

export default function NavMenu({ view, onChange, className }) {
  return (
    <nav className={className}>
      {ITEMS.map((item) => (
        <button
          key={item.id}
          className={view === item.id ? 'nav-item active' : 'nav-item'}
          onClick={() => onChange(item.id)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
