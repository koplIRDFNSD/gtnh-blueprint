// NEXUS — ORBITAL CITADEL / independent architectural concept
// A purpose-built deep-space station: reactor spindle, orbital truss rings,
// six sealed industrial habitats, docking spars and engine galleries.
// Declarative placement only; preview and schematic exporter share this file.

const { Structure, Fill, Block, Hollow, Air } = window.GtnhBlueprint;

const W = 192, H = 80, L = 192;
const CX = 95, CZ = 95;
const parts = [];
let n = 0;
const k = (s) => `${s}-${n++}`;

const M = {
  frame: "minecraft:iron_block@0",
  dark: "minecraft:stonebrick@0",
  hull: "chisel:factoryblock@0",
  white: "minecraft:quartz_block@0",
  glass: "minecraft:stained_glass@3",
  window: "minecraft:glass@0",
  light: "minecraft:glowstone@0",
  deck: "minecraft:stone_slab@5",
  accent: "chisel:laboratoryblock@0",
};

function annulus(radius, thickness, y, block, tag) {
  const inner = radius - thickness;
  for (let dz = -radius; dz <= radius; dz++) {
    const xo = Math.floor(Math.sqrt(radius * radius - dz * dz));
    const xi = Math.abs(dz) <= inner ? Math.floor(Math.sqrt(inner * inner - dz * dz)) : -1;
    if (xi < 0) {
      parts.push(<Fill key={k(tag)} block={block} from={[CX-xo,y,CZ+dz]} to={[CX+xo,y,CZ+dz]} />);
    } else {
      if (xo > xi) {
        parts.push(<Fill key={k(tag)} block={block} from={[CX-xo,y,CZ+dz]} to={[CX-xi-1,y,CZ+dz]} />);
        parts.push(<Fill key={k(tag)} block={block} from={[CX+xi+1,y,CZ+dz]} to={[CX+xo,y,CZ+dz]} />);
      }
    }
  }
}

function cylinderShell(radius, thickness, y0, y1, block, tag) {
  for (let y = y0; y <= y1; y++) {
    const inner = radius - thickness;
    for (let dz = -radius; dz <= radius; dz++) {
      const xo = Math.floor(Math.sqrt(radius*radius-dz*dz));
      const xi = Math.abs(dz) <= inner ? Math.floor(Math.sqrt(inner*inner-dz*dz)) : -1;
      if (xi < 0) {
        parts.push(<Fill key={k(tag)} block={block} from={[CX-xo,y,CZ+dz]} to={[CX+xo,y,CZ+dz]} />);
      } else if (xo > xi) {
        parts.push(<Fill key={k(tag)} block={block} from={[CX-xo,y,CZ+dz]} to={[CX-xi-1,y,CZ+dz]} />);
        parts.push(<Fill key={k(tag)} block={block} from={[CX+xi+1,y,CZ+dz]} to={[CX+xo,y,CZ+dz]} />);
      }
    }
  }
}

function beam(x1,z1,x2,z2,y,width,block,tag) {
  const dx=x2-x1, dz=z2-z1;
  const steps=Math.max(Math.abs(dx),Math.abs(dz));
  for(let i=0;i<=steps;i++){
    const x=Math.round(x1+dx*i/steps), z=Math.round(z1+dz*i/steps);
    parts.push(<Fill key={k(tag)} block={block}
      from={[x-Math.floor(width/2),y-1,z-Math.floor(width/2)]}
      to={[x+Math.floor(width/2),y+1,z+Math.floor(width/2)]} />);
  }
}

function habitat(cx,cz,index) {
  const x0=cx-9, x1=cx+9, z0=cz-9, z1=cz+9;
  const y0=27, y1=43;
  parts.push(<Hollow key={k("habitat-shell")} block={M.hull}
    from={[x0,y0,z0]} to={[x1,y1,z1]} />);
  // Continuous observation windows on all four faces.
  parts.push(
    <Fill key={k("habitat-window")} block={M.window} from={[x0+3,32,z0]} to={[x1-3,38,z0]} />,
    <Fill key={k("habitat-window")} block={M.window} from={[x0+3,32,z1]} to={[x1-3,38,z1]} />,
    <Fill key={k("habitat-window")} block={M.window} from={[x0,32,z0+3]} to={[x0,38,z1-3]} />,
    <Fill key={k("habitat-window")} block={M.window} from={[x1,32,z0+3]} to={[x1,38,z1-3]} />
  );
  // Raised roof crown, perimeter lighting and a compact service cap.
  parts.push(
    <Fill key={k("habitat-crown")} block={M.white} from={[x0+2,44,z0+2]} to={[x1-2,44,z1-2]} />,
    <Fill key={k("habitat-light")} block={M.light} from={[cx-1,45,cz-1]} to={[cx+1,45,cz+1]} />
  );
  // Small lower landing collar.
  annulus(0,0,0,M.frame,"unused");
}

