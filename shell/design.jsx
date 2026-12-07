// VITRUVIAN HELIX — permanent GTNH 2.9 base, exactly 8x8 chunks.
const {Structure,Fill,Block,Stairs}=window.GtnhBlueprint;
const W=128,H=72,C=63,ops=[];let n=0;const k=s=>s+"-"+n++;
const B={stone:"minecraft:stonebrick@0",marble:"chisel:marble@0",iron:"minecraft:iron_block@0",glass:"minecraft:glass@0",cyan:"minecraft:diamond_block@0",blue:"minecraft:lapis_block@0",glow:"minecraft:glowstone@0",stairs:"minecraft:stone_brick_stairs@0",fluix:"appliedenergistics2:tile.BlockFluix@0",qglass:"appliedenergistics2:tile.BlockQuartzGlass@0",cable:"gregtech:gt.blockcasings13@0",pipe:"gregtech:gt.blockcasings13@2",mv:"gregtech:gt.blockcasings@2",asm:"gregtech:gt.blockcasings2@9",proc:"gregtech:gt.blockcasings2@6",chem:"gregtech:gt.blockcasings8@0",data:"gregtech:gt.blockcasings2@7",pump:"gregtech:gt.blockcasings2@10"};
function fill(x1,y1,z1,x2,y2,z2,b,t){ops.push(<Fill key={k(t)} block={b} from={[x1,y1,z1]} to={[x2,y2,z2]}/>);}
function put(x,y,z,b,t){ops.push(<Block key={k(t)} block={b} at={[x,y,z]}/>);}
function line(x1,y1,z1,x2,y2,z2,b,t){let d=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),Math.abs(z2-z1));for(let i=0;i<=d;i++){let q=d?i/d:0;put(Math.round(x1+(x2-x1)*q),Math.round(y1+(y2-y1)*q),Math.round(z1+(z2-z1)*q),b,t);}}
function disk(cx,y,cz,rx,rz,b,t){for(let z=-rz;z<=rz;z++){let q=1-z*z/(rz*rz);if(q>0){let x=Math.floor(rx*Math.sqrt(q));fill(cx-x,y,cz+z,cx+x,y,cz+z,b,t);}}}
function ring(cx,y,cz,ro,ri,b,t){for(let z=-ro;z<=ro;z++){let q=1-z*z/(ro*ro);if(q<=0)continue;let xo=Math.floor(ro*Math.sqrt(q)),qi=1-z*z/(ri*ri),xi=qi>0?Math.floor(ri*Math.sqrt(qi)):-1;if(xi<0)fill(cx-xo,y,cz+z,cx+xo,y,cz+z,b,t);else if(xo>xi){fill(cx-xo,y,cz+z,cx-xi-1,y,cz+z,b,t);fill(cx+xi+1,y,cz+z,cx+xo,y,cz+z,b,t);}}}
function path(fn,steps,b,t){for(let i=0;i<=steps;i++){let p=fn(i/steps),x=Math.round(p[0]),y=Math.round(p[1]),z=Math.round(p[2]);fill(x-1,y,z-1,x+1,y,z+1,b,t);}}
const lobes=[
 {a:-1.55,r:42,y:17,rx:14,rz:11,b:B.proc},
 {a:-.52,r:43,y:29,rx:13,rz:12,b:B.asm},
 {a:.52,r:42,y:17,rx:15,rz:10,b:B.chem},
 {a:1.55,r:43,y:29,rx:12,rz:14,b:B.pump},
 {a:2.62,r:42,y:17,rx:14,rz:11,b:B.data},
 {a:3.66,r:43,y:29,rx:13,rz:12,b:B.mv}
];
// Broken six-lobed foundation; no rectangular perimeter slab.
disk(C,5,C,25,25,B.stone,"core-foundation");
for(let i=0;i<6;i++){let a=i*Math.PI/3+.18;disk(C+Math.round(39*Math.cos(a)),5,C+Math.round(39*Math.sin(a)),16,13,B.stone,"wing-foundation");}
// Central reactor atrium, four annular decks and open vertical void.
ring(C,16,C,19,11,B.marble,"lower-atrium");
ring(C,28,C,20,12,B.marble,"mid-atrium");
ring(C,40,C,18,11,B.marble,"upper-atrium");
ring(C,53,C,14,9,B.marble,"crown-atrium");
for(let i=0;i<12;i++){let a=i*Math.PI/6,x=C+Math.round(12*Math.cos(a)),z=C+Math.round(12*Math.sin(a));line(x,16,z,x,55,z,B.iron,"core-rib");}
for(let i=0;i<8;i++){let a=i*Math.PI/4,x=C+Math.round(19*Math.cos(a)),z=C+Math.round(19*Math.sin(a));for(let y=27;y<=43;y+=4)put(x,y,z,B.glass,"single-pane-window");}
// Six unequal industrial lobes, with floor area, perimeter ribs and clearly marked machine bays.
for(let i=0;i<lobes.length;i++){let m=lobes[i],x=C+Math.round(m.r*Math.cos(m.a)),z=C+Math.round(m.r*Math.sin(m.a));disk(x,m.y,z,m.rx,m.rz,B.marble,"habitat-deck");for(let j=0;j<48;j++){let a=2*Math.PI*j/48;put(x+Math.round((m.rx+1)*Math.cos(a)),m.y+1,z+Math.round((m.rz+1)*Math.sin(a)),B.iron,"habitat-rib");}for(let q=-1;q<=1;q++)fill(x+q*4-1,m.y+1,z-1,x+q*4+1,m.y+2,z+1,m.b,"machine-bay");put(x,m.y+1,z-m.rz,B.cyan,"entry");put(x,m.y+1,z+m.rz,B.cyan,"exit");}
// Walkable curved bridges from hub to each industrial lobe, all on the lobe's floor elevation.
for(let i=0;i<lobes.length;i++){let m=lobes[i],x=C+Math.round(m.r*Math.cos(m.a)),z=C+Math.round(m.r*Math.sin(m.a)),sx=C+Math.round(17*Math.cos(m.a)),sz=C+Math.round(17*Math.sin(m.a)),ex=x-Math.round((m.rx-1)*Math.cos(m.a)),ez=z-Math.round((m.rz-1)*Math.sin(m.a));path(t=>{let u=1-t;return [u*u*sx+2*u*t*(C+Math.sin(i*1.3)*7)+t*t*ex,m.y,u*u*sz+2*u*t*(C+Math.cos(i*1.7)*7)+t*t*ez];},54,B.marble,"bridge");}
// Three continuous circulation rings; the core stays open.
ring(C,16,C,31,29,B.iron,"lower-circulation");
ring(C,28,C,34,32,B.iron,"middle-circulation");
ring(C,40,C,27,25,B.iron,"upper-circulation");
// Four switchback stair cores with landings; stairs connect the three occupied levels.
for(let i=0;i<4;i++){let a=i*Math.PI/2+Math.PI/4,x=C+Math.round(23*Math.cos(a)),z=C+Math.round(23*Math.sin(a));for(let f=0;f<3;f++){let y=16+f*12,dx=f%2===0?1:-1;fill(x-3,y,z-3,x+3,y,z+3,B.marble,"stair-landing");for(let s=0;s<12;s++)ops.push(<Stairs key={k("stair")} block={B.stairs} at={[x+dx*(s-3),y+s,z+(f%2===0?0:1)]} facing={dx>0?"west":"east"}/>);}}
// Asymmetric overhead crescents bind the separate lobes into one sculptural mass.
for(let i=0;i<3;i++){let a=i*2*Math.PI/3+.2;for(let s=0;s<=90;s++){let t=s/90,q=a-.95+1.9*t,r=51+7*Math.sin(Math.PI*t),y=33+14*Math.sin(Math.PI*t)+5*Math.sin(2*q);put(C+Math.round(r*Math.cos(q)),Math.round(y),C+Math.round(r*Math.sin(q)),B.iron,"swept-crescent");}}
// Dedicated, separated infrastructure trunks at subfloor level. These are routing corridors/casings, not a claimed live network.
for(let i=0;i<6;i++){let m=lobes[i],x=C+Math.round(37*Math.cos(m.a)),z=C+Math.round(37*Math.sin(m.a));line(C,9,C,x,9,z,B.cable,"power-route-casing");line(C,10,C,x,10,z,B.pipe,"fluid-route-casing");line(C,11,C,x,11,z,B.blue,"item-route-marker");}
// Upper command gallery and AE2 visual anchor.
disk(C,57,C,9,7,B.marble,"command-gallery");
fill(C-3,58,C-2,C+3,59,C+2,B.fluix,"me-hub-marker");
for(let i=-2;i<=2;i++){put(C+i,60,C-3,B.qglass,"display");put(C+i,60,C+3,B.cyan,"console-light");}
// Four ground approaches, each meeting the perimeter circulation and an elevated portal.
for(let [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){let x=C+dx*54,z=C+dz*54;line(C,7,C,x,7,z,B.stone,"approach");for(let y=7;y<=13;y++){put(x-dz*2,y,z+dx*2,B.iron,"portal-pylon");put(x+dz*2,y,z-dx*2,B.iron,"portal-pylon");}put(x,14,z,B.cyan,"portal-crown");}
for(let i=0;i<24;i++){let a=2*Math.PI*i/24;put(C+Math.round(55*Math.cos(a)),8,C+Math.round(55*Math.sin(a)),B.glow,"perimeter-light");}
export default function Design(){return <div style={{display:"grid",gap:16,padding:16}}><Structure name="VITRUVIAN HELIX — GTNH 2.9 / 8x8 chunks" size={[W,H,W]} viewHeight={720}>{ops}</Structure></div>;}
