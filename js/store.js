// 存檔：作品進 IndexedDB，統計進 localStorage；都不可用時退回記憶體
let db=null,mem=[];const KEY='dmaf-save-v1';
export const fresh=()=>({coins:0,fame:0,count:0,days:0,simStreak:0,angryStreak:0,oddStreak:0,prettyTips:0,pretty:0,trollWin:0,titles:[],best:0,mode:null,run:null,folk:[],things:{},course:{},bestDay:0,relayBest:0,photos:0,photoSec:300,chains:[],nick:'',music:true,sfx:true,seen:false});
export function load(){try{return{...fresh(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return fresh()}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true}catch{return false}}
export async function open(){if(db)return true;try{db=await new Promise((r,j)=>{const q=indexedDB.open('dmaf-album',1);q.onupgradeneeded=()=>q.result.createObjectStore('works',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error);setTimeout(()=>j(new Error('timeout')),3000)});return true}catch{db=null;return false}}
const tx=(m,f)=>new Promise((r,j)=>{const t=db.transaction('works',m),q=f(t.objectStore('works'));t.oncomplete=()=>r(q.result);t.onerror=()=>j(t.error);t.onabort=()=>j(t.error)});
export const persistent=()=>!!db;
export async function put(w){if(db)try{await tx('readwrite',s=>s.put(w));return true}catch{}mem=mem.filter(x=>x.id!==w.id);mem.push(w);return false}
export async function del(id){mem=mem.filter(x=>x.id!==id);if(db)try{await tx('readwrite',s=>s.delete(id))}catch{}}
export async function all(){let a=mem.slice();if(db)try{a=a.concat(await tx('readonly',s=>s.getAll()))}catch{}return a.sort((x,y)=>y.id-x.id)}
