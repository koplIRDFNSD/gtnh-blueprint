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
  pearl:"chisel:marble@0",
  dark:"minecraft:obsidian@0",
  glass:"minecraft:stained_glass@3",
  clear:"minecraft:glass@0",
  cyan:"minecraft:diamond_block@0",
  blue:"minecraft:lapis_block@0",
  deck:"minecraft:stonebrick@0",
  gtMvCasing:"gregtech:gt.blockcasings@2",
  gtAssemblerCasing:"gregtech:gt.blockcasings2@9",
  gtProcessorCasing:"gregtech:gt.blockcasings2@6",
  gtChemicalCasing:"gregtech:gt.blockcasings8@0",
  gtDataCasing:"gregtech:gt.blockcasings2@7",
  gtPumpCasing:"gregtech:gt.blockcasings2@10",
  aeFluix:"appliedenergistics2:tile.BlockFluix@0",
  aeQuartzGlass:"appliedenergistics2:tile.BlockQuartzGlass@0"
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

// A flat three-block-wide interior walkway; unlike sweptCurve it has no solid roof.
function sweptDeck(pointFn,steps,block,tag){
  let last="";
  for(let i=0;i<=steps;i++){
    const p=pointFn(i/steps);
    const x=Math.round(p[0]), y=Math.round(p[1]), z=Math.round(p[2]);
    const id=`${x},${y},${z}`;
    if(id===last) continue;
    last=id;
    parts.push(<Fill key={key(tag)} block={block}
      from={[x-1,y,z-1]} to={[x+1,y,z+1]}/>);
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
  },36,0,B.pearl,tag+"-ridge");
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
},300,0,B.pearl,"great-orbit-b");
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
  },240,1,B.pearl,"singularity-crown");
  sweptCurve(t=>{
    const a=2*Math.PI*t;
    const r=34+8*Math.cos(3*a+phase);
    return [CX+r*Math.cos(a),CY+22*Math.sin(2*a+phase)+2,CZ+r*Math.sin(a)];
  },360,0,B.cyan,"crown-energy");
}

// Six pressure capsules of unequal scale and altitude; no repeated box modules.
const modules=[
  {a:-1.45,r:54,y:26,rx:17,ry:10,rz:13,p:.2,role:"MV utilities"},
  {a:-.42,r:61,y:48,rx:14,ry:12,rz:18,p:1.1,role:"assembly"},
  {a:.63,r:52,y:31,rx:19,ry:9,rz:12,p:2.4,role:"ore processing"},
  {a:1.72,r:64,y:54,rx:13,ry:11,rz:16,p:.8,role:"chemical processing"},
  {a:2.65,r:56,y:23,rx:16,ry:9,rz:14,p:1.9,role:"data and storage"},
  {a:3.55,r:67,y:43,rx:15,ry:13,rz:12,p:2.9,role:"fluid logistics"}
];
const moduleCasings=[
  B.gtMvCasing,
  B.gtAssemblerCasing,
  B.gtProcessorCasing,
  B.gtChemicalCasing,
  B.gtDataCasing,
  B.gtPumpCasing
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
  },95,1,B.pearl,"dock-petal");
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
  },140,1,B.pearl,"outer-blade");
  sweptCurve(t=>{
    const a=-1.15+2.3*t;
    const r=50+39*Math.sin(Math.PI*t);
    return [CX+r*Math.cos(a+phase),CY+25*Math.sin(Math.PI*t)+9*Math.sin(a*2+phase)+2,CZ+r*Math.sin(a+phase)];
  },190,0,B.cyan,"blade-edge");
}

// -----------------------------------------------------------------------------
// INTERIOR ARCHITECTURE: compact decks, open atrium and capsule fit-outs.
// Floors are deliberately thin and economical; the central shaft stays open.
// -----------------------------------------------------------------------------

function ellipseDeck(cx,y,cz,rx,rz,block,tag){
  for(let dz=-rz;dz<=rz;dz++){
    const q=1-(dz*dz)/(rz*rz);
    if(q<=0) continue;
    const half=Math.floor(rx*Math.sqrt(q));
    if(half>0){
      parts.push(<Fill key={key(tag)} block={block}
        from={[cx-half,y,cz+dz]} to={[cx+half,y,cz+dz]}/>);
    }
  }
}

