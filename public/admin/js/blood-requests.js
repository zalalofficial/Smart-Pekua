import { db } from "./firebase.js";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const list = document.getElementById("requests");

function action(label, run) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = async () => {
        button.disabled = true;
        try { await run(); await load(); }
        catch (error) { console.error(error); alert("কাজটি করা যায়নি।"); button.disabled = false; }
    };
    return button;
}

async function load() {
    try {
        const snapshot = await getDocs(collection(db, "blood_requests"));
        list.textContent = snapshot.empty ? "কোনো অনুরোধ নেই।" : "";
        snapshot.docs.forEach(item => {
            const d = item.data();
            const ref = doc(db, "blood_requests", item.id);
            const card = document.createElement("article");
            card.textContent = `🩸 ${d.group} · ${d.bags || "?"} ব্যাগ\n👤 ${d.name || "—"}\n📝 ${d.patient || "—"}\n📍 ${d.place}\n📅 ${d.needDate}\n📞 ${d.phone}\nঅবস্থা: ${d.status}\n`;
            if (d.status !== "Approved") card.append(action("✅ Approve", () => updateDoc(ref, { status: "Approved" })));
            card.append(action("🗑 মুছুন", async () => { if (confirm("মুছবেন?")) await deleteDoc(ref); }));
            list.append(card);
        });
    } catch (error) {
        console.error(error);
        list.textContent = "লোড করা যায়নি।";
    }
}

load();
