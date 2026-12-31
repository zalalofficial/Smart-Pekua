// কার্ডের ঠিকানার লেখা দেখে ইউনিয়ন ফিল্টার
const list = document.querySelector("#donorList, #hospitalList, #hospitalsList");
const unions = {
    "রাজাখালী": ["রাজাখালী"], "টইটং": ["টইটং", "টৈটং"], "বারবাকিয়া": ["বারবাকিয়া"],
    "পেকুয়া": ["পেকুয়া"], "মগনামা": ["মগনামা"], "উজানটিয়া": ["উজানটিয়া"], "শিলখালী": ["শিলখালী"]
};
const clean = text => text.normalize("NFC");

if (list) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", "ইউনিয়ন বাছাই");
    select.style.cssText = "width:100%;min-height:44px;margin:8px 0;padding:0 10px;border-radius:12px;font:inherit;";
    select.add(new Option("সব ইউনিয়ন", ""));
    Object.keys(unions).forEach(name => select.add(new Option(name, name)));
    list.before(select);

    const has = (text, name) => unions[name].some(word => text.includes(clean(word)));
    const apply = () => {
        [...list.children].forEach(card => {
            if (!/card/.test(card.className)) return;
            const text = clean(card.textContent);
            let show = !select.value || has(text, select.value);
            // "পেকুয়া" উপজেলার নামও, তাই অন্য ইউনিয়নের ঠিকানা বাদ
            if (select.value === "পেকুয়া") {
                show = show && !Object.keys(unions).some(n => n !== "পেকুয়া" && has(text, n));
            }
            card.style.display = show ? "" : "none";
        });
    };
    select.addEventListener("change", apply);
    new MutationObserver(apply).observe(list, { childList: true });
}
