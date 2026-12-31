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
            const el = (tag, className, ...children) => {
                const node = document.createElement(tag);
                node.className = className;
                node.append(...children);
                return node;
            };
            const approved = d.status === "Approved";
            const title = el("div", "title",
                el("strong", "", d.bags ? `${d.bags} ব্যাগ রক্ত` : "রক্ত দরকার"),
                el("span", "", `📅 ${d.needDate}`));
            const top = el("div", "top", el("span", "group", d.group), title,
                el("span", approved ? "status ok" : "status", approved ? "অনুমোদিত" : "অপেক্ষমাণ"));
            const call = el("a", "", "📞 কল");
            call.href = "tel:" + String(d.phone).replace(/[^\d+]/g, "");
            const actions = el("div", "actions", call);
            if (!approved) {
                const approve = action("✅ Approve", () => updateDoc(ref, { status: "Approved" }));
                approve.className = "approve";
                actions.append(approve);
            }
            const remove = action("🗑 মুছুন", async () => { if (confirm("মুছবেন?")) await deleteDoc(ref); else remove.disabled = false; });
            remove.className = "remove";
            actions.append(remove);
            const body = el("div", "body",
                el("span", "", `📍 ${d.place}`),
                el("span", "", `👤 ${d.name || "—"} · ${d.phone}`));
            if (d.patient) body.append(el("div", "note", d.patient));
            body.append(actions);
            card.append(top, body);
            list.append(card);
        });
    } catch (error) {
        console.error(error);
        list.textContent = "লোড করা যায়নি।";
    }
}

load();
