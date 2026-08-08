// Chrome Bookmarks API service wrapper

export async function getChromeBookmarks(): Promise<chrome.bookmarks.BookmarkTreeNode[]> {
  if (typeof chrome === 'undefined' || !chrome.bookmarks) return [];
  return chrome.bookmarks.getTree();
}

export async function createChromeBookmark(
  title: string,
  url: string,
  parentId?: string
): Promise<chrome.bookmarks.BookmarkTreeNode> {
  return chrome.bookmarks.create({ title, url, parentId });
}

export async function updateChromeBookmark(
  id: string,
  title: string,
  url: string
): Promise<chrome.bookmarks.BookmarkTreeNode> {
  return chrome.bookmarks.update(id, { title, url });
}

export async function removeChromeBookmark(id: string): Promise<void> {
  return chrome.bookmarks.remove(id);
}

export async function searchChromeBookmarks(
  query: string
): Promise<chrome.bookmarks.BookmarkTreeNode[]> {
  if (typeof chrome === 'undefined' || !chrome.bookmarks) return [];
  return chrome.bookmarks.search(query);
}

export function getFavicon(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch {
    return '';
  }
}
