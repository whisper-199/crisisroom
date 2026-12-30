(function(root){
const angles=['NE','SE','SW','NW'];
function initial(){return {quarter:0,zoom:1}}
function rotate(c,step){return {...c,quarter:((c.quarter+step)%4+4)%4}}
function zoom(c,amount){return {...c,zoom:Math.round(Math.min(1.6,Math.max(.8,c.zoom+amount))*100)/100}}
function transformed(x,y,quarter){const a=x-8.5,b=y-6.5;return [[a,b],[-b,a],[-a,-b],[b,-a]][quarter]}
function project(x,y,z,quarter,scale,w,h){const [a,b]=transformed(x,y,quarter);return [w*.5+(a-b)*scale,h*.55+(a+b)*scale*.45-z*scale/40]}
const api={angles,initial,rotate,zoom,transformed,project};if(typeof module!=='undefined')module.exports=api;else root.Camera=api;
})(typeof window!=='undefined'?window:globalThis);
