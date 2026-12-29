export default function TrackCard({
  track,
  isPlaying,
  onTogglePlay,
  isFavorite,
  onToggleFavorite,
}) {
  return (
    <article className="card">
      <img src={track.image} alt={`${track.title} 앨범 이미지`} />
      <div className="info">
        <h3>{track.title}</h3>
        <p className="artist">{track.artist}</p>
        <p className="album">{track.album}</p>
      </div>
      <div className="actions">
        <button className="play" onClick={() => onTogglePlay(track)}>
          {isPlaying ? '⏸ 정지' : '▶ 미리 듣기'}
        </button>
        <button
          className={isFavorite ? 'fav active' : 'fav'}
          onClick={() => onToggleFavorite(track)}
          aria-label="즐겨찾기"
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
    </article>
  );
}
