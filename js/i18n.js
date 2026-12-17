const STRINGS={
en:{title:'Blind Depths',scan:'Scan to board, or enter the code',crew:'Crew',empty:'Empty bunk',start:'Dive (arrives in stage 2)',addBot:'Add bot',delBot:'Remove bot',code:'Room code',name:'Your name',join:'Board the sub',wave:'Wave',aboard:'You are aboard. Watch the big screen.',leave:'Leave',connecting:'Connecting…',online:'Connected',full:'The submarine is full (10).',offline:'offline',hostReady:'Room open',netError:'Connection problem, retrying…',missing:'Enter a name and the 4-letter code.'},
es:{title:'Profundidad Ciega',scan:'Escanea para embarcar, o escribe el código',crew:'Tripulación',empty:'Litera libre',start:'Sumergirse (llega en la fase 2)',addBot:'Añadir bot',delBot:'Quitar bot',code:'Código de sala',name:'Tu nombre',join:'Embarcar',wave:'Saludar',aboard:'Estás a bordo. Mira la pantalla grande.',leave:'Salir',connecting:'Conectando…',online:'Conectado',full:'El submarino está lleno (10).',offline:'desconectado',hostReady:'Sala abierta',netError:'Problema de conexión, reintentando…',missing:'Escribe un nombre y el código de 4 letras.'}
};
const COLORS=['#d7352a','#f08a24','#f5cf2f','#4c9a3c','#22a6a1','#2f6fd0','#7a4cc2','#e3609f','#7b4a24','#f4f4f4'];
let lang=localStorage.getItem('bd-lang')||(navigator.language.startsWith('es')?'es':'en');
const T=k=>STRINGS[lang][k];
function toggleLang(){lang=lang==='en'?'es':'en';localStorage.setItem('bd-lang',lang)}
// Tiny DOM helper; text is always set safely
function el(tag,props={},...kids){const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e}
let wakeLock;
async function keepAwake(){try{if(!wakeLock||wakeLock.released)wakeLock=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('pointerdown',keepAwake);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepAwake()});
