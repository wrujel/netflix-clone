/** True for titles that must play through YouTube's own player. */
export const isYouTube = (url: string) =>
  /^https:\/\/(www\.youtube\.com|youtu\.be)\//.test(url);

/** Opens a direct video file past its titles, using a media fragment. */
export const startAt = (url: string, seconds: number | null) =>
  seconds ? `${url}#t=${seconds}` : url;
