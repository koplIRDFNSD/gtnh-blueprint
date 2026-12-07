// NEXUS — AZURE SINGULARITY / asymmetric alien megastructure
// Twisted orbital blades, obsidian pressure shells and luminous cyan structures.
// No brown palette, rectangular habitat boxes or conventional station symmetry.

const { Structure, Fill, Block } = window.GtnhBlueprint;
const W=192, H=80, L=192, CX=95, CZ=95, CY=40;
const parts=[];
let seq=0;
const key=(s)=>`${s}-${seq++}`;

const B={
  titanium:"minecraft:iron_block@0",
  pearl:"minecraft:quartz_block@0",
  dark:"minecraft:obsidian@0",
  glass:"minecraft:stained_glass@3",
  clear:"minecraft:glass@0",
  cyan:"minecraft:diamond_block@0",
  blue:"minecraft:lapis_block@0",
  deck:"minecraft:quartz_block@0"
};

function putCube(x,y,z,r,block,tag){
  const ix=Math.round(x), iy=Math.round(y), iz=Math.round(z);
  const rr=Math.max(0,Math.floor(r));
  parts.push(<Fill key={key(tag)} block={block}
    from={[ix-rr,iy-rr,iz-rr]} to={[ix+rr,iy+rr,iz+rr]}/>);
}

// Ellipsoidal pressure hull, built as thin curved voxel shells.
function ellipsoid(cx,cy,cz,rx,ry,rz,thickness,block,tag){
  const innerX=rx-thickness, innerY=ry-thickness, innerZ=rz-thickness;
  for(let dy=-ry;dy<=ry;dy++){
    const outerY=1-(dy*dy)/(ry*ry);
    const innerYv=innerY>0 ? 1-(dy*dy)/(innerY*innerY) : -1;
    if(outerY<=0) continue;
    const zMax=Math.floor(rz*Math.sqrt(outerY));
    for(let dz=-zMax;dz<=zMax;dz++){
      const outerTerm=outerY-(dz*dz)/(rz*rz);
      const xo=Math.floor(rx*Math.sqrt(Math.max(0,outerTerm)));
      const innerTerm=innerYv-(innerZ>0?(dz*dz)/(innerZ*innerZ):999);
      const xi=innerTerm>0?Math.floor(innerX*Math.sqrt(innerTerm)):-1;
      if(xi<0){
        parts.push(<Fill key={key(tag)} block={block}
          from={[cx-xo,cy+dy,cz+dz]} to={[cx+xo,cy+dy,cz+dz]}/>);
      }else if(xo>xi){
        parts.push(<Fill key={key(tag)} block={block}
          from={[cx-xo,cy+dy,cz+dz]} to={[cx-xi-1,cy+dy,cz+dz]}/>);
        parts.push(<Fill key={key(tag)} block={block}
          from={[cx+xi+1,cy+dy,cz+dz]} to={[cx+xo,cy+dy,cz+dz]}/>);
      }
    }
  }
}

// A continuous, swept orbital arc. Points are sampled along a 3D parametric curve.
function sweptCurve(pointFn,steps,width,block,tag){
  let last="";
  for(let i=0;i<=steps;i++){
    const p=pointFn(i/steps);
    const x=Math.round(p[0]), y=Math.round(p[1]), z=Math.round(p[2]);
    const id=`${x},${y},${z}`;
    if(id===last) continue;
    last=id;
    putCube(x,y,z,width,block,tag);
  }
}

// Organic capsule modules: elliptical hulls, offset glass belts and luminous crowns.
function capsule(cx,cy,cz,rx,ry,rz,phase,tag){
  ellipsoid(cx,cy,cz,rx,ry,rz,2,B.dark,tag+"-hull");
  // A broad curved observation belt around the middle of the capsule.
  for(let i=0;i<96;i++){
    const a=2*Math.PI*i/96+phase;
    const x=cx+Math.round((rx-1)*Math.cos(a));
    const z=cz+Math.round((rz-1)*Math.sin(a));
    const y=cy+Math.round(2*Math.sin(a*2+phase));
    putCube(x,y,z,1,B.clear,tag+"-window");
  }
  // Raised dorsal ridge, deliberately offset from the geometric centre.
  sweptCurve(t=>{
    const a=-1.05+2.1*t;
    return [cx+(rx+1)*Math.cos(a),cy+ry*0.72+2*Math.sin(a*2+phase),cz+(rz+1)*Math.sin(a)];
  },48,1,B.pearl,tag+"-ridge");
  // Small glowing ventral nodes.
  for(let i=0;i<5;i++){
    const a=phase+i*1.17;
    putCube(cx+Math.round(rx*.55*Math.cos(a)),cy-ry+2,cz+Math.round(rz*.55*Math.sin(a)),0,B.cyan,tag+"-beacon");
  }
}

