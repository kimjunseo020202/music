// iTunes Search API로 가수별 노래를 찾고, 화면에서 쓰기 편한 모양으로 바꿉니다.
export async function searchMusic(artists, limitPerArtist = 5) {
  const seen = new Set();
  const tracks = [];

  // 요청을 한 번에 몰아 보내면 iTunes가 막을 수 있어서, 가수를 하나씩 순서대로 검색합니다.
  for (const artist of artists) {
    const url =
      'https://itunes.apple.com/search' +
      `?term=${encodeURIComponent(artist)}` +
      `&media=music&entity=song&limit=${limitPerArtist}`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error('검색 요청에 실패했어요. 잠시 후 다시 시도해 주세요.');
    }

    const data = await res.json();

    for (const item of data.results) {
      // 미리 듣기 주소가 있고, 아직 추가하지 않은 곡만 담습니다.
      if (!item.previewUrl || seen.has(item.trackId)) continue;
      seen.add(item.trackId);

      tracks.push({
        id: item.trackId,
        title: item.trackName,
        artist: item.artistName,
        album: item.collectionName,
        // 100x100 이미지를 300x300으로 바꿔 더 선명하게 보여줍니다.
        image: item.artworkUrl100?.replace('100x100bb', '300x300bb'),
        previewUrl: item.previewUrl,
      });
    }
  }

  return tracks;
}
