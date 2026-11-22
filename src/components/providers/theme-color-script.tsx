export const THEME_INIT_SCRIPT = `(function(){try{
var hex=localStorage.getItem('app_primary_color_v1')||'#008236';
if(!hex.startsWith('#'))hex='#'+hex;
var clean=hex.replace('#','').slice(0,6);
if(clean.length===6){
  var r=parseInt(clean.slice(0,2),16)/255;
  var g=parseInt(clean.slice(2,4),16)/255;
  var b=parseInt(clean.slice(4,6),16)/255;
  var toLinear=function(c){return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
  var lum=0.2126*toLinear(r)+0.7152*toLinear(g)+0.0722*toLinear(b);
  var fg=lum>0.4?'#0f172a':'#ffffff';
  var el=document.documentElement;
  el.style.setProperty('--primary',hex);
  el.style.setProperty('--primary-foreground',fg);
  el.style.setProperty('--ring',hex);
  el.style.setProperty('--sidebar-primary',hex);
  el.style.setProperty('--sidebar-primary-foreground',fg);
  el.style.setProperty('--sidebar-ring',hex);
}
}catch(e){}})();`