function ellipseRingDeck(cx,y,cz,outer,inner,block,tag){
  for(let dz=-outer;dz<=outer;dz++){
    const q=1-(dz*dz)/(outer*outer);
    if(q<=0) continue;
    const xo=Math.floor(outer*Math.sqrt(q));
    const qi=1-(dz*dz)/(inner*inner);
    const xi=qi>0?Math.floor(inner*Math.sqrt(qi)):-1;
    if(xi<0){
      parts.push(<Fill key={key(tag)} block={block}
        from={[cx-xo,y,cz+dz]} to={[cx+xo,y,cz+dz]}/>);
    }else{
      if(xo>xi){
        parts.push(<Fill key={key(tag)} block={block}
          from={[cx-xo,y,cz+dz]} to={[cx-xi-1,y,cz+dz]}/>);
        parts.push(<Fill key={key(tag)} block={block}
          from={[cx+xi+1,y,cz+dz]} to={[cx+xo,y,cz+dz]}/>);
      }
    }
  }
}

// Three compact annular balconies around a deliberately open reactor atrium.
ellipseRingDeck(CX,29,CZ,16,11,B.deck,"atrium-lower-balcony");
ellipseRingDeck(CX,40,CZ,17,12,B.pearl,"atrium-mid-balcony");
ellipseRingDeck(CX,51,CZ,14,10,B.deck,"atrium-upper-balcony");

// Four short radial bridges make the balconies navigable without closing the shaft.
for(const y of [29,40,51]){
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const len=y===40?12:10;
    const x1=CX+dx*10, z1=CZ+dz*10;
    const x2=CX+dx*len, z2=CZ+dz*len;
    parts.push(<Fill key={key("atrium-bridge")} block={B.dark}
      from={[Math.min(x1,x2)- (dx===0?1:0),y,Math.min(z1,z2)-(dz===0?1:0)]}
      to={[Math.max(x1,x2)+ (dx===0?1:0),y,Math.max(z1,z2)+(dz===0?1:0)]}/>);
  }
}

// Each habitat capsule receives a thin internal deck and a small service fit-out.
// The decks stay inside the pressure hull and avoid filling the entire capsule.
for(let i=0;i<modules.length;i++){
  const m=modules[i];
  const x=CX+Math.round(m.r*Math.cos(m.a));
  const z=CZ+Math.round(m.r*Math.sin(m.a));
  const fy=m.y-3;

  // Walkable umbilical passage from the reactor gallery to each habitat.
  const a=m.a;
  const sx=CX+Math.round(22*Math.cos(a));
  const sz=CZ+Math.round(22*Math.sin(a));
  const ex=x-Math.round((m.rx-3)*Math.cos(a));
  const ez=z-Math.round((m.rz-3)*Math.sin(a));
  sweptDeck(t=>{
    const u=1-t;
    return [
      u*u*sx+2*u*t*(CX+Math.sin(a*2+i)*10)+t*t*ex,
      u*u*(CY-4)+2*u*t*(CY+(m.y-CY)*0.45+5*Math.sin(i*1.7))+t*t*fy,
      u*u*sz+2*u*t*(CZ+Math.cos(a*2-i)*10)+t*t*ez
    ];
  },72,B.deck,"interior-corridor-"+i);

  ellipseDeck(x,fy,z,Math.max(4,m.rx-4),Math.max(4,m.rz-4),B.deck,"habitat-floor-"+i);

  // Compact equipment plinths around the room perimeter, leaving a clear aisle.
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
    const px=x+sx*Math.max(3,Math.floor((m.rx-5)*0.55));
    const pz=z+sz*Math.max(3,Math.floor((m.rz-5)*0.55));
    parts.push(<Fill key={key("service-plinth")} block={moduleCasings[i]}
      from={[px-1,fy+1,pz-1]} to={[px+1,fy+2,pz+1]}/>);
    putCube(px,fy+3,pz,0,B.cyan,"service-indicator");
  }

  // A narrow raised observation dais in the larger capsules.
  if(m.rx>=16){
    parts.push(<Fill key={key("observation-dais")} block={B.pearl}
      from={[x-3,fy+1,z-2]} to={[x+3,fy+1,z+2]}/>);
    // GTNH assembly-casing plinths mark a future machine installation bay.
    parts.push(<Fill key={key("role-bay-plinth")} block={moduleCasings[i]}
      from={[x-2,fy+2,z-1]} to={[x+2,fy+2,z+1]}/>);
  }
}

// A restrained command gallery on the atrium's upper level.
parts.push(<Fill key={key("command-gallery")} block={B.aeFluix}
  from={[CX-5,52,CZ-1]} to={[CX+5,52,CZ+1]}/>);
for(let i=-4;i<=4;i+=2){
  putCube(CX+i,53,CZ-2,0,B.cyan,"command-console");
}
// AE2 quartz-glass screen accents; these are real AE2 decorative blocks,
// not a simulated ME cable network.
for(let i=-3;i<=3;i+=2){
  putCube(CX+i,54,CZ+1,0,B.aeQuartzGlass,"ae2-display-screen");
}

// -----------------------------------------------------------------------------
// End interior architecture.
// -----------------------------------------------------------------------------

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
