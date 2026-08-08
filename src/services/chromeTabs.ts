// Chrome Tabs API service wrapper

import type { TabInfo } from '../types';

function chromeAvailable(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.tabs;
}

export async function getCurrentTabs(): Promise<TabInfo[]> {
  if (!chromeAvailable()) return [];
  const tabs = await chrome.tabs.query({});
  return tabs.map(mapTab);
}

export async function getActiveTab(): Promise<TabInfo | null> {
  if (!chromeAvailable()) return null;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab ? mapTab(tab) : null;
}

export async function closeTab(tabId: number): Promise<void> {
  if (!chromeAvailable()) return;
  return chrome.tabs.remove(tabId);
}

export async function pinTab(tabId: number, pinned: boolean): Promise<void> {
  if (!chromeAvailable()) return;
  await chrome.tabs.update(tabId, { pinned });
}

export async function muteTab(tabId: number, muted: boolean): Promise<void> {
  if (!chromeAvailable()) return;
  await chrome.tabs.update(tabId, { muted });
}

export async function focusTab(tabId: number): Promise<void> {
  if (!chromeAvailable()) return;
  await chrome.tabs.update(tabId, { active: true });
}

export async function createTab(url: string): Promise<void> {
  if (!chromeAvailable()) return;
  await chrome.tabs.create({ url });
}

export async function getRecentlyClosed(): Promise<chrome.sessions.Session[]> {
  if (typeof chrome === 'undefined' || !chrome.sessions) return [];
  return chrome.sessions.getRecentlyClosed({ maxResults: 10 });
}

export async function restoreSession(sessionId: string): Promise<void> {
  if (typeof chrome === 'undefined' || !chrome.sessions) return;
  await chrome.sessions.restore(sessionId);
}

export async function bookmarkCurrentTab(): Promise<void> {
  if (!chromeAvailable()) return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.url && tab?.title && chrome.bookmarks) {
    await chrome.bookmarks.create({ title: tab.title, url: tab.url });
  }
}

function mapTab(tab: chrome.tabs.Tab): TabInfo {
  return {
    id: tab.id ?? -1,
    title: tab.title ?? 'Untitled',
    url: tab.url ?? '',
    favicon: tab.favIconUrl,
    active: tab.active,
    pinned: tab.pinned,
    muted: tab.mutedInfo?.muted ?? false,
    groupId: tab.groupId,
  };
}
