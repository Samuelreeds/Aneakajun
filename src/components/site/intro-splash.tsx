/**
 * First-visit intro: a black screen with a loading bar, then the slogan fades
 * in and a shine passes across it, then the black fades away to the page.
 *
 * Shown once per browser (remembered in localStorage). The inline script runs
 * before the rest of the page is parsed, so returning visitors never see a
 * flash of it, and visitors without JavaScript or who prefer reduced motion
 * skip it. The script only sets `data-intro` on <html>; the CSS in globals.css
 * ("First-visit intro") does the rest.
 */
const KEY = "aneakajun.intro";

const script = `(function(){try{
if(localStorage.getItem("${KEY}"))return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
localStorage.setItem("${KEY}","1");
}catch(e){return}
var d=document.documentElement,t0=Date.now(),started=false;
d.setAttribute("data-intro","loading");
function go(){if(started)return;started=true;
setTimeout(function(){d.setAttribute("data-intro","show");
setTimeout(function(){d.setAttribute("data-intro","out");
setTimeout(function(){d.removeAttribute("data-intro")},900)},2300)},Math.max(0,1000-(Date.now()-t0)))}
if(document.readyState==="complete")go();else{addEventListener("load",go);setTimeout(go,3500)}
})()`;

export function IntroSplash({ text }: { text: string }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div id="intro" aria-hidden="true">
        <span className="intro-loader" />
        <p className="intro-text">{text}</p>
      </div>
    </>
  );
}
