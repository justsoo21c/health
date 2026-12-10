"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "stretch-reminder:change";

/** 같은 창에서 localStorage 값을 바꾼 뒤 화면에 알린다. 다른 창의 변경은 `storage` 이벤트가 알린다. */
export function notifyStoredChange(): void {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** localStorage의 원본 문자열을 구독한다. 서버 렌더링에서는 null이다. */
export function useStoredRaw(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
}
