const PROJECT_ID = "smart-pekua-abb44";
const SITE_ORIGIN = "https://smartpekua.netlify.app";
const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const ALLOWED_TYPES = new Set(["general", "emergency", "lost_found", "blood_request", "app_update", "awareness", "other"]);
const ANDROID_ORIGINS = new Set(["https://localhost", "http://localhost", "capacitor://localhost"]);
let cachedJwks = null;
let cachedJwksAt = 0;
let cachedAccessToken = "";
let cachedAccessTokenUntil = 0;
const recentSends = new Map();

function json(status, data, origin) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  }});
}
function b64url(bytes) {
  const a = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (const b of a) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function utf8(s) { return new TextEncoder().encode(s); }
function decodePart(s) {
  const normalized = s.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(padded), c => c.charCodeAt(0))));
}
function pemBytes(pem) {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, "");
  const raw = atob(body);
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function cleanText(value, max) { return String(value ?? "").trim().slice(0, max); }
function firestoreValue(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(firestoreValue) } };
  if (typeof value === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k,v]) => [k, firestoreValue(v)])) } };
  return { nullValue: null };
}
function firestoreFields(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k,v]) => [k, firestoreValue(v)]));
}
function fromFirestore(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFirestore);
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k,x]) => [k,fromFirestore(x)]));
  return null;
}
function fromFields(fields = {}) { return Object.fromEntries(Object.entries(fields).map(([k,v]) => [k,fromFirestore(v)])); }

