"use client";

import { useEffect, useRef } from "react";

const WORKER_SOURCE = "setInterval(() => postMessage(0), 1000)";

/**
 * 1초마다 callback을 부른다. 숨겨진 탭에서는 페이지의 타이머가 1분에 한 번으로 느려지므로,
 * 가능하면 느려지지 않는 Web Worker의 타이머로 박자를 맞춘다.
 */
export function useTicker(callback: () => void): void {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });

  useEffect(() => {
    const run = () => latest.current();
    run();

    let worker: Worker | undefined;
    let workerUrl: string | undefined;
    let intervalId: ReturnType<typeof setInterval> | undefined;
    try {
      workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
      worker = new Worker(workerUrl);
      worker.onmessage = run;
    } catch {
      intervalId = setInterval(run, 1000);
    }
    document.addEventListener("visibilitychange", run);

    return () => {
      document.removeEventListener("visibilitychange", run);
      worker?.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);
}