// Central reactor: an elongated, almost spherical containment organism.
ellipsoid(CX,CY,CZ,25,29,25,3,B.glass,"reactor-membrane");
ellipsoid(CX,CY,CZ,21,25,21,2,B.clear,"inner-membrane");

// Interwoven orbital ribbons: different inclinations and eccentricities create
// a sculptural silhouette rather than stacked horizontal rings.
sweptCurve(t=>{
  const a=2*Math.PI*t;
  return [CX+77*Math.cos(a),CY+17*Math.sin(a+0.35),CZ+49*Math.sin(a)];
},420,2,B.titanium,"great-orbit-a");
sweptCurve(t=>{
  const a=2*Math.PI*t+0.8;
  return [CX+55*Math.cos(a),CY+25*Math.sin(a),CZ+76*Math.sin(a)*0.82];
},420,1,B.pearl,"great-orbit-b");
sweptCurve(t=>{
  const a=2*Math.PI*t+2.1;
  return [CX+68*Math.cos(a)*0.82,CY-19*Math.sin(a+0.4),CZ+61*Math.sin(a)];
},420,1,B.blue,"great-orbit-c");

// A broken outer halo, deliberately incomplete and asymmetrical.
for(const [start,end,rx,rz,yShift] of [[-2.7,0.65,87,72,-12],[0.95,3.8,84,78,13]]){
  sweptCurve(t=>{
    const a=start+(end-start)*t;
    return [CX+rx*Math.cos(a),CY+yShift+7*Math.sin(a*1.7),CZ+rz*Math.sin(a)];
  },180,2,B.dark,"broken-halo");
}

// A three-lobed, twisted crown wraps the reactor like an engineered magnetic field.
for(let i=0;i<3;i++){
  const phase=i*2*Math.PI/3;
  sweptCurve(t=>{
    const a=2*Math.PI*t;
    const r=31+9*Math.cos(3*a+phase);
    return [CX+r*Math.cos(a),CY+22*Math.sin(2*a+phase),CZ+r*Math.sin(a)];
  },360,2,B.pearl,"singularity-crown");
  sweptCurve(t=>{
    const a=2*Math.PI*t;
    const r=34+8*Math.cos(3*a+phase);
    return [CX+r*Math.cos(a),CY+22*Math.sin(2*a+phase)+2,CZ+r*Math.sin(a)];
  },360,0,B.cyan,"crown-energy");
}

// Six pressure capsules of unequal scale and altitude; no repeated box modules.
const modules=[
  {a:-1.45,r:54,y:26,rx:17,ry:10,rz:13,p:.2},
  {a:-.42,r:61,y:48,rx:14,ry:12,rz:18,p:1.1},
  {a:.63,r:52,y:31,rx:19,ry:9,rz:12,p:2.4},
  {a:1.72,r:64,y:54,rx:13,ry:11,rz:16,p:.8},
  {a:2.65,r:56,y:23,rx:16,ry:9,rz:14,p:1.9},
  {a:3.55,r:67,y:43,rx:15,ry:13,rz:12,p:2.9}
];
for(let i=0;i<modules.length;i++){
  const m=modules[i];
  const x=CX+Math.round(m.r*Math.cos(m.a));
  const z=CZ+Math.round(m.r*Math.sin(m.a));
  capsule(x,m.y,z,m.rx,m.ry,m.rz,m.p,"habitat-"+i);
}

