/**
 * Extract URLs from text and return an array of URL objects with their positions
 */
export interface ExtractedUrl {
  url: string;
  startIndex: number;
  endIndex: number;
}

export const extractUrls = (text: string): ExtractedUrl[] => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls: ExtractedUrl[] = [];
  let match;

  while ((match = urlRegex.exec(text)) !== null) {
    urls.push({
      url: match[1],
      startIndex: match.index,
      endIndex: match.index + match[1].length,
    });
  }

  return urls;
};

/**
 * Check if a string is a valid URL
 */
export const isValidUrl = (string: string): boolean => {
  try {
    // eslint-disable-next-line no-new
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
};

/**
 * Extract the first URL from text
 */
export const getFirstUrl = (text: string): string | null => {
  const urls = extractUrls(text);
  return urls.length > 0 ? urls[0].url : null;
};

/**
 * Remove only the first URL from text and return cleaned text
 */
export const removeFirstUrlFromText = (text: string): string => {
  return text.replace(/(https?:\/\/[^\s]+)/, '').trim();
};
