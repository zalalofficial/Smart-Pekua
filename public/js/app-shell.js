// অ্যাপের ভেতরের ব্রাউজার ও pull-to-refresh
(() => {
    if (window.smartPekuaShell) return;
    window.smartPekuaShell = true;

    // বাইরের লিংক অ্যাপের ভেতরে (Custom Tab) খোলে; মেনুতে "Open in Chrome" থাকে
    const browser = () => window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Browser;
    const external = url => {
        try {
            const u = new URL(url, location.href);
            return /^https?:$/.test(u.protocol) && u.host !== location.host && !/\.apk$/i.test(u.pathname) ? u.href : null;
        } catch { return null; }
    };

    document.addEventListener("click", event => {
        const link = event.target.closest?.("a[href]");
        const url = link && external(link.href);
        if (!url || !browser()) return;
        event.preventDefault();
        browser().open({ url });
    }, true);

    const originalOpen = window.open.bind(window);
    window.open = (url, ...rest) => {
        const target = url && external(url);
        if (target && browser()) { browser().open({ url: target }); return null; }
        return originalOpen(url, ...rest);
    };

    // পেজের একদম ওপরে থাকা অবস্থায় নিচে টানলে রিফ্রেশ
    const tip = document.createElement("div");
    tip.style.cssText = "position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:100000;padding:8px 14px;border-radius:20px;background:#14284b;color:#fff;font-size:13px;display:none;white-space:nowrap;";
    let startY = null, distance = 0;

    const scrolledInside = node => {
        for (; node && node !== document.body; node = node.parentElement) {
            if (node.scrollTop > 0 || node.matches("#spAiOverlay, .sp-ai-overlay, input, textarea, select")) return true;
        }
        return false;
    };
    const reset = () => { startY = null; distance = 0; tip.style.display = "none"; };

    document.addEventListener("touchstart", event => {
        reset();
        if (event.touches.length === 1 && window.scrollY <= 0 && !scrolledInside(event.target)) {
            startY = event.touches[0].clientY;
        }
    }, { passive: true });

    document.addEventListener("touchmove", event => {
        if (startY === null) return;
        distance = event.touches[0].clientY - startY;
        if (distance < 30 || window.scrollY > 0) { tip.style.display = "none"; return; }
        if (!tip.isConnected) document.body.appendChild(tip);
        tip.style.display = "block";
        tip.textContent = distance > 110 ? "↻ ছেড়ে দিন, রিফ্রেশ হবে" : "↓ আরও টানুন";
    }, { passive: true });

    document.addEventListener("touchend", () => {
        const refresh = distance > 110 && window.scrollY <= 0;
        reset();
        if (refresh) location.reload();
    });
    document.addEventListener("touchcancel", reset);
})();
