let kakaoPromise;

export const hasKakaoMapKey = Boolean(
  import.meta.env.VITE_KAKAO_MAP_KEY &&
  import.meta.env.VITE_KAKAO_MAP_KEY !== "YOUR_KAKAO_JAVASCRIPT_KEY",
);

export function loadKakaoMap() {
  if (window.kakao?.maps) return Promise.resolve(window.kakao);
  if (kakaoPromise) return kakaoPromise;
  if (!hasKakaoMapKey) {
    return Promise.reject(new Error(".env에 VITE_KAKAO_MAP_KEY를 설정해 주세요."));
  }

  kakaoPromise = new Promise((resolve, reject) => {
    const finish = () => window.kakao.maps.load(() => resolve(window.kakao));
    const existing = document.querySelector('script[data-trippik-kakao="true"]');
    if (existing) {
      existing.addEventListener("load", finish, { once: true });
      existing.addEventListener("error", () => reject(new Error("카카오 지도 스크립트를 불러오지 못했습니다.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.dataset.trippikKakao = "true";
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${import.meta.env.VITE_KAKAO_MAP_KEY}&autoload=false`;
    script.onload = finish;
    script.onerror = () => reject(new Error("카카오 지도 스크립트를 불러오지 못했습니다."));
    document.head.appendChild(script);
  });

  return kakaoPromise;
}