async function getServiceAccount(env) {
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) throw new Error("Cloudflare Secret FIREBASE_SERVICE_ACCOUNT_JSON সেট করা হয়নি।");
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (account.project_id !== PROJECT_ID || !account.client_email || !account.private_key) throw new Error("Firebase Service Account তথ্য সঠিক নয়।");
  return account;
}
async function getGoogleAccessToken(env) {
  if (cachedAccessToken && Date.now() < cachedAccessTokenUntil) return cachedAccessToken;
  const sa = await getServiceAccount(env);
  const now = Math.floor(Date.now()/1000);
  const header = b64url(utf8(JSON.stringify({ alg:"RS256", typ:"JWT" })));
  const claims = b64url(utf8(JSON.stringify({
    iss: sa.client_email, scope: FCM_SCOPE + " https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3500
  })));
  const unsigned = header + "." + claims;
  const key = await crypto.subtle.importKey("pkcs8", pemBytes(sa.private_key), { name:"RSASSA-PKCS1-v1_5", hash:"SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, utf8(unsigned));
  const assertion = unsigned + "." + b64url(signature);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method:"POST", headers:{ "Content-Type":"application/x-www-form-urlencoded" },
    body:new URLSearchParams({ grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer", assertion })
  });
  const data = await response.json();
  if (!response.ok || !data.access_token) throw new Error("Google service authorization ব্যর্থ হয়েছে।");
  cachedAccessToken = data.access_token;
  cachedAccessTokenUntil = Date.now() + Math.max(60, Number(data.expires_in || 3600) - 120) * 1000;
  return cachedAccessToken;
}
async function googleFetch(env, url, options = {}) {
  const token = await getGoogleAccessToken(env);
  const response = await fetch(url, { ...options, headers: {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
    ...(options.headers || {})
  }});
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch {}
  if (!response.ok) {
    const detail = data?.error || data;
    const error = new Error("Google API request ব্যর্থ (HTTP " + response.status + ").");
    error.httpStatus = response.status;
    error.apiError = detail;
    throw error;
  }
  return data;
}
async function verifyFirebaseIdToken(token, env) {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Firebase login token সঠিক নয়।");
  const header = decodePart(parts[0]);
  const claims = decodePart(parts[1]);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Firebase token signature format সঠিক নয়।");
  if (!cachedJwks || Date.now() - cachedJwksAt > 3600000) {
    const response = await fetch(FIREBASE_JWKS_URL);
    if (!response.ok) throw new Error("Firebase token verification key পাওয়া যায়নি।");
    cachedJwks = await response.json();
    cachedJwksAt = Date.now();
  }
  const jwk = cachedJwks.keys.find(k => k.kid === header.kid);
  if (!jwk) {
    cachedJwks = null;
    throw new Error("Firebase token signing key মেলেনি।");
  }
  const key = await crypto.subtle.importKey("jwk", jwk, { name:"RSASSA-PKCS1-v1_5", hash:"SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, Uint8Array.from(atob(parts[2].replace(/-/g,"+").replace(/_/g,"/") + "=".repeat((4-parts[2].length%4)%4)), c=>c.charCodeAt(0)), utf8(parts[0]+"."+parts[1]));
  const now = Math.floor(Date.now()/1000);
  if (!valid || claims.aud !== PROJECT_ID || claims.iss !== "https://securetoken.google.com/" + PROJECT_ID ||
      !claims.sub || claims.sub.length > 128 || claims.exp <= now || claims.iat > now + 300 || claims.auth_time > now + 300) {
    throw new Error("Firebase login token যাচাই করা যায়নি বা মেয়াদ শেষ।");
  }
  return claims;
}
async function firestoreGet(env, path) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/" + path;
  return googleFetch(env, url);
}
async function isAdmin(env, uid) {
  try {
    const doc = await firestoreGet(env, "admins/" + encodeURIComponent(uid));
    return doc.fields?.role?.stringValue === "admin";
  } catch { return false; }
}
async function registerToken(request, env, origin) {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return json(401, {success:false,message:"Android Firebase login token পাওয়া যায়নি।"}, origin);
  const claims = await verifyFirebaseIdToken(match[1], env);
  if (claims.firebase?.sign_in_provider !== "anonymous") return json(403,{success:false,message:"Android Anonymous login গ্রহণযোগ্য নয়।"},origin);
  const input = await request.json();
  const token = typeof input.token === "string" ? input.token.trim() : "";
  if (token.length < 50 || token.length > 4096) return json(400,{success:false,message:"FCM registration token সঠিক নয়।"},origin);
  const digest = await crypto.subtle.digest("SHA-256", utf8(token));
  const key = [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const fields = firestoreFields({ token, platform:"android-apk", userAgent:cleanText(input.userAgent,350), updatedAt:new Date().toISOString(), appId:"android-anonymous-auth", active:true });
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/push_notification_tokens/" + key;
  await googleFetch(env,url,{method:"PATCH",body:JSON.stringify({fields})});
  return json(200,{success:true,message:"এই ডিভাইসে Push Notification নিবন্ধিত হয়েছে।",platform:"android-apk"},origin);
}

async function recordAppActivity(request, env, origin) {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return json(401,{success:false,message:"Android Firebase login token পাওয়া যায়নি।"},origin);
  const claims = await verifyFirebaseIdToken(match[1],env);
  if (claims.firebase?.sign_in_provider !== "anonymous") return json(403,{success:false,message:"Android Anonymous login গ্রহণযোগ্য নয়।"},origin);
  const input = await request.json();
  const installationId = cleanText(input.installationId,80);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(installationId)) {
    return json(400,{success:false,message:"Installation ID সঠিক নয়।"},origin);
  }
  const digest = await crypto.subtle.digest("SHA-256",utf8(installationId));
  const key = [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const docUrl = "https://firestore.googleapis.com/v1/projects/"+PROJECT_ID+"/databases/(default)/documents/app_installations/"+key;
  let previous = {};
  try { const old = await googleFetch(env,docUrl); previous = fromFields(old.fields || {}); }
  catch (error) { if (error.httpStatus !== 404) throw error; }
  const now = new Date().toISOString();
  const fields = firestoreFields({
    platform:"android-apk",
    firstSeen:previous.firstSeen || now,
    lastSeen:now,
    appVersion:cleanText(input.appVersion || "unknown",40),
    build:cleanText(input.build || "",40),
    osVersion:cleanText(input.osVersion || "unknown",80),
    userAgent:cleanText(input.userAgent || "",350),
    active:true
  });
  await googleFetch(env,docUrl,{method:"PATCH",body:JSON.stringify({fields})});
  return json(200,{success:true,message:"App activity recorded."},origin);
}
async function getAppStatistics(request, env, origin) {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return json(401,{success:false,message:"অ্যাডমিন লগইন প্রয়োজন।"},origin);
  const claims = await verifyFirebaseIdToken(match[1],env);
  if (!(await isAdmin(env,claims.sub))) return json(403,{success:false,message:"আপনার অ্যাডমিন অনুমতি নেই।"},origin);
  const readCollection = async (collection) => {
    let docs = [], pageToken = "", pages = 0;
    do {
      const url = "https://firestore.googleapis.com/v1/projects/"+PROJECT_ID+"/databases/(default)/documents/"+collection+"?pageSize=1000"+(pageToken?"&pageToken="+encodeURIComponent(pageToken):"");
      const result = await googleFetch(env,url);
      docs.push(...(result.documents || []));
      pageToken = result.nextPageToken || "";
      pages++;
    } while (pageToken && pages < 100);
    return {docs,truncated:!!pageToken};
  };
  const [installsResult,tokensResult] = await Promise.all([
    readCollection("app_installations"),
    readCollection("push_notification_tokens")
  ]);
  const installs = installsResult.docs.map(doc=>({id:doc.name.split("/").pop(),...fromFields(doc.fields||{})}));
  const tokens = tokensResult.docs.map(doc=>fromFields(doc.fields||{})).filter(x=>x.platform==="android-apk" && x.active!==false && !!x.token);
  const now = Date.now(), day = 86400000;
  const active = installs.filter(x=>Date.parse(x.lastSeen||"") >= now-30*day);
  const versionCounts = {};
  const daily = {};
  for (let i=29;i>=0;i--) { const d=new Date(now-i*day); daily[d.toISOString().slice(0,10)]=0; }
  for (const x of installs) {
    const v=x.appVersion||"unknown"; versionCounts[v]=(versionCounts[v]||0)+1;
    const d=String(x.firstSeen||"").slice(0,10);
    if (Object.prototype.hasOwnProperty.call(daily,d)) daily[d]++;
  }
  const months = {};
  for (const x of installs) { const m=String(x.firstSeen||"").slice(0,7); if(m) months[m]=(months[m]||0)+1; }
  const recent = installs.slice().sort((a,b)=>Date.parse(b.lastSeen||0)-Date.parse(a.lastSeen||0)).slice(0,100).map(x=>({
    id:x.id.slice(0,10),appVersion:x.appVersion||"unknown",osVersion:x.osVersion||"unknown",firstSeen:x.firstSeen||"",lastSeen:x.lastSeen||""
  }));
  return json(200,{success:true,stats:{
    totalInstallations:installs.length,active30Days:active.length,inactive:Math.max(0,installs.length-active.length),
    registeredAndroidPushDevices:tokens.length,versionCounts,dailyInstalls:daily,monthlyInstalls:months,recent,
    collectedFrom:"2027-01-02",historicalCoverage:"নতুন APK আপডেটের পর থেকে নির্ভুল ইনস্টল/সক্রিয় তথ্য সংগ্রহ হবে।",
    truncated:installsResult.truncated||tokensResult.truncated
  }},origin);
}

const GITHUB_REPO = "zalalofficial/Smart-Pekua";
const GITHUB_BRANCH = "android-fcm";
function safeRepoPath(value) {
  const path=String(value||"").replace(/^\/+|\/+$/g,"");
  if(!path)return "";
  if(path.length>500||path.includes("\\")||path.includes("\0"))throw new Error("ফাইলের পথ সঠিক নয়।");
  const parts=path.split("/");
  if(parts.some(part=>!part||part==="."||part===".."||part.length>180))throw new Error("ফাইলের পথ সঠিক নয়।");
  return parts.join("/");
}
function githubEncodedPath(path){return path.split("/").map(encodeURIComponent).join("/");}

async function githubApi(env, apiPath, options = {}) {
  if (!env.GITHUB_TOKEN) {
    throw new Error("Cloudflare Secret GITHUB_TOKEN সেট করা হয়নি।");
  }

  const response = await fetch("https://api.github.com" + apiPath, {
    method: options.method || "GET",
    headers: {
  "Authorization": "Bearer " + env.GITHUB_TOKEN,
  "Accept": "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "Smart-Pekua-Admin-Worker",
      ...(options.body ? {"Content-Type": "application/json"} : {})
    },
    ...(options.body ? {body: JSON.stringify(options.body)} : {})
  });

  const raw = await response.text();
  let data = {};

  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {}

  if (!response.ok) {
    const detail = cleanText(
      data.message || raw || "GitHub থেকে বিস্তারিত Error পাওয়া যায়নি।",
      300
    );

    const error = new Error(
      "GitHub API ব্যর্থ হয়েছে (HTTP " +
      response.status + "): " + detail
    );

    error.httpStatus = response.status;
    error.githubRequestId = response.headers.get("x-github-request-id") || "";
    error.rateLimitRemaining = response.headers.get("x-ratelimit-remaining") || "";

    throw error;
  }

  return data;
}
async function githubAdmin(request,env,origin){
  const auth=request.headers.get("authorization")||"",match=auth.match(/^Bearer\s+(.+)$/i);
  if(!match)return {error:json(401,{success:false,message:"অ্যাডমিন লগইন প্রয়োজন।"},origin)};
  const claims=await verifyFirebaseIdToken(match[1],env);
  if(!(await isAdmin(env,claims.sub)))return {error:json(403,{success:false,message:"আপনার অ্যাডমিন অনুমতি নেই।"},origin)};
  if(!env.GITHUB_TOKEN)return {error:json(503,{success:false,message:"GitHub সংযোগের Secret পাওয়া যায়নি।"},origin)};
  return {claims};
}
async function githubFileManager(request,env,origin,action){
  const access=await githubAdmin(request,env,origin);if(access.error)return access.error;
  const input=await request.json(),path=safeRepoPath(input.path),base="/repos/"+GITHUB_REPO+"/contents",ref="?ref="+encodeURIComponent(GITHUB_BRANCH);
  if(action==="list"){
    const data=await githubApi(env,base+(path?"/"+githubEncodedPath(path):"")+ref);
    const items=(Array.isArray(data)?data:[data]).map(x=>({name:x.name,path:x.path,type:x.type,size:x.size||0,sha:x.sha}));
    return json(200,{success:true,path,items},origin);
  }
  if(action==="read"){
    if(!path)return json(400,{success:false,message:"ফাইল নির্বাচন করুন।"},origin);
    const data=await githubApi(env,base+"/"+githubEncodedPath(path)+ref);
    if(data.type!=="file")return json(400,{success:false,message:"এটি সাধারণ ফাইল নয়।"},origin);
    return json(200,{success:true,file:{name:data.name,path:data.path,size:data.size,sha:data.sha,encoding:data.encoding,content:data.content||""}},origin);
  }
  if(action==="save"){
    if(!path)return json(400,{success:false,message:"ফাইলের নাম দিন।"},origin);
    const content=String(input.contentBase64||"").replace(/\s/g,"");
    if(content.length>8*1024*1024)return json(413,{success:false,message:"ফাইলটি খুব বড়। সর্বোচ্চ ৬ MB পর্যন্ত সমর্থিত।"},origin);
    if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(content))return json(400,{success:false,message:"ফাইলের Base64 তথ্য সঠিক নয়।"},origin);
    const body={message:cleanText(input.message||"Update "+path+" via Smart Pekua Admin",180),content,branch:GITHUB_BRANCH};
    if(input.sha)body.sha=cleanText(input.sha,100);
    else {try{const existing=await githubApi(env,base+"/"+githubEncodedPath(path)+ref);if(existing.type==="file")body.sha=existing.sha;}catch(error){if(error.httpStatus!==404)throw error;}}
    const data=await githubApi(env,base+"/"+githubEncodedPath(path),{method:"PUT",body});
    return json(200,{success:true,path,commitSha:data.commit?.sha||"",sha:data.content?.sha||"",message:"ফাইল GitHub-এ Commit হয়েছে।"},origin);
  }
  if(action==="delete"){
    if(!path||!input.sha)return json(400,{success:false,message:"ফাইল ও SHA প্রয়োজন।"},origin);
    const data=await githubApi(env,base+"/"+githubEncodedPath(path),{method:"DELETE",body:{
      message:cleanText(input.message||"Delete "+path+" via Smart Pekua Admin",180),sha:cleanText(input.sha,100),branch:GITHUB_BRANCH
    }});
    return json(200,{success:true,path,commitSha:data.commit?.sha||"",message:"ফাইল মুছে Commit হয়েছে।"},origin);
  }
  if(action==="rename"){
    const newPath=safeRepoPath(input.newPath);
    if(!path||!newPath||path===newPath||!input.sha)return json(400,{success:false,message:"পুরোনো ও নতুন ফাইলের পথ সঠিকভাবে দিন।"},origin);
    const source=await githubApi(env,base+"/"+githubEncodedPath(path)+ref);
    if(source.type!=="file"||source.sha!==input.sha)return json(409,{success:false,message:"ফাইলটি পরিবর্তিত হয়েছে। তালিকা রিফ্রেশ করে আবার চেষ্টা করুন।"},origin);
    if(typeof source.content!=="string"||source.encoding!=="base64")return json(400,{success:false,message:"এই ফাইলটি Rename করা যাচ্ছে না।"},origin);
    await githubApi(env,base+"/"+githubEncodedPath(newPath),{method:"PUT",body:{message:"Rename "+path+" to "+newPath,content:source.content.replace(/\s/g,""),branch:GITHUB_BRANCH}});
    try{
      const removed=await githubApi(env,base+"/"+githubEncodedPath(path),{method:"DELETE",body:{message:"Remove old path after rename: "+path,sha:source.sha,branch:GITHUB_BRANCH}});
      return json(200,{success:true,path:newPath,commitSha:removed.commit?.sha||"",message:"ফাইল Rename হয়েছে।"},origin);
    }catch(error){return json(207,{success:true,partial:true,path:newPath,message:"নতুন নামে ফাইল তৈরি হয়েছে, তবে পুরোনো ফাইলটি মুছতে পারেনি। পুরোনো ফাইলটি আলাদাভাবে পরীক্ষা করুন।"},origin);}
  }
  return json(404,{success:false,message:"GitHub File Manager action পাওয়া যায়নি।"},origin);
}

function validDetails(type, details) {
  if (!details || typeof details !== "object" || Array.isArray(details)) return false;
  const phone = v => /^[0-9+\-\s()]{7,20}$/.test(String(v||""));
  if (type === "blood_request") return ["A+","A-","B+","B-","AB+","AB-","O+","O-"].includes(details.bloodGroup) && Number.isInteger(Number(details.units)) && Number(details.units)>=1 && Number(details.units)<=50 && cleanText(details.patientName,100) && cleanText(details.hospitalName,150) && phone(details.contactPhone);
  if (type === "emergency") return cleanText(details.location,200) && phone(details.contactPhone);
  if (type === "lost_found") return cleanText(details.item,160) && cleanText(details.location,200) && phone(details.contactPhone);
  if (type === "app_update") { try { return /^\d+\.\d+\.\d+$/.test(String(details.appVersion||"")) && new URL(details.updateUrl).protocol==="https:"; } catch { return false; } }
  return true;
}
async function sendNotification(request, env, origin) {
  const auth = request.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return json(401,{success:false,message:"অ্যাডমিন লগইন প্রয়োজন।"},origin);
  const claims = await verifyFirebaseIdToken(match[1],env);
  if (!(await isAdmin(env,claims.sub))) return json(403,{success:false,message:"আপনার অ্যাডমিন অনুমতি নেই।"},origin);
  const last = recentSends.get(claims.sub) || 0;
  if (Date.now()-last < 15000) return json(429,{success:false,message:"একটু অপেক্ষা করে আবার চেষ্টা করুন।"},origin);
  const input = await request.json();
  const title = cleanText(input.title,80), body = cleanText(input.body,240);
  const type = cleanText(input.type || "general",30);
  if (!title || !body) return json(400,{success:false,message:"শিরোনাম ও বার্তা লিখুন।"},origin);
  if (!ALLOWED_TYPES.has(type)) return json(400,{success:false,message:"নোটিফিকেশনের ক্যাটাগরি সঠিক নয়।"},origin);
  const details = input.details || (type==="blood_request" ? input.bloodRequest : {});
  if (!validDetails(type,details)) return json(400,{success:false,message:"নোটিফিকেশনের অতিরিক্ত তথ্য সঠিক নয়।"},origin);
  let targetUrl = cleanText(input.targetUrl ?? input.url ?? "",2048);
  if (targetUrl && !(targetUrl.startsWith("/") && !targetUrl.startsWith("//"))) {
    try { if (new URL(targetUrl).protocol !== "https:") throw new Error(); } catch { return json(400,{success:false,message:"লিংক সঠিক নয়।"},origin); }
  }
  if (type==="app_update" && !targetUrl) targetUrl = details.updateUrl;
  recentSends.set(claims.sub,Date.now());
  const id = crypto.randomUUID().replace(/-/g,"");
  const homeUrl = SITE_ORIGIN + "/?notificationId=" + encodeURIComponent(id);
  const email = cleanText(claims.email || "",254).toLowerCase();
  const notification = { title,body,type,details,url:homeUrl,targetUrl,status:"active",createdAt:new Date().toISOString(),createdBy:email,pushSuccessCount:0,pushFailureCount:0 };
  if (type==="blood_request") notification.bloodRequest = details;
  const docUrl = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/notifications?documentId=" + id;
  await googleFetch(env,docUrl,{method:"POST",body:JSON.stringify({fields:firestoreFields(notification)})});
  const queryUrl = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents:runQuery";
  const query = {structuredQuery:{from:[{collectionId:"push_notification_tokens"}],where:{fieldFilter:{field:{fieldPath:"active"},op:"EQUAL",value:{booleanValue:true}}},limit:5000}};
  const rows = await googleFetch(env,queryUrl,{method:"POST",body:JSON.stringify(query)});
  const entries = (rows||[]).filter(x=>x.document).map(x=>({name:x.document.name, ...fromFields(x.document.fields)})).filter(x=>typeof x.token==="string" && x.token.length>20);
  let successCount=0, failureCount=0, stale=[];
  const fcmDiagnostics = [];
  for(let i=0;i<entries.length;i+=20){
    const batch=entries.slice(i,i+20);
    const results=await Promise.all(batch.map(async entry=>{
      try {
        await googleFetch(env,"https://fcm.googleapis.com/v1/projects/"+PROJECT_ID+"/messages:send",{
  method:"POST",
  body:JSON.stringify({
    message:{
      token:entry.token,
      notification:{title,body},
      data:{title,body,url:homeUrl,notificationId:id,targetUrl,type},
      android:{
        priority:"HIGH",
        notification:{
          channel_id:"smart-pekua-updates",
          sound:"default"
        }
      },
      webpush:{
        headers:{TTL:"86400"},
        notification:{
          icon:SITE_ORIGIN+"/images/icon-192.png",
          badge:SITE_ORIGIN+"/images/icon-192.png",
          tag:"smart-pekua-"+id
        },
        fcmOptions:{
          link:homeUrl
        }
      }
    }
  })
});
return {ok:true};
     } catch(e) {
        const msg=String(e.message||"");
        const diagnostic = {
          platform: cleanText(entry.platform || "unknown", 40),
          httpStatus: Number(e.httpStatus || (msg.match(/HTTP (\\d{3})/) || [])[1] || 0),
          errorCode: cleanText(e.apiError?.status || e.apiError?.code || "UNKNOWN", 100),
          errorMessage: cleanText(e.apiError?.message || msg, 500)
        };
        console.error("Smart Pekua FCM send failed:", JSON.stringify(diagnostic));
        if (fcmDiagnostics.length < 20) fcmDiagnostics.push(diagnostic);
        if(msg.includes("HTTP 404") || msg.includes("HTTP 400")) stale.push(entry.name);
        return {ok:false};
      }
    }));
    for(const r of results) r.ok ? successCount++ : failureCount++;
  }
  for(const name of stale){
    const url="https://firestore.googleapis.com/v1/"+name+"?updateMask.fieldPaths=active&updateMask.fieldPaths=token";
    try { await googleFetch(env,url,{method:"PATCH",body:JSON.stringify({fields:{active:{booleanValue:false},token:{stringValue:""}}})}); } catch {}
  }
  const updateUrl = "https://firestore.googleapis.com/v1/projects/"+PROJECT_ID+"/databases/(default)/documents/notifications/"+id+"?updateMask.fieldPaths=pushSuccessCount&updateMask.fieldPaths=pushFailureCount";
  await googleFetch(env,updateUrl,{method:"PATCH",body:JSON.stringify({fields:{pushSuccessCount:{integerValue:String(successCount)},pushFailureCount:{integerValue:String(failureCount)}}})});
  console.log("Smart Pekua FCM send summary:", JSON.stringify({
    tokenCount: entries.length, successCount, failureCount,
    platforms: [...new Set(entries.map(x => cleanText(x.platform || "unknown", 40)))],
    failureDiagnostics: fcmDiagnostics
  }));
  return json(200,{success:true,notificationId:id,tokenCount:entries.length,successCount,failureCount,removedInvalidTokens:stale.length,message:entries.length?"নোটিফিকেশন পাঠানোর কাজ শেষ হয়েছে।":"বার্তাটি সংরক্ষিত হয়েছে; কোনো ডিভাইস এখনো Push চালু করেনি।"},origin);
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = new Set([SITE_ORIGIN,...ANDROID_ORIGINS]);
    if (!allowed.has(origin)) return json(403,{success:false,message:"এই উৎস থেকে অনুরোধ অনুমোদিত নয়।"},SITE_ORIGIN);
    if (request.method==="OPTIONS") return json(200,{success:true},origin);
    if (request.method!=="POST") return json(405,{success:false,message:"শুধু POST request গ্রহণযোগ্য।"},origin);
    const path = new URL(request.url).pathname.replace(/\/+$/,"");
    try {
      if(path==="/register-token") return await registerToken(request,env,origin);
      if(path==="/app-activity") return await recordAppActivity(request,env,origin);
      if(path==="/admin/app-stats") return await getAppStatistics(request,env,origin);
      if(path==="/send-notification") return await sendNotification(request,env,origin);
      if(path==="/github/list") return await githubFileManager(request,env,origin,"list");
      if(path==="/github/read") return await githubFileManager(request,env,origin,"read");
      if(path==="/github/save") return await githubFileManager(request,env,origin,"save");
      if(path==="/github/delete") return await githubFileManager(request,env,origin,"delete");
      if(path==="/github/rename") return await githubFileManager(request,env,origin,"rename");
      return json(404,{success:false,message:"API endpoint পাওয়া যায়নি।"},origin);
    } 
catch(error) {
  console.error("Smart Pekua Worker error:", error);

  const message = String(error?.message || "");
  const status = Number(error?.httpStatus || 0);

  let safe = "সার্ভার থেকে অনুরোধ সম্পন্ন করা যায়নি।";

  if (
    message.includes("FIREBASE_SERVICE_ACCOUNT_JSON") ||
    message.includes("Service Account")
  ) {
    safe = message;
  } else if (status >= 400 && status < 600) {
    safe = message;
  }

  return json(500, {
        success: false,
        message: safe
      }, origin);
    }
  }
};
