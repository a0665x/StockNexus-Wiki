/* Simulation time and render resolution have independent budgets. */
(function(root){
 'use strict';
 function clock(){
  const step=1/60;let remainder=0;
  return {get alpha(){return Math.max(0,Math.min(1,remainder/step));},reset(){remainder=0;},advance(seconds,active=true){
   if(!active){remainder=0;return [0];}
   remainder+=Math.max(0,Math.min(.25,Number(seconds)||0));
   const count=Math.floor((remainder+1e-9)/step);remainder-=count*step;
   return count?Array(count).fill(step):[0];
  }};
 }
 function quality(){
  let scale=1,slow=0,fast=0,changed=-Infinity,frameMs=0,idleSince=null;
  function restore(now){const before=scale;scale=1;slow=fast=0;idleSince=null;changed=now;return before!==scale;}
  return {get scale(){return scale;},get frameMs(){return frameMs;},restore,sample(ms,now,active){
   if(!active){slow=fast=0;idleSince??=now;if(scale<1&&now-idleSince>=700)return restore(now);return false;}
   idleSince=null;if(ms<=0)return false;
   frameMs=ms;slow=ms>40?slow+1:0;fast=ms<22?fast+1:0;
   const before=scale;
   if(slow>=4&&now-changed>500){scale=Math.max(.55,+(scale-.15).toFixed(2));slow=0;}
   else if(fast>=90&&now-changed>2500){scale=Math.min(1,+(scale+.05).toFixed(2));fast=0;}
   if(scale!==before){changed=now;return true;}return false;
  }};
 }
 const interpolate=(before,after,alpha)=>({x:before.x+(after.x-before.x)*alpha,z:before.z+(after.z-before.z)*alpha});
 const api={clock,quality,interpolate};if(typeof module==='object')module.exports=api;else root.ArenaPerformance=api;
})(globalThis);