// Curved branching tendrils connect capsules to the reactor and weave past one another.
for(let i=0;i<modules.length;i++){
  const m=modules[i], x=CX+Math.round(m.r*Math.cos(m.a)), z=CZ+Math.round(m.r*Math.sin(m.a));
  const start=[CX+Math.round(23*Math.cos(m.a)),CY+Math.round(13*Math.sin(m.a*1.4)),CZ+Math.round(23*Math.sin(m.a))];
  const end=[x-Math.round(m.rx*.7*Math.cos(m.a)),m.y,z-Math.round(m.rz*.7*Math.sin(m.a))];
  sweptCurve(t=>{
    const u=1-t;
    return [
      u*u*start[0]+2*u*t*(CX+Math.sin(m.a*2+i)*13)+t*t*end[0],
      u*u*start[1]+2*u*t*(CY+(i%2===0?18:-17))+t*t*end[1],
      u*u*start[2]+2*u*t*(CZ+Math.cos(m.a*2-i)*13)+t*t*end[2]
    ];
  },110,2,B.titanium,"curved-umbilical");
  // Fine illuminated filament runs alongside each structural branch.
  sweptCurve(t=>{
    const u=1-t;
    return [
      u*u*start[0]+2*u*t*(CX+Math.sin(m.a*2+i)*13+2)+t*t*end[0],
      u*u*start[1]+2*u*t*(CY+(i%2===0?18:-17)+2)+t*t*end[1],
      u*u*start[2]+2*u*t*(CZ+Math.cos(m.a*2-i)*13)+t*t*end[2]
    ];
  },110,0,B.cyan,"energy-filament");
}

// Curved docking petals: open crescent arms, not square clamps.
for(let i=0;i<3;i++){
  const a=i*2*Math.PI/3+0.25;
  sweptCurve(t=>{
    const r=62+24*t;
    const bend=0.16*Math.sin(Math.PI*t);
    const q=a+bend;
    return [CX+r*Math.cos(q),18+12*Math.sin(Math.PI*t)+i*5,CZ+r*Math.sin(q)];
  },130,2,B.pearl,"dock-petal");
  sweptCurve(t=>{
    const r=72+15*t;
    const q=a+0.16*Math.sin(Math.PI*t);
    return [CX+r*Math.cos(q),17+12*Math.sin(Math.PI*t)+i*5,CZ+r*Math.sin(q)];
  },130,1,B.blue,"dock-light");
  const ex=CX+Math.round(87*Math.cos(a+0.16)), ez=CZ+Math.round(87*Math.sin(a+0.16));
  putCube(ex,30+i*5,ez,2,B.cyan,"dock-beacon");
}

// A swept, split engine plume at the aft quarter of the structure.
for(const side of [-1,1]){
  sweptCurve(t=>{
    const q=t*Math.PI;
    return [CX+side*(13+10*Math.sin(q)),12-5*Math.sin(q),CZ+61+25*t];
  },120,2,B.titanium,"engine-arc");
  sweptCurve(t=>{
    const q=t*Math.PI;
    return [CX+side*(13+10*Math.sin(q)),10-5*Math.sin(q),CZ+61+25*t];
  },120,1,B.cyan,"engine-glow");
}

// Three sweeping outer blades break the silhouette and make the station feel grown,
// not assembled from a conventional stack of rings.
for(let i=0;i<3;i++){
  const phase=i*2*Math.PI/3+0.4;
  sweptCurve(t=>{
    const a=-1.15+2.3*t;
    const r=47+39*Math.sin(Math.PI*t);
    return [CX+r*Math.cos(a+phase),CY+25*Math.sin(Math.PI*t)+9*Math.sin(a*2+phase),CZ+r*Math.sin(a+phase)];
  },190,2,B.pearl,"outer-blade");
  sweptCurve(t=>{
    const a=-1.15+2.3*t;
    const r=50+39*Math.sin(Math.PI*t);
    return [CX+r*Math.cos(a+phase),CY+25*Math.sin(Math.PI*t)+9*Math.sin(a*2+phase)+2,CZ+r*Math.sin(a+phase)];
  },190,0,B.cyan,"blade-edge");
}

// Sparse luminous markers punctuate the silhouette.
for(let i=0;i<18;i++){
  const a=2*Math.PI*i/18+0.17*Math.sin(i*2.1);
  const r=87+3*Math.sin(i*1.7);
  putCube(CX+Math.round(r*Math.cos(a)),CY+Math.round(20*Math.sin(a*1.8)),CZ+Math.round(r*.86*Math.sin(a)),0,B.cyan,"signal");
}

export default function Design(){
  return (
    <div style={{display:"grid",gap:16,padding:16}}>
      <Structure name="NEXUS — AZURE SINGULARITY / 192x80x192"
        size={[W,H,L]} viewHeight={720}>
        {parts}
      </Structure>
    </div>
  );
}
