import { useSyncExternalStore } from 'react';

const KEY = 'sidebar-collapsed';
const EVENT = 'sidebar-collapsed-change';

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Desktop sidebar visibility, persisted in localStorage and shared across tabs. */
export function useSidebarCollapsed() {
  const collapsed = useSyncExternalStore(subscribe, read, () => false);

  const toggle = () => {
    try {
      localStorage.setItem(KEY, read() ? '0' : '1');
    } catch {
      /* storage unavailable - the toggle just won't persist */
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return { collapsed, toggle };
}
