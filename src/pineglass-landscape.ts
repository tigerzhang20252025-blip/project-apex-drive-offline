import * as T from 'three';
import { asset, loadMap, rng, signTexture } from './environment.ts';
import { plantForest } from './forest.ts';
import type { GroundPart } from './pineglass-ground.ts';
import { mountainAlignment as route, mountainGorge, mountainQuarry, mountainShoulderWidth, mountainUndulation } from './pineglass-v2.ts';
import { gorgeRiverPoint, viaductPoint } from './pineglass-gorge.ts';
import { StartSignal } from './start-gantry.ts';

const { lerp, smoothstep } = T.MathUtils;
const bounds = new T.Box3().setFromPoints(route.meshStations.map(s => s.p));
type Height = (x: number, z: number) => number;

export function dressMountainSurface(root: T.Object3D, parts: readonly GroundPart[], groundY: Height, renderer: T.WebGLRenderer, textures: Set<T.Texture>) {
  const loader = new T.TextureLoader();
  const load = (name: string, srgb = true) => {
    const map = loadMap(loader,name,srgb,Math.min(8,renderer.capabilities.getMaxAnisotropy()));
    textures.add(map);
    return map;
  };
  const road = new T.MeshStandardMaterial({
    color:0xcbbb9e, map:load('gravel-color.jpg'), normalMap:load('gravel-normal.jpg',false),
    normalScale:new T.Vector2(.67,.67), roughness:.96, vertexColors:true, envMapIntensity:.27,
  });
  const shoulder = road.clone();
  shoulder.color.setHex(0xb9ad94);
  shoulder.normalScale.setScalar(.9);
  const grass = load('leafy_grass-diffuse.jpg'), rock = load('lichen_rock-diffuse.jpg'), soil = load('brown-mud.jpg');
  shoulder.onBeforeCompile = shader => {
    shader.uniforms.vergeGrass = {value:grass};
    shader.vertexShader = 'attribute float vergeBlend; varying float verge; varying vec2 vergePoint;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n verge=vergeBlend; vergePoint=position.xz;');
    shader.fragmentShader = 'uniform sampler2D vergeGrass; varying float verge; varying vec2 vergePoint;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        vec2 p=vergePoint;
        float scatter=.19*sin(p.x*7.1+p.y*2.3)*sin(p.y*5.9-p.x*2.1)+.13*sin(p.y*2.7+p.x*3.3);
        float coverage=smoothstep(.36,.99,verge+scatter);
        vec3 gravel=texture2D(map,vMapUv).rgb;
        vec3 grass=texture2D(vergeGrass,p/4.7).rgb*vec3(.78,.92,.73);
        diffuseColor.rgb*=mix(gravel,grass,coverage*.85);
      `);
  };
  const ground = new T.MeshStandardMaterial({map:grass,color:0xd2ccae,roughness:1,envMapIntensity:.28,emissive:0x273437,emissiveIntensity:.28});
  ground.onBeforeCompile = shader => {
    shader.uniforms.mountainRock = {value:rock};
    shader.uniforms.mountainSoil = {value:soil};
    shader.vertexShader = 'varying vec3 mountainPosition; varying vec3 mountainNormal;\n' + shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n mountainPosition=position; mountainNormal=normal;');
    shader.fragmentShader = `
      uniform sampler2D mountainRock;
      uniform sampler2D mountainSoil;
      varying vec3 mountainPosition;
      varying vec3 mountainNormal;
    ` + shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 p=mountainPosition;
      vec3 n=normalize(mountainNormal);
      float folds=sin(p.x*.028+p.z*.018)+.62*sin(p.z*.083-p.x*.037)+.24*sin(p.x*.39+p.z*.24);
      float slope=1.-abs(n.y);
      float exposed=smoothstep(.10,.40,slope+.035*folds)+.14*smoothstep(425.,545.,p.y);
      float wallBlend=smoothstep(.10,.90,abs(n.z)/max(.001,abs(n.x)+abs(n.z)));
      vec3 eastRock=texture2D(mountainRock,vec2(p.z,p.y)*.103).rgb;
      vec3 northRock=texture2D(mountainRock,vec2(p.x,p.y)*.103).rgb;
      vec3 strata=mix(eastRock,northRock,wallBlend);
      strata*= .94+.086*sin(p.y*.31+p.z*.039-p.x*.027+.43*folds);
      vec3 vegetation=texture2D(map,vMapUv).rgb;
      vec3 loam=texture2D(mountainSoil,vMapUv*.73).rgb;
      float scrub=smoothstep(-.45,1.18,folds+.55*smoothstep(365.,490.,p.y));
      vec3 field=mix(vegetation*vec3(.73,.90,.70),loam*vec3(1.10,1.03,.79),scrub*.55);
      diffuseColor.rgb *= mix(field,strata*vec3(.85,.91,1.02),clamp(exposed,0.,1.));
    `);
  };
  const materials = {road,shoulder,ground};
  for (const part of parts) {
    if (!part.indices.length) continue;
    const geometry = new T.BufferGeometry();
    const uv = new Float32Array(part.vertices.length/3*2);
    const size = part.kind === 'ground' ? 4.7 : 2.65;
    for (let i=0; i<uv.length/2; i++) {
      uv[i*2] = part.vertices[i*3]/size;
      uv[i*2+1] = part.vertices[i*3+2]/size;
    }
    geometry.setAttribute('position',new T.BufferAttribute(part.vertices,3));
    geometry.setAttribute('color',new T.BufferAttribute(part.colors,3));
    geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
    if (part.vergeBlend) geometry.setAttribute('vergeBlend',new T.BufferAttribute(part.vergeBlend,1));
    geometry.setIndex(new T.BufferAttribute(part.indices,1));
    if (part.terrainTile) {
      const normals = new Float32Array(part.vertices.length);
      const normal = new T.Vector3();
      for (let i=0; i<normals.length; i+=3) {
        const x=part.vertices[i], z=part.vertices[i+2];
        normal.set(groundY(x-8,z)-groundY(x+8,z),16,groundY(x,z-8)-groundY(x,z+8)).normalize();
        normal.toArray(normals,i);
      }
      geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
    } else geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry,materials[part.kind]);
    mesh.receiveShadow = true;
    root.add(mesh);
  }
  return rock;
}

