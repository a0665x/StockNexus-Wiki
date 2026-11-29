'use strict';
importScripts('/arena-layout.js','/arena-motion.js');
self.onmessage=({data})=>{
 try{self.postMessage({positions:[...ArenaMotion.layout(data.nodes,data.links)]});}
 catch{self.postMessage({error:true});}
};
