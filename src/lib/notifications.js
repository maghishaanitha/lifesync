/**
 * Browser notification helpers. Every call degrades quietly: unsupported
 * browsers, denied permission or a constructor error never break the app,
 * and the in-app toast always remains the reliable channel.
 */
export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    return window.Notification.permission;
  } catch {
    return 'unsupported';
  }
}

export async function requestNotificationPermission() {
  if (getNotificationPermission() === 'unsupported') return 'unsupported';
  try {
    const result = await window.Notification.requestPermission();
    return typeof result === 'string' ? result : getNotificationPermission();
  } catch {
    return getNotificationPermission();
  }
}

export function showBrowserNotification(title, options = {}) {
  if (getNotificationPermission() !== 'granted') return false;
  try {
    const notification = new window.Notification(title, {
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: options.tag,
      body: options.body,
    });
    notification.onclick = () => {
      try {
        window.focus();
        notification.close();
      } catch {
        // Closing a dismissed notification is harmless.
      }
    };
    return true;
  } catch {
    return false;
  }
}
