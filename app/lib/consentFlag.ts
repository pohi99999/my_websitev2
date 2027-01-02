// The cookie banner is rendered with the HTML, so a first visit paints it at once (it was the /kapcsolat LCP
// element at ~4 s when it waited for client JS; Marveen 5574). A visitor who already chose is told apart before
// the first paint by this tiny inline <head> script: it marks <html data-consent="set">, and globals.css hides
// the banner for that, so it never flashes. Kept out of the 'use client' module: a server component importing
// a constant from there gets a client reference, not the string.
export const CONSENT_STORAGE_KEY = 'pt-cookie-consent';

// The head script also keeps a choice made before the page's own scripts run: on a slow phone the banner stands there
// for seconds by then, and the click was lost. Only the visitor's own click on one of the two buttons counts, and what
// is stored is that button's own value. It starts no counter: GoogleAnalytics.tsx reads the stored choice when it runs.
export const CONSENT_FLAG_SCRIPT = `(function(){
var key=${JSON.stringify(CONSENT_STORAGE_KEY)},root=document.documentElement;
function valid(c){return c==='all'||c==='necessary'}
try{if(valid(localStorage.getItem(key)))root.setAttribute('data-consent','set')}catch(e){}
document.addEventListener('click',function(e){
var b=e.isTrusted&&e.target.closest&&e.target.closest('#cookie-consent button');
if(!b||!valid(b.value))return;
try{localStorage.setItem(key,b.value)}catch(e){}
root.setAttribute('data-consent','set');
},true);
})()`;
