// টেনে refresh, আর চেপে ধরলে লিংক/ফাইলের নাম না দেখানো
(() => {
  const style = document.createElement("style");
  style.textContent = "html,body{overscroll-behavior-y:contain}a,img,button{-webkit-touch-callout:none;-webkit-user-drag:none}a,button{-webkit-user-select:none;user-select:none}"
    + "#spPull{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99999;background:#fff;color:#0b5cad;padding:8px 16px;border-radius:20px;box-shadow:0 3px 12px #0003;font-size:14px;display:none}";
  document.head.appendChild(style);
  document.addEventListener("contextmenu", e => {
    if (!e.target.closest("input,textarea,[contenteditable]")) e.preventDefault();
  });
  let startX = 0, startY = null, distance = 0, badge;
  const blocked = el => {
    if (el.closest(".sp-ai-overlay,input,textarea,select")) return true;
    for (; el && el !== document.body; el = el.parentElement) if (el.scrollTop > 0) return true;
    return window.scrollY > 0;
  };
  addEventListener("touchstart", e => {
    distance = 0;
    startY = e.touches.length === 1 && !blocked(e.target) ? e.touches[0].clientY : null;
    startX = e.touches[0].clientX;
  }, { passive: true });
  addEventListener("touchmove", e => {
    if (startY === null) return;
    distance = e.touches[0].clientY - startY;
    if (Math.abs(e.touches[0].clientX - startX) > Math.abs(distance)) distance = 0;
    if (!badge) { badge = document.createElement("div"); badge.id = "spPull"; document.body.appendChild(badge); }
    badge.style.display = distance > 40 ? "block" : "none";
    badge.textContent = distance > 130 ? "ছেড়ে দিন, refresh হবে" : "নিচে টানুন…";
  }, { passive: true });
  const end = reload => {
    if (badge) badge.style.display = "none";
    if (reload && startY !== null && distance > 130) location.reload();
    startY = null;
  };
  addEventListener("touchend", () => end(true));
  addEventListener("touchcancel", () => end(false));
})();