// Main reactor spindle: hollow, glazed cylinder with three heavy containment rings.
cylinderShell(21,2,13,69,M.glass,"reactor-glass");
for (const y of [15,16,29,30,51,52,66,67]) annulus(24,3,y,M.frame,"reactor-collar");
for (const y of [22,43,59]) annulus(22,1,y,M.white,"reactor-trim");

// Vertical armour ribs around the reactor, deliberately sparse.
for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12;
  const x=Math.round(CX+20*Math.cos(a)), z=Math.round(CZ+20*Math.sin(a));
  parts.push(<Fill key={k("reactor-rib")} block={M.frame}
    from={[x-1,17,z-1]} to={[x+1,65,z+1]} />);
}
// Reactor crown and lower magnetic containment halo.
annulus(27,4,70,M.white,"reactor-crown");
annulus(34,2,12,M.frame,"reactor-base-halo");
annulus(31,1,11,M.light,"reactor-underlight");

// Three orbital truss rings at different elevations, with segmented braces.
annulus(83,2,17,M.frame,"outer-truss-lower");
annulus(83,1,19,M.white,"outer-truss-highlight");
annulus(69,2,33,M.frame,"mid-truss");
annulus(52,2,48,M.frame,"inner-truss");
annulus(83,1,24,M.accent,"outer-truss-upper");
for(let i=0;i<24;i++){
  const a=2*Math.PI*i/24;
  const x=Math.round(CX+82*Math.cos(a)), z=Math.round(CZ+82*Math.sin(a));
  parts.push(<Fill key={k("outer-spoke")} block={M.frame}
    from={[x-1,20,z-1]} to={[x+1,32,z+1]} />);
}

// Six habitat modules distributed around the spindle.
const angles=[-90,-30,30,90,150,210];
const pods=[];
for(let i=0;i<angles.length;i++){
  const a=angles[i]*Math.PI/180;
  const px=Math.round(CX+59*Math.cos(a));
  const pz=Math.round(CZ+59*Math.sin(a));
  pods.push([px,pz]);
  beam(CX+Math.round(22*Math.cos(a)),CZ+Math.round(22*Math.sin(a)),
       px-Math.round(13*Math.cos(a)),pz-Math.round(13*Math.sin(a)),
       35,5,M.frame,"radial-spine");
  beam(CX+Math.round(24*Math.cos(a)),CZ+Math.round(24*Math.sin(a)),
       px-Math.round(12*Math.cos(a)),pz-Math.round(12*Math.sin(a)),
       31,2,M.white,"spine-light");
  habitat(px,pz,i);
  // External radiator fins on the rear edge of each habitat.
  const fx=px+Math.round(13*Math.cos(a)), fz=pz+Math.round(13*Math.sin(a));
  beam(px,pz,fx,fz,35,3,M.frame,"radiator-root");
  parts.push(<Fill key={k("radiator-fin")} block={M.accent}
    from={[fx-5,29,fz-5]} to={[fx+5,41,fz+5]} />);
}

// Four prominent docking arms at the cardinal axes, with open clamp frames.
for(const a of [0,90,180,270]){
  const r=a*Math.PI/180, ux=Math.round(Math.cos(r)), uz=Math.round(Math.sin(r));
  const sx=CX+ux*76, sz=CZ+uz*76;
  beam(CX+ux*42,CZ+uz*42,CX+ux*88,CZ+uz*88,22,5,M.frame,"dock-boom");
  parts.push(
    <Hollow key={k("dock-clamp")} block={M.white}
      from={[sx-7,16,sz-7]} to={[sx+7,28,sz+7]} />,
    <Fill key={k("dock-beacon")} block={M.light}
      from={[sx-1,29,sz-1]} to={[sx+1,29,sz+1]} />
  );
}

// Twin engine galleries at the southern end: layered thrust bells and exhaust rails.
for(const side of [-1,1]){
  const ex=CX+side*22, ez=177;
  parts.push(
    <Hollow key={k("engine-housing")} block={M.hull}
      from={[ex-8,8,ez-8]} to={[ex+8,25,ez+8]} />,
    <Fill key={k("engine-core")} block={M.light}
      from={[ex-4,10,ez-4]} to={[ex+4,12,ez+4]} />,
    <Fill key={k("engine-nozzle")} block={M.frame}
      from={[ex-6,7,ez-6]} to={[ex+6,7,ez+6]} />
  );
  beam(ex,ez-12,ex,ez+7,16,3,M.white,"engine-rail");
}

// Small navigation beacons around the perimeter.
for(let i=0;i<12;i++){
  const a=2*Math.PI*i/12;
  const x=Math.round(CX+87*Math.cos(a)), z=Math.round(CZ+87*Math.sin(a));
  parts.push(<Block key={k("nav-beacon")} block={M.light} at={[x,26,z]} />);
}

export default function Design() {
  return (
    <div style={{ display: "grid", gap: 16, padding: 16 }}>
      <Structure name="NEXUS — ORBITAL CITADEL / 192x80x192"
        size={[W,H,L]} viewHeight={700}>
        {parts}
      </Structure>
    </div>
  );
}
