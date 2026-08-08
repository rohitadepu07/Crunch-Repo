import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bookmark, BookmarkFolder } from '../types';
import { generateId } from '../utils/generateId';

interface BookmarkState {
  bookmarks: Bookmark[];
  folders: BookmarkFolder[];
  searchQuery: string;
  selectedFolderId: string | null;

  // Actions
  addBookmark: (bookmark: Omit<Bookmark, 'id' | 'createdAt' | 'updatedAt' | 'visitCount'>) => void;
  updateBookmark: (id: string, updates: Partial<Bookmark>) => void;
  deleteBookmark: (id: string) => void;
  togglePin: (id: string) => void;
  recordVisit: (id: string) => void;

  addFolder: (name: string, parentId?: string) => void;
  updateFolder: (id: string, name: string) => void;
  deleteFolder: (id: string) => void;

  importChromeBookmarks: (items: chrome.bookmarks.BookmarkTreeNode[]) => void;

  setSearchQuery: (q: string) => void;
  setSelectedFolder: (id: string | null) => void;
}

function flattenChromeBookmarks(
  nodes: chrome.bookmarks.BookmarkTreeNode[],
  bookmarks: Bookmark[],
  folders: BookmarkFolder[],
  parentId?: string
) {
  for (const node of nodes) {
    if (node.url) {
      bookmarks.push({
        id: generateId(),
        chromeId: node.id,
        title: node.title || node.url,
        url: node.url,
        folderId: parentId,
        pinned: false,
        tags: [],
        visitCount: 0,
        createdAt: node.dateAdded ?? Date.now(),
        updatedAt: Date.now(),
      });
    } else if (node.children) {
      const folder: BookmarkFolder = {
        id: generateId(),
        chromeId: node.id,
        name: node.title,
        parentId,
        children: [],
        createdAt: node.dateAdded ?? Date.now(),
      };
      folders.push(folder);
      flattenChromeBookmarks(node.children, bookmarks, folders, folder.id);
    }
  }
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set) => ({
      bookmarks: [],
      folders: [],
      searchQuery: '',
      selectedFolderId: null,

      addBookmark: (data) =>
        set((s) => ({
          bookmarks: [
            ...s.bookmarks,
            {
              ...data,
              id: generateId(),
              visitCount: 0,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ],
        })),

      updateBookmark: (id, updates) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) =>
            b.id === id ? { ...b, ...updates, updatedAt: Date.now() } : b
          ),
        })),

      deleteBookmark: (id) =>
        set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.id !== id) })),

      togglePin: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) =>
            b.id === id ? { ...b, pinned: !b.pinned, updatedAt: Date.now() } : b
          ),
        })),

      recordVisit: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) =>
            b.id === id
              ? {
                  ...b,
                  visitCount: b.visitCount + 1,
                  lastVisited: Date.now(),
                  updatedAt: Date.now(),
                }
              : b
          ),
        })),

      addFolder: (name, parentId) =>
        set((s) => ({
          folders: [
            ...s.folders,
            {
              id: generateId(),
              name,
              parentId,
              children: [],
              createdAt: Date.now(),
            },
          ],
        })),

      updateFolder: (id, name) =>
        set((s) => ({
          folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)),
        })),

      deleteFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          bookmarks: s.bookmarks.filter((b) => b.folderId !== id),
        })),

      importChromeBookmarks: (nodes) => {
        const bookmarks: Bookmark[] = [];
        const folders: BookmarkFolder[] = [];
        flattenChromeBookmarks(nodes, bookmarks, folders);
        set({ bookmarks, folders });
      },

      setSearchQuery: (q) => set({ searchQuery: q }),
      setSelectedFolder: (id) => set({ selectedFolderId: id }),
    }),
    { name: 'novadash-bookmarks' }
  )
);
