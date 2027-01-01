import {auth,db} from "../../js/firebase.js";
import {onAuthStateChanged} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import {doc,getDoc} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
const API="https://smart-pekua-notifications.zalal-khan-rony.workers.dev/admin/app-stats";
const $=id=>document.getElementById(id);
const dateText=value=>{if(!value)return "—";const d=new Date(value);return Number.isNaN(d.getTime())?"—":d.toLocaleString("bn-BD",{dateStyle:"short",timeStyle:"short"});};
async function load(){
 $("updated").textContent="সার্ভার থেকে তথ্য আনা হচ্ছে...";
 try{
  const user=auth.currentUser;if(!user)throw new Error("অ্যাডমিন লগইন পাওয়া যায়নি।");
  const token=await user.getIdToken();
  const response=await fetch(API,{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:"{}"});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.success)throw new Error(result.message||"পরিসংখ্যান লোড করা যায়নি।");
  const s=result.stats||{};
  $("total").textContent=Number(s.totalInstallations||0).toLocaleString("bn-BD");
  $("active").textContent=Number(s.active30Days||0).toLocaleString("bn-BD");
  $("inactive").textContent=Number(s.inactive||0).toLocaleString("bn-BD");
  $("tokens").textContent=Number(s.registeredAndroidPushDevices||0).toLocaleString("bn-BD");
  const versions=Object.entries(s.versionCounts||{}).sort((a,b)=>b[1]-a[1]);
  $("versions").replaceChildren();
  if(!versions.length)$("versions").textContent="নতুন APK থেকে এখনো কোনো ইনস্টল রেকর্ড আসেনি।";
  for(const [version,count] of versions){const row=document.createElement("div");row.className="version-row";const name=document.createElement("span");name.textContent="v"+version;const num=document.createElement("strong");num.textContent=Number(count).toLocaleString("bn-BD");row.append(name,num);$("versions").append(row);}
  const days=Object.entries(s.dailyInstalls||{});const max=Math.max(1,...days.map(x=>Number(x[1]||0)));$("daily").replaceChildren();
  for(const [date,count] of days){const wrap=document.createElement("div");wrap.className="bar-wrap";const bar=document.createElement("div");bar.className="bar";bar.style.height=(Math.max(2,Number(count||0)/max*100))+"%";bar.title=date+": "+count;const label=document.createElement("small");label.textContent=date.slice(8);wrap.append(bar,label);$("daily").append(wrap);}
  $("recent").replaceChildren();
  for(const item of (s.recent||[])){const tr=document.createElement("tr");for(const value of [item.id,"v"+item.appVersion,item.osVersion,dateText(item.firstSeen),dateText(item.lastSeen)]){const td=document.createElement("td");td.textContent=value;tr.append(td);} $("recent").append(tr);}
  if(!s.recent?.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="এখনো কোনো নতুন ইনস্টল রেকর্ড নেই।";tr.append(td);$("recent").append(tr);}
  $("coverage").textContent=(s.historicalCoverage||"নতুন APK থেকে তথ্য সংগ্রহ হবে.")+(s.truncated?" ডেটার পরিমাণ বেশি হওয়ায় তালিকার কিছু অংশ সীমিত দেখানো হয়েছে.":"");
  $("updated").textContent="সর্বশেষ রিফ্রেশ: "+new Date().toLocaleString("bn-BD");
 }catch(error){$("updated").textContent=error.message;$("updated").classList.add("error");}
}
$("refresh").addEventListener("click",load);
onAuthStateChanged(auth,async user=>{
 if(!user){location.replace("login.html");return;}
 try{const snap=await getDoc(doc(db,"admins",user.uid));if(!snap.exists()||snap.data()?.role!=="admin"){location.replace("login.html");return;}document.body.classList.remove("auth-pending");await load();}
 catch(error){console.error(error);location.replace("login.html");}
});