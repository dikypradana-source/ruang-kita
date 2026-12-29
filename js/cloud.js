import { CONFIG } from "./config.js";
import { CATALOG, normalizeCatalog } from "../data/catalog.js";

const deviceKey = "ruang-kita.connection.v1";
const key = () => "ruang-kita.key:" + CONFIG.gasEndpoint;
const configured = CONFIG.gasEndpoint;
// Hanya alamat deployment produksi. Tolak parameter, fragmen, kredensial dan host tiruan.
export function isWebApp(url) {
  return typeof url === "string" && /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url);
}
function deviceConnection() {
  try {
    const saved = JSON.parse(localStorage.getItem(deviceKey));
    if (isWebApp(saved?.url) && typeof saved.secret === "string" && saved.secret) return saved;
  } catch { /* Mode lokal tetap tersedia saat penyimpanan ditolak. */ }
}
let deviceURL = configured ? "" : deviceConnection()?.url || "";
if (deviceURL) CONFIG.gasEndpoint = deviceURL;

export function token(){
  if (deviceURL && CONFIG.gasEndpoint === deviceURL) {
    const saved = deviceConnection();
    return saved?.url === deviceURL ? saved.secret : "";
  }
  try{return CONFIG.gasEndpoint && localStorage.getItem(key());}catch{return "";}
}
export function request(data, secret=token()){
  return post(CONFIG.gasEndpoint, data, secret);
}
async function post(endpoint, data, secret, signal){
  const controller=new AbortController();
  const abort=()=>controller.abort();
  if(signal?.aborted) throw Error("Dibatalkan");
  signal?.addEventListener("abort",abort,{once:true});
  const timeout=setTimeout(abort,20000);
  try{
    const response=await fetch(endpoint,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
      body:JSON.stringify({...data,token:secret}),signal:controller.signal});
    if(!response.ok)throw Error();
    const result=await response.json();
    if(result.ok !== true)throw Error(result.error);
    return result;
  }finally{
    clearTimeout(timeout);
    signal?.removeEventListener("abort",abort);
  }
}
export async function connect(secret, url=CONFIG.gasEndpoint, signal){
  if (!isWebApp(url) || (configured && configured !== url)) throw Error("Alamat tidak valid");
  if (!secret?.trim()) throw Error("Kunci kosong");
  await post(url,{action:"ping"},secret,signal);
  if (signal?.aborted) throw Error("Dibatalkan");
  if (configured) {
    localStorage.setItem(key(),secret);
  } else {
    // Satu penulisan agar URL dan kunci selalu tersimpan berpasangan.
    localStorage.setItem(deviceKey,JSON.stringify({url,secret}));
    deviceURL = CONFIG.gasEndpoint = url;
  }
}
export function disconnect(){
  if (deviceURL) {
    localStorage.removeItem(deviceKey);
    deviceURL = CONFIG.gasEndpoint = "";
  } else {
    localStorage.removeItem(key());
  }
}
export async function catalog(){
  if(!CONFIG.gasEndpoint)return;
  try{
    const url=new URL(CONFIG.gasEndpoint);
    url.searchParams.set("action","catalog");
    const {rows}=await (await fetch(url,{cache:"no-store"})).json();
    const changes=normalizeCatalog(rows);
    for(const change of changes) Object.assign(CATALOG.find(i=>i.id===change.id),change);
  }catch{console.warn("Menggunakan katalog perangkat.");}
}
