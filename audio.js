"use strict";
// Original generated tracks and UI sound recordings, no external audio dependency.
const Sound=(()=>{
 const paths={title:"assets/title.mp3",game:"assets/game.mp3",result:"assets/result.mp3",tap:"assets/tap.mp3?v=5",start:"assets/start.mp3?v=5",correct:"assets/correct.mp3?v=5",wrong:"assets/wrong.mp3?v=5",wipe:"assets/wipe.mp3?v=5",cursor:"assets/se-cursor.mp3?v=5",page:"assets/se-page.mp3?v=5",question:"assets/se-question.mp3?v=5",select:"assets/se-select.mp3?v=5",archive:"assets/se-archive.mp3?v=5",scene:"assets/se-scene.mp3?v=5",complete:"assets/se-complete.mp3?v=5",text:"assets/se-text.mp3?v=5"};
 let ctx=null,master=null,musicBus=null,fxBus=null,unlocked=false,enabled=true,volume=.65,fxVolume=.60,desired="title",current=null,serial=0,unlockPromise=null,lastText=-Infinity;
 const cache={},inflight={};
 try{enabled=localStorage.getItem("sw-sound")!=="off";const saved=localStorage.getItem("sw-volume");if(saved!==null)volume=Math.max(0,Math.min(1,Number(saved)||0));const fxSaved=localStorage.getItem("sw-fx-volume");if(fxSaved!==null)fxVolume=Math.max(0,Math.min(1,Number(fxSaved)||0));}catch{}
 function audioContext(){const C=window.AudioContext||window.webkitAudioContext;if(!ctx&&C){ctx=new C();master=ctx.createGain();musicBus=ctx.createGain();fxBus=ctx.createGain();master.gain.value=enabled?volume:0;musicBus.gain.value=.62;fxBus.gain.value=fxVolume;musicBus.connect(master);fxBus.connect(master);master.connect(ctx.destination)}return ctx}
 function load(name){if(cache[name])return Promise.resolve(cache[name]);if(inflight[name])return inflight[name];if(!ctx)return Promise.resolve(null);inflight[name]=fetch(paths[name],{cache:"force-cache"}).then(r=>{if(!r.ok)throw new Error("Audio missing");return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(buffer=>(cache[name]=buffer)).catch(()=>null).finally(()=>delete inflight[name]);return inflight[name]}
 async function sync(){if(!unlocked||!enabled||!ctx||ctx.state!=="running")return;const name=desired;if(current&&current.name===name)return;const ticket=++serial;const buffer=await load(name);if(!buffer||ticket!==serial||desired!==name||!enabled||ctx.state!=="running")return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;source.connect(gain);gain.connect(musicBus);const t=ctx.currentTime;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.5);source.start(t);const old=current;current={name,source,gain};if(old){try{old.gain.gain.cancelScheduledValues(t);old.gain.gain.setTargetAtTime(0,t,.09);old.source.stop(t+.5)}catch{}}}
 function unlock(){
  if(!enabled)return Promise.resolve(false);
  if(unlockPromise)return unlockPromise;
  try{if(!audioContext())return Promise.resolve(false);
   unlockPromise=ctx.resume().then(()=>{unlocked=ctx.state==="running";if(unlocked){sync();Object.keys(paths).forEach(load)}return unlocked}).catch(()=>false).finally(()=>unlockPromise=null);
   return unlockPromise;
  }catch{return Promise.resolve(false)}
 }
 function playTrack(name){desired=name;sync()}
 function effect(name,{gain=1,delay=0}={}){
  if(!enabled||fxVolume<=0||!ctx||!paths[name])return;
  if(name==="text"){
   if(ctx.currentTime-lastText<.34)return;
   lastText=ctx.currentTime;
  }
  const ready=unlocked&&ctx.state==="running"?Promise.resolve(true):unlockPromise;
  if(!ready)return;
  ready.then(ok=>{if(!ok||!enabled||ctx.state!=="running")return;
   return load(name).then(buffer=>{
    if(!buffer||!enabled||ctx.state!=="running")return;
    try{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;
     g.gain.value=(name==="tap"?.55:name==="wipe"?.62:name==="text"?.36:.87)*Math.max(0,Math.min(1.2,gain));
     s.connect(g);g.connect(fxBus);s.start(ctx.currentTime+Math.max(0,delay));
    }catch{}
   })
  }).catch(()=>{})
 }
 function applyVolume(){if(master&&ctx)master.gain.setTargetAtTime(enabled?volume:0,ctx.currentTime,.025)}
 function setEnabled(value){enabled=value;try{localStorage.setItem("sw-sound",enabled?"on":"off")}catch{};applyVolume();if(enabled)unlock();else{serial++;if(current){try{current.source.stop()}catch{}current=null}}}
 function setFxVolume(v){fxVolume=Math.max(0,Math.min(1,v));try{localStorage.setItem("sw-fx-volume",String(fxVolume))}catch{}if(fxBus&&ctx)fxBus.gain.setTargetAtTime(fxVolume,ctx.currentTime,.03)}
 function setVolume(v){volume=Math.max(0,Math.min(1,v));try{localStorage.setItem("sw-volume",String(volume))}catch{}applyVolume()}
 if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled&&unlocked)ctx.resume().then(sync).catch(()=>{})});
 return {unlock,playTrack,effect,setEnabled,setVolume,setFxVolume,get fxVolume(){return fxVolume},get enabled(){return enabled},get unlocked(){return unlocked},get volume(){return volume}};
})();
