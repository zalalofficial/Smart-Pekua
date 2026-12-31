import { db } from "./firebase.js";
import { collection, addDoc, getDocs, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
const today = new Date().toLocaleDateString("en-CA");
$("needDate").min = today;

function el(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}

async function load() {
    try {
        const snapshot = await getDocs(query(collection(db, "blood_requests"), where("status", "==", "Approved")));
        const items = snapshot.docs.map(d => d.data())
            .filter(d => d.needDate >= today)
            .sort((a, b) => a.needDate.localeCompare(b.needDate));
        $("requests").textContent = items.length ? "" : "এখন কোনো অনুরোধ নেই।";
        items.forEach(d => {
            const card = document.createElement("article");
            const box = (className, ...children) => {
                const node = el("div", "");
                node.className = className;
                node.append(...children);
                return node;
            };
            const group = el("span", d.group);
            group.className = "br-group";
            const title = box("", el("strong", d.bags ? `${d.bags.toLocaleString("bn-BD")} ব্যাগ রক্ত দরকার` : "রক্ত দরকার"),
                el("span", "📅 " + new Date(d.needDate + "T00:00").toLocaleDateString("bn-BD", { day: "numeric", month: "long" })));
            const call = el("a", "📞 কল করুন: " + d.phone);
            call.className = "call";
            call.href = "tel:" + d.phone.replace(/[^\d+]/g, "");
            const body = box("br-body", el("span", "📍 " + d.place));
            if (d.name) body.append(el("span", "👤 যোগাযোগ: " + d.name));
            if (d.patient) body.append(box("br-note", el("span", d.patient)));
            body.append(call);
            card.append(box("br-top", group, title), body);
            $("requests").append(card);
        });
    } catch (error) {
        console.error(error);
        $("requests").textContent = "অনুরোধ লোড করা যায়নি।";
    }
}

$("requestForm").addEventListener("submit", async event => {
    event.preventDefault();
    const button = event.target.querySelector("button");
    button.disabled = true;
    try {
        if (!navigator.onLine) throw new Error("offline");
        await addDoc(collection(db, "blood_requests"), {
            name: $("name").value.trim(),
            bags: Number($("bags").value),
            patient: $("patient").value.trim(),
            group: $("group").value,
            place: $("place").value.trim(),
            needDate: $("needDate").value,
            phone: $("phone").value.trim(),
            status: "Pending",
            createdAt: serverTimestamp()
        });
        event.target.reset();
        $("message").textContent = "✅ পাঠানো হয়েছে। admin অনুমোদন দিলে তালিকায় দেখা যাবে।";
    } catch (error) {
        console.error(error);
        $("message").textContent = "❌ পাঠানো যায়নি। আবার চেষ্টা করুন।";
    } finally {
        button.disabled = false;
    }
});

load();