function skyline(root: T.Object3D, height: Height) {
  // Distant terrain continues under the local tiles. Its coarse mesh is visual only.
  const extent = bounds.clone().expandByScalar(2400);
  const horizon = new T.PlaneGeometry(extent.max.x-extent.min.x,extent.max.z-extent.min.z,107,78).rotateX(-Math.PI/2);
  const midpoint = extent.getCenter(new T.Vector3());
  horizon.translate(midpoint.x,0,midpoint.z);
  const close = bounds.clone().expandByScalar(638);
  const position = horizon.getAttribute('position');
  const colors: number[] = [];
  const held = new Set<number>();
  const moss = new T.Color(0x5d7166), slate = new T.Color(0x899397), tint = new T.Color();
  for (let i=0; i<position.count; i++) {
    const x=position.getX(i), z=position.getZ(i);
    const local = x>close.min.x && x<close.max.x && z>close.min.z && z<close.max.z;
    const y = height(x,z);
    if (local) held.add(i);
    position.setY(i,y-(local ? 15 : 2));
    tint.copy(moss).lerp(slate,smoothstep(y,340,800)).multiplyScalar(.83+.16*Math.sin(x*.019+z*.027)**2);
    colors.push(tint.r,tint.g,tint.b);
  }
  const original = horizon.index!.array;
  const index: number[] = [];
  for (let i=0; i<original.length; i+=3) {
    const a=original[i],b=original[i+1],c=original[i+2];
    if (!(held.has(a)&&held.has(b)&&held.has(c))) index.push(a,b,c);
  }
  horizon.setIndex(index);
  horizon.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  horizon.computeVertexNormals();
  const mountains = new T.Mesh(horizon,new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.15}));
  mountains.name='Outlying mountain ridges';
  root.add(mountains);

  const sky = new T.Mesh(new T.SphereGeometry(1390,36,20),new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, toneMapped:false,
    uniforms:{
      zenith:{value:new T.Color(0x5c84a5)}, horizonColor:{value:new T.Color(0xc2d1d3)},
      cloudColor:{value:new T.Color(0xe2e5dc)},
    },
    vertexShader:`
      varying vec3 ray;
      void main() { ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 zenith,horizonColor,cloudColor;
      float hash(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(ray);
        vec3 c=mix(horizonColor,zenith,smoothstep(.145,.73,d.y));
        vec2 uv=d.xz/(.22+max(.0,d.y))*1.65;
        float vapor=.57*noise(uv)+.28*noise(uv*2.37)+.15*noise(uv*5.41);
        float cloud=smoothstep(.56,.78,vapor)*smoothstep(.15,.36,d.y)*(1.-smoothstep(.72,.98,d.y));
        gl_FragColor=vec4(mix(c,cloudColor,cloud*.77),1.);
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.name='Pineglass mountain sky';
  sky.renderOrder=-10;
  sky.frustumCulled=false;
  root.add(sky);
  return (eye: T.Vector3) => sky.position.copy(eye);
}

function creek(root: T.Object3D, groundY: Height) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const teal = new T.Color(0x406768), foam = new T.Color(0x90a5a1), tint = new T.Color();
  const rows=300;
  for (let row=0; row<=rows; row++) {
    const transverse=-375+row*2.5;
    const width=(8+1.6*Math.sin(row*.13)+.83*Math.sin(row*.24))*smoothstep(Math.min(row,rows-row),0,17);
    const middle=gorgeRiverPoint(transverse);
    const waterLevel=groundY(middle.x,middle.z)+1.25;
    for (let col=0; col<5; col++) {
      const p = gorgeRiverPoint(transverse,(col-2)/2*width);
      positions.push(p.x,waterLevel,p.z);
      const shore=Math.abs(col-2)/2;
      tint.copy(teal).lerp(foam,.045+.19*shore**3+.14*Math.sin(row*.16+col*.60)**2);
      colors.push(tint.r,tint.g,tint.b);
    }
    if (!row) continue;
    for (let col=0; col<4; col++) {
      const a=(row-1)*5+col;
      indices.push(a,a+1,a+5,a+1,a+6,a+5);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.46,metalness:.12}));
  mesh.name='Glass Creek';
  root.add(mesh);
}

const densityBands = [
  [0,.94],[890,.81],[1310,.43],[1600,.15],[2050,.53],[2450,.71],
  [2720,.21],[3300,.14],[3710,.04],[4050,.04],[4210,.47],[4580,.20],[4910,.12],
  [5110,.31],[5480,.47],[5840,.63],[6290,.94],[6700,.84],
] as const;

function densityAt(d: number) {
  const i = densityBands.findIndex(([station]) => station>d);
  if (i<=0) return d<=0 ? densityBands[0][1] : densityBands.at(-1)![1];
  const [start,a]=densityBands[i-1], [end,b]=densityBands[i];
  return lerp(a,b,smoothstep(d,start,end));
}

function placePineglassTrees(root: T.Object3D, height: Height) {
  const plantations: Array<readonly [number,number]> = [];
  const random = rng(83124);
  for (let d=18; d<route.finish+145; d+=14) {
    for (const side of [-1,1]) for (let i=0; i<12; i++) {
      const station = route.sampleAt(d+(random()-.5)*15);
      const across = side*(13+210*(random()**1.90));
      const p = station.p.clone().addScaledVector(station.right,across);
      const woods = .67+.24*Math.sin(p.x*.024+p.z*.012)+.14*Math.cos(p.z*.038-p.x*.011);
      if (random()>densityAt(d)*woods || route.project(p.x,p.z).distance<12) continue;
      const y = height(p.x,p.z);
      const grade = Math.hypot(height(p.x+4,p.z)-height(p.x-4,p.z),height(p.x,p.z+4)-height(p.x,p.z-4))/8;
      if (grade>.73 || y<station.p.y-27 && Math.abs(d-mountainGorge.station)<230) continue;
      plantations.push([p.x,p.z]);
    }
  }
  return plantForest(root,rng(4226),asset,height,{
    bounds,candidates:0,setback:12,plantations,distance:(x,z)=>route.project(x,z).distance,cuts:[31,66,141,675],
  });
}

function vergeDetails(root: T.Object3D, height: Height, rockMap: T.Texture) {
  const random = rng(99720);
  const dummy = new T.Object3D();
  const boulder = new T.IcosahedronGeometry(1,1);
  const coordinates = boulder.getAttribute('position');
  for (let i=0; i<coordinates.count; i++) {
    const x=coordinates.getX(i), y=coordinates.getY(i), z=coordinates.getZ(i);
    const shape = .88+.14*Math.sin(4*x+5*z)*Math.cos(5*y-2*z)+.07*Math.cos(8*y+2*x);
    coordinates.setXYZ(i,x*shape,y*shape,z*shape);
  }
  boulder.computeVertexNormals();
  const stone = new T.MeshStandardMaterial({color:0x988e7d,map:rockMap,flatShading:true,roughness:.97});
  const bladePoints: number[] = [];
  for (let i=0; i<8; i++) {
    const x=(random()-.5)*.42,z=(random()-.5)*.37, y=.15+random()*.26;
    const a=i*2.399, dx=Math.cos(a)*.016,dz=Math.sin(a)*.016;
    bladePoints.push(x-dx,0,z-dz,x+dx,0,z+dz,x+4.1*dz,y,z-4.1*dx);
  }
  const grass = new T.BufferGeometry();
  grass.setAttribute('position',new T.Float32BufferAttribute(bladePoints,3));
  grass.computeVertexNormals();
  const shoots = new T.MeshStandardMaterial({color:0x939554,side:T.DoubleSide,roughness:1});
  const bush = new T.IcosahedronGeometry(1,0);
  const brush = new T.MeshStandardMaterial({color:0x697a42,flatShading:true,roughness:1});
  const cells: Array<{center:T.Vector3; meshes:T.InstancedMesh[]}> = [];
  for (let start=-18; start<route.finish+32; start+=146) {
    const byType = [[],[],[]] as T.Matrix4[][];
    const finishes = [boulder,grass,bush] as const;
    const mats = [stone,shoots,brush] as const;
    for (let i=0; i<170; i++) {
      const d = start+random()*146;
      if (d>=mountainGorge.deckStart-2 && d<=mountainGorge.deckEnd+2) continue;
      const s=route.sampleAt(d);
      const type=i<33 ? 0 : i<143 ? 1 : 2;
      const side=random()<.5 ? -1 : 1;
      const margin=s.halfWidth+mountainShoulderWidth(s.distance);
      const cross=(margin+.12+(type===0?random()*random()*35:type===1?random()*random()*6:2+random()*19))*side;
      const p=s.p.clone().addScaledVector(s.right,cross);
      if (route.project(p.x,p.z).distance<margin+.04) continue;
      const edge = s.p.y+cross*s.right.y+mountainUndulation(s.distance,cross)-.066;
      const y = Math.max(height(p.x,p.z),lerp(edge,height(p.x,p.z)-.07,smoothstep(Math.abs(cross),margin,13.9)));
      const large=type===0 && Math.abs(cross)>18 && random()<.22;
      const scale=type===0 ? (large ? 1.35+random()**1.8*3.6 : .16+random()**1.8*.65) :
        type===1 ? .49+random()*1.14 : .28+random()*.59;
      dummy.position.set(p.x,y+(type===1 ? -.025 : scale*.10),p.z);
      dummy.rotation.set(type===0?random()*.38:0,random()*Math.PI*2,0);
      dummy.scale.set(scale*(1.06+random()*.68),scale*(type===1?1:.73),scale);
      dummy.updateMatrix();
      byType[type].push(dummy.matrix.clone());
    }
    const meshes = byType.flatMap((transforms,type) => {
      if (!transforms.length) return [];
      const mesh = new T.InstancedMesh(finishes[type],mats[type],transforms.length);
      const color = new T.Color();
      transforms.forEach((matrix,index) => {
        mesh.setMatrixAt(index,matrix);
        color.setScalar(.69+random()*.30);
        if (type!==0) color.b *= .80+random()*.20;
        mesh.setColorAt(index,color);
      });
      mesh.computeBoundingSphere();
      mesh.receiveShadow=true;
      root.add(mesh);
      return [mesh];
    });
    cells.push({center:route.sampleAt(start+73).p,meshes});
  }
  return (eye: T.Vector3) => {
    for (const cell of cells) {
      const d=eye.distanceToSquared(cell.center);
      for (const [i,mesh] of cell.meshes.entries()) mesh.visible=d<(i===1?205:465)**2;
    }
  };
}

function trackFixtures(root: T.Object3D, height: Height) {
  const timber = new T.MeshStandardMaterial({color:0x634c38,roughness:.92});
  const gray = new T.MeshStandardMaterial({color:0x777975,metalness:.33,roughness:.78});
  const concrete = new T.MeshStandardMaterial({color:0x89857b,roughness:.93});
  const ochre = new T.MeshStandardMaterial({color:0xb76532,roughness:.81});
  const white = new T.MeshStandardMaterial({color:0xcccbc0,roughness:.92});
  const geo = new T.BoxGeometry(1,1,1);
  const box = (parent:T.Object3D, material:T.Material, w:number,h:number,d:number,x:number,y:number,z:number) => {
    const mesh=new T.Mesh(geo,material);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  };
  const at = (station: number, side = 0, onGround = false, parent = root) => {
    const s = route.sampleAt(station);
    const group = new T.Group();
    group.position.copy(s.p).addScaledVector(s.right,side);
    if (onGround) group.position.y=height(group.position.x,group.position.z);
    group.rotation.y=Math.atan2(-s.forward.x,-s.forward.z);
    parent.add(group);
    return group;
  };
  const board = (group: T.Object3D, title: string, label: string, w: number, h: number, y: number, z=0, dark=true) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),
      new T.MeshStandardMaterial({map:signTexture(title,label,dark),roughness:.87}));
    mesh.position.set(0,y,z);
    group.add(mesh);
  };
  const start = at(0);
  const finish = at(route.finish);
  for (const [group,title,caption] of [[start,'PINEGLASS RUN','CEDAR GATE  /  MOUNTAIN STAGE'],[finish,'FINISH','LOWER VALLEY  /  PINEGLASS RUN']] as const) {
    for (const side of [-1,1]) {
      box(group,timber,.28,5.0,.29,side*6.28,2.4,0);
      box(group,concrete,.46,.78,.51,side*6.28,.22,0);
      box(group,ochre,.30,.36,.31,side*6.28,1.32,0);
    }
    box(group,timber,12.95,.32,.32,0,4.88,0);
    box(group,gray,5.72,1.78,.20,0,4.67,.10);
    board(group,title,caption,5.54,1.66,4.67,.22);
    box(group,white,8.65,.014,.31,0,.024,0);
  }

  const lenses = Array.from({length:5},(_,i) => {
    const material = new T.MeshStandardMaterial({color:0x501b10,emissive:0xff3823,emissiveIntensity:0,roughness:.46});
    box(start,material,.18,.15,.10,(i-2)*.32,3.60,.20);
    return material;
  });
  for (const [station,side,title,caption] of [
    [23,1,'FOREST SPRINT','608 M STRAIGHT'],
    [mountainQuarry.entry-250,-1,'250','QUARRY HOOK'],
    [mountainQuarry.entry-150,-1,'150','HEAVY BRAKING'],
    [mountainQuarry.entry-75,-1,'75','RIGHT HAIRPIN'],
    [mountainQuarry.entry-38,-1,'↱','RIGHT HAIRPIN'],
    [712,1,'QUARRY CUT','LINKED TURNS'],
    [1364,-1,'SKYLINE','BLIND CREST AHEAD'],
    [2003,1,'SPRUCE BOWL','OPENS LEFT  /  CUTBACK BELOW'],
    [2658,1,'CLIFFSIDE','NARROW SHELF  /  EXPOSED EDGE'],
    [mountainGorge.deckStart-22,-1,'GLASS GORGE','VIADUCT'],
    [mountainGorge.deckEnd-65,1,'250','CAIRN HAIRPIN'],
    [mountainGorge.deckEnd+64,1,'120','UPHILL RIGHT HAIRPIN'],
    [5005,1,'WATCHTOWER','DOUBLE LEFT  /  TIGHTENS'],
    [5472,1,'VALLEY DESCENT','STEEP GRADE AHEAD'],
    [5676,-1,'↱','RIGHT HAIRPIN'],
  ] as const) {
    const s = route.sampleAt(station);
    const group = at(station,side*(s.halfWidth+mountainShoulderWidth(station)+.64));
    box(group,gray,.10,2.42,.10,0,.52,0);
    box(group,gray,1.78,.69,.06,0,1.75,.02);
    board(group,title,caption,1.75,.655,1.75,.06,false);
  }
  for (const distance of [624,643,662,681]) {
    const station=route.sampleAt(distance);
    const group=at(distance,-(station.halfWidth+mountainShoulderWidth(distance)+.46));
    box(group,gray,.12,1.54,.13,0,.70,0);
    board(group,'› ›','QUARRY HOOK',1.75,.65,1.31,.08);
  }
  // The watch platform has timber braces, a pitched roof and a small anemometer.
  const lookout = at(4475,-25,true);
  for (const x of [-1.9,1.9]) for (const z of [-1.55,1.55]) {
    box(lookout,concrete,.65,.57,.65,x,-.03,z);
    box(lookout,timber,.24,8.5,.24,x,4.14,z);
  }
  for (const z of [-1.55,1.55]) for (const sign of [-1,1]) {
    const beam=box(lookout,timber,.16,8.0,.14,0,3.68,z);
    beam.rotation.z=sign*.51;
  }
  box(lookout,timber,4.7,.29,3.9,0,7.53,0);
  box(lookout,timber,3.83,2.36,3.18,0,8.75,0);
  box(lookout,gray,2.35,.7,.045,0,9.12,1.602);
  for (const side of [-1,1]) box(lookout,gray,2.48,.17,3.9,side*1.15,10.10,0).rotation.z=-side*.24;
  box(lookout,gray,.07,2.25,.07,1.48,10.91,0);
  box(lookout,ochre,.87,.14,.14,1.77,11.92,0);

  // A continuous haunched box girder follows the banking and grade of the road ribbon.
  const bridge = new T.Group();
  const {deckStart,deckEnd} = mountainGorge;
  const piers=[.16,.33,.455,.63,.82].map(fraction=>lerp(deckStart,deckEnd,fraction));
  const supports=[deckStart,...piers,deckEnd];
  const steps=Math.ceil((deckEnd-deckStart)/3);
  function addGirder(material:T.Material, profile:(width:number,depth:number)=>readonly (readonly [number,number])[]) {
    const vertices:number[]=[],indices:number[]=[];
    const stride=4;
    for (let i=0;i<=steps;i++) {
      const d=lerp(deckStart,deckEnd,i/steps);
      const s=route.sampleAt(d);
      const nearSupport=Math.min(...supports.map(station=>Math.abs(station-d)));
      const depth=2.15+1.48*(1-smoothstep(nearSupport,0,21));
      const width=s.halfWidth+mountainShoulderWidth(d)+.24;
      for (const [x,y] of profile(width,depth)) vertices.push(...viaductPoint(d,x,y).toArray());
      if (i===0) continue;
      // The driving surface closes the top. An extra face below it causes depth flicker at distance.
      for(let face=1;face<stride;face++){
        const a=(i-1)*stride+face,b=(i-1)*stride+(face+1)%stride;
        indices.push(a,a+stride,b,b,a+stride,b+stride);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const girder=new T.Mesh(geometry,material);
    girder.receiveShadow=true;
    girder.name='Glass Gorge continuous deck';
    root.add(girder);
  }
  const soffit=new T.MeshStandardMaterial({color:0x485d60,roughness:.78,metalness:.23,side:T.DoubleSide});
  const slab=new T.MeshStandardMaterial({color:0xb7b2a4,roughness:.88,side:T.DoubleSide});
  addGirder(slab,w=>[[-w,-.12],[w,-.12],[w-.24,-.76],[-w+.24,-.76]]);
  addGirder(soffit,(_,h)=>[[-4.22,-.72],[4.22,-.72],[2.62,-h],[-2.62,-h]]);
  for (const d of piers) {
    const section=at(d,0,false,bridge);
    const top=-4.6;
    for (const side of [-1,1]) {
      const x=side*2.3, foot=viaductPoint(d,x,0);
      const bottom=height(foot.x,foot.z)-section.position.y-.9;
      const tall=top-bottom;
      box(section,concrete,2.75,tall,3.5,x,(top+bottom)/2,0);
      box(section,gray,.23,tall-1.5,.13,x,(top+bottom)/2,1.76);
      box(section,concrete,4.15,2.75,4.75,x,bottom+1.26,0);
    }
    box(section,concrete,9.7,1.48,4.4,0,-4.01,0);
    box(section,gray,6.5,.32,3.44,0,-3.28,0);
  }
  for (const d of [deckStart+.8,deckEnd-.8]) {
    const section=at(d,0,false,bridge);
    const depth=Math.max(4,section.position.y-height(section.position.x,section.position.z)+.9);
    box(section,concrete,13.95,depth,3.55,0,-depth/2-.61,0);
    box(section,gray,13.5,.51,3.64,0,-.57,0);
  }
  bridge.updateMatrixWorld(true);
  const deckParts = new Map<T.Material, T.Matrix4[]>();
  bridge.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    const material = object.material as T.Material;
    const instances = deckParts.get(material) ?? [];
    instances.push(object.matrixWorld.clone());
    deckParts.set(material,instances);
  });
  for (const [material,matrices] of deckParts) {
    const mesh = new T.InstancedMesh(geo,material,matrices.length);
    mesh.name = 'Glass Gorge structure';
    matrices.forEach((matrix,i) => mesh.setMatrixAt(i,matrix));
    mesh.computeBoundingSphere();
    mesh.receiveShadow=true;
    root.add(mesh);
  }

  const signal = new StartSignal();
  let count = -1;
  return {signal,sync() {
    if (signal.count===count) return;
    count=signal.count;
    lenses.forEach((material,i) => {material.emissiveIntensity=i<count?3.4:0;});
  }};
}

export async function dressMountainLandscape(root: T.Object3D, groundY: Height, farHeight: Height, rock: T.Texture) {
  const updateSky = skyline(root,farHeight);
  const updateDetails = vergeDetails(root,groundY,rock);
  creek(root,groundY);
  const gantry = trackFixtures(root,groundY);
  const updateForest = await placePineglassTrees(root,groundY);
  return {gantry,updateVegetation(eye: T.Vector3) {
    updateSky(eye);
    updateDetails(eye);
    updateForest(eye);
  }};
}
