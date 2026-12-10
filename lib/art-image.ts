import { ART_HEIGHT, ART_WIDTH, stretchArtSvg } from "@/lib/stretch-art";

const SCALE = 2;
const cache = new Map<string, Promise<string | undefined>>();

/**
 * 동작 그림을 알림 이미지로 쓸 PNG data URL로 바꾼다.
 * 알림 이미지는 SVG를 받지 못하는 브라우저가 있어 PNG로 만든다. 실패하면 그림 없이 알림을 보낸다.
 */
export function getArtImage(moveId: string): Promise<string | undefined> {
  let pending = cache.get(moveId);
  if (!pending) {
    // 실패한 결과는 캐시에 남기지 않아, 다음 알림에서 다시 시도한다.
    pending = render(moveId).catch(() => {
      cache.delete(moveId);
      return undefined;
    });
    cache.set(moveId, pending);
  }
  return pending;
}

async function render(moveId: string): Promise<string> {
  const blob = new Blob([stretchArtSvg(moveId)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = ART_WIDTH * SCALE;
    canvas.height = ART_HEIGHT * SCALE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas를 쓸 수 없어요");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
