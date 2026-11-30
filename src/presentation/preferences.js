const key='caicaibao.presentation.v1';
let saved={};
try { saved=JSON.parse(localStorage.getItem(key)||'{}')||{}; } catch {}
const systemMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false,addEventListener(){}};
const preferences={motion:typeof saved.motion==='boolean'?saved.motion:true,sound:saved.sound===true,ambient:saved.ambient!==false,music:saved.music!==false};
export const getPreferences=()=>({...preferences,motion:preferences.motion&&!systemMotion.matches});
function apply(){
  if(typeof document==='undefined')return;
  const value=getPreferences();
  document.documentElement.dataset.motion=value.motion?'on':'off';
  document.documentElement.dataset.ambient=value.ambient?'on':'off';
  window.dispatchEvent(new CustomEvent('presentationchange',{detail:value}));
}
export function setPreference(name,value){
  if(!Object.hasOwn(preferences,name))return;
  preferences[name]=Boolean(value);
  try { localStorage.setItem(key,JSON.stringify(preferences)); } catch {}
  apply();
}
systemMotion.addEventListener('change',apply);
apply();
