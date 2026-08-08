// NovaDash Background Service Worker (Manifest V3)
// Handles: Pomodoro notifications, alarms, tab tracking

// ── Alarm: Pomodoro notifications ────────────────────────
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'pomodoro-end') {
    chrome.notifications.create('pomodoro-done', {
      type: 'basic',
      iconUrl: 'assets/icon-48.png',
      title: 'NovaDash — Pomodoro Complete!',
      message: 'Time to take a break. Great focus session! 🎉',
      priority: 2,
    });
  }
  if (alarm.name === 'break-end') {
    chrome.notifications.create('break-done', {
      type: 'basic',
      iconUrl: 'assets/icon-48.png',
      title: 'NovaDash — Break Over',
      message: 'Ready for the next focus session? Let\'s go! ⚡',
      priority: 2,
    });
  }
});

// ── Install ───────────────────────────────────────────────
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[NovaDash] Extension installed. Welcome!');
  }
});

// Keep the service worker alive for alarms
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ pong: true });
  }
  if (message.type === 'SET_ALARM') {
    chrome.alarms.create(message.name, { delayInMinutes: message.delayInMinutes });
    sendResponse({ ok: true });
  }
  if (message.type === 'CLEAR_ALARM') {
    chrome.alarms.clear(message.name);
    sendResponse({ ok: true });
  }
  return true;
});
