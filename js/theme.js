// Dark by default; the choice is remembered on each device
let theme=localStorage.getItem('bd-theme')||'dark';
document.documentElement.dataset.theme=theme;
function themeButton(redraw){return el('button',{ariaLabel:'theme',onclick(){
  theme=theme==='dark'?'light':'dark';localStorage.setItem('bd-theme',theme);document.documentElement.dataset.theme=theme;redraw()}},icon(theme==='dark'?'sun':'moon'))}
document.addEventListener('contextmenu',e=>e.preventDefault()); // no long-press menu on held buttons
