
const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>({x,y,z});
const add=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z), sub=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z), mul=(a,s)=>V(a.x*s,a.y*s,a.z*s);
const cross=(a,b)=>V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
const len=a=>Math.hypot(a.x,a.y,a.z), norm=a=>{let l=len(a)||1;return mul(a,1/l)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=p=>p+"-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,7).toUpperCase();

let yaw=-.7,pitch=.45,dist=4.8,drag=false,last=null;
const state={project_id:uid("SUPER"),name:"超武器工程",parts:[],components:[],states:{},selectedPartId:null,selectedPartIds:[],fusionPartIds:[],selectedComponentId:null,animations:[],selectedAnimationId:null,isPlaying:false,playStartTime:0,playAnim:null,controlPoints:[],selectedControlPointId:null,cpPlaying:false,cpPlayStartTime:0,cpPlayDuration:1.5,jsonClips:[],selectedJsonClipId:null,jsonClipPlaying:false,jsonClipStartTime:0,jsonClipActive:null,jsonStartedActions:[],jsonBaseTransforms:{},compiledWasClip:null,wasGroups:{},wasParents:{}};

function createMesh(){return{vertices:[],faces:[],normals:[]}}
function recalc(m){m.normals=m.faces.map(f=>{if(f.length<3)return V(0,1,0);let a=m.vertices[f[0]],b=m.vertices[f[1]],c=m.vertices[f[2]];return norm(cross(sub(b,a),sub(c,a)))})}
function bounds(m){if(!m||!m.vertices.length)return{min:V(),max:V(),size:V()};let mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);m.vertices.forEach(v=>{mn.x=Math.min(mn.x,v.x);mn.y=Math.min(mn.y,v.y);mn.z=Math.min(mn.z,v.z);mx.x=Math.max(mx.x,v.x);mx.y=Math.max(mx.y,v.y);mx.z=Math.max(mx.z,v.z)});return{min:mn,max:mx,size:sub(mx,mn)}}
function faceCenter(m,fi){let f=m.faces[fi],c=V();f.forEach(i=>c=add(c,m.vertices[i]));return mul(c,1/f.length)}

function createCylinder({radius=.2,height=1,segments=32}){let m=createMesh();for(let i=0;i<segments;i++){let a=i/segments*Math.PI*2;m.vertices.push(V(Math.cos(a)*radius,Math.sin(a)*radius,-height/2));m.vertices.push(V(Math.cos(a)*radius,Math.sin(a)*radius,height/2))}let bot=[],top=[];for(let i=0;i<segments;i++){bot.push(i*2);top.push(i*2+1);let j=(i+1)%segments;m.faces.push([i*2,j*2,j*2+1,i*2+1])}m.faces.push(bot.reverse());m.faces.push(top);recalc(m);return m}
function createBox({width=1,height=1,depth=1}){let x=width/2,y=height/2,z=depth/2,m={vertices:[V(-x,-y,-z),V(x,-y,-z),V(x,y,-z),V(-x,y,-z),V(-x,-y,z),V(x,-y,z),V(x,y,z),V(-x,y,z)],faces:[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],normals:[]};recalc(m);return m}
function createPlane({width=1,depth=1}){let x=width/2,z=depth/2,m={vertices:[V(-x,0,-z),V(x,0,-z),V(x,0,z),V(-x,0,z)],faces:[[0,1,2,3]],normals:[]};recalc(m);return m}
function appendMesh(base,addm){let off=base.vertices.length;addm.vertices.forEach(v=>base.vertices.push({...v}));addm.faces.forEach(f=>base.faces.push(f.map(i=>i+off)));recalc(base)}
function scaleMesh(m,{x=1,y=1,z=1}){m.vertices.forEach(v=>{v.x*=x;v.y*=y;v.z*=z});recalc(m)}
function moveMesh(m,{x=0,y=0,z=0}){m.vertices.forEach(v=>{v.x+=x;v.y+=y;v.z+=z});recalc(m)}
function taperMesh(m,{top=1,bottom=1}){let b=bounds(m),min=b.min.z,max=b.max.z,range=max-min||1;m.vertices.forEach(v=>{let t=(v.z-min)/range,s=bottom*(1-t)+top*t;v.x*=s;v.y*=s});recalc(m)}
function twistMesh(m,{angle=0}){let b=bounds(m),min=b.min.z,max=b.max.z,range=max-min||1,total=angle*Math.PI/180;m.vertices.forEach(v=>{let t=(v.z-min)/range-.5,a=t*total,c=Math.cos(a),s=Math.sin(a),x=v.x*c-v.y*s,y=v.x*s+v.y*c;v.x=x;v.y=y});recalc(m)}
function addRing(m,{position=0,width=.06,radius_add=.03}){let b=bounds(m),r=Math.max(Math.abs(b.max.x),Math.abs(b.min.x),Math.abs(b.max.y),Math.abs(b.min.y))+radius_add,inner=Math.max(.001,r-radius_add),seg=40,z1=position-width/2,z2=position+width/2,ring=createMesh();for(let i=0;i<seg;i++){let a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);ring.vertices.push(V(c*inner,s*inner,z1),V(c*r,s*r,z1),V(c*inner,s*inner,z2),V(c*r,s*r,z2))}for(let i=0;i<seg;i++){let j=(i+1)%seg,a=i*4,b0=j*4;ring.faces.push([a+1,b0+1,b0+3,a+3],[a,b0,b0+2,a+2],[a+2,b0+2,b0+3,a+3],[a,b0,b0+1,a+1])}recalc(ring);appendMesh(m,ring)}
function addSpikes(m,{end="front",count=8,length=.2,radius=.03}){let b=bounds(m),z=end==="back"?b.min.z:b.max.z,dir=end==="back"?-1:1,baseR=Math.max(Math.abs(b.max.x),Math.abs(b.min.x),Math.abs(b.max.y),Math.abs(b.min.y)),sp=createMesh();for(let i=0;i<count;i++){let a=i/count*Math.PI*2,c=Math.cos(a),s=Math.sin(a),center=V(c*baseR,s*baseR,z),t=V(-s*radius,c*radius,0),p1=add(center,t),p2=sub(center,t),tip=V(c*(baseR+length),s*(baseR+length),z+dir*length*.25),off=sp.vertices.length;sp.vertices.push(p1,p2,tip);sp.faces.push([off,off+1,off+2])}recalc(sp);appendMesh(m,sp)}
function extrudeFace(m,{index=0,distance=.1}){recalc(m);let f=m.faces[index];if(!f)return;let n=m.normals[index]||V(0,0,1),ni=[];f.forEach(idx=>{m.vertices.push(add(m.vertices[idx],mul(n,distance)));ni.push(m.vertices.length-1)});m.faces[index]=ni;for(let i=0;i<f.length;i++)m.faces.push([f[i],f[(i+1)%f.length],ni[(i+1)%ni.length],ni[i]]);recalc(m)}
function scaleFace(m,{index=0,factor=.85}){let f=m.faces[index];if(!f)return;let c=faceCenter(m,index);f.forEach(i=>m.vertices[i]=add(c,mul(sub(m.vertices[i],c),factor)));recalc(m)}
function mirror(m,{axis="x"}){let addm=createMesh();m.vertices.forEach(v=>{let n={...v};if(axis==="x")n.x*=-1;if(axis==="y")n.y*=-1;if(axis==="z")n.z*=-1;addm.vertices.push(n)});m.faces.forEach(f=>addm.faces.push([...f].reverse()));recalc(addm);appendMesh(m,addm)}
function bendMesh(m,{axis="x",angle=20}){let b=bounds(m),min=b.min.z,max=b.max.z,range=max-min||1,total=(Number(angle)||0)*Math.PI/180;m.vertices.forEach(v=>{let t=(v.z-min)/range-.5,a=t*total,c=Math.cos(a),s=Math.sin(a);if(axis==="x"){let y=v.y*c-v.z*s,z=v.y*s+v.z*c;v.y=y;v.z=z}else{let x=v.x*c-v.z*s,z=v.x*s+v.z*c;v.x=x;v.z=z}});recalc(m)}


const KNOWN_OPS = new Set([
  "CREATE_CYLINDER","CREATE_BOX","CREATE_PLANE",
  "SCALE","MOVE","TAPER","TWIST","ADD_RING","ADD_SPIKES",
  "EXTRUDE_FACE","SCALE_FACE","MOVE_VERTEX","MIRROR","ARRAY","BEND",
  "TURBO_SMOOTH","SUBDIVIDE_FACE","INSET_FACE","NORMAL_EXTRUDE",
  "MOVE_TARGET","SCALE_TARGET","NOISE","DELETE_FACE"
]);

function mergeContinuationLines(script){
  const raw = script.split(/\r?\n/);
  const logical = [];
  for(const line of raw){
    const trimmed=line.trim();
    if(!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")){
      logical.push(line);
      continue;
    }
    const first=trimmed.split(/\s+/)[0].toUpperCase();
    const looksLikeParams = /^[a-zA-Z_][\w-]*=/.test(trimmed);
    if(looksLikeParams && logical.length){
      logical[logical.length-1] = logical[logical.length-1] + " " + trimmed;
    }else{
      logical.push(line);
    }
  }
  return logical;
}

function uniqueEdges(m){
  const map = new Map();
  m.faces.forEach((f,fi)=>{
    for(let i=0;i<f.length;i++){
      const a=f[i], b=f[(i+1)%f.length];
      const key=a<b?`${a}_${b}`:`${b}_${a}`;
      if(!map.has(key)) map.set(key,{a:Math.min(a,b),b:Math.max(a,b),faces:[fi]});
      else map.get(key).faces.push(fi);
    }
  });
  return [...map.values()];
}

function parseTarget(m,target="all"){
  target=String(target||"all").toLowerCase();
  const out={vertices:new Set(),faces:new Set(),edges:new Set(),raw:target};
  if(target==="all"){
    m.vertices.forEach((_,i)=>out.vertices.add(i));
    m.faces.forEach((_,i)=>out.faces.add(i));
    uniqueEdges(m).forEach((_,i)=>out.edges.add(i));
    return out;
  }
  const [type,rest]=target.split(":");
  const nums=(rest||"").split(",").map(x=>Number(x.trim())).filter(Number.isFinite);
  if(type==="face"||type==="faces"){
    nums.forEach(i=>{if(m.faces[i]){out.faces.add(i);m.faces[i].forEach(v=>out.vertices.add(v));}});
  }else if(type==="vertex"||type==="vertices"){
    nums.forEach(i=>{if(m.vertices[i])out.vertices.add(i);});
  }else if(type==="edge"||type==="edges"){
    const edges=uniqueEdges(m);
    nums.forEach(i=>{if(edges[i]){out.edges.add(i);out.vertices.add(edges[i].a);out.vertices.add(edges[i].b);}});
  }
  return out;
}

function targetCenter(m,t){
  const arr=[...t.vertices].map(i=>m.vertices[i]).filter(Boolean);
  if(!arr.length)return V(0,0,0);
  let c=V();
  arr.forEach(v=>c=add(c,v));
  return mul(c,1/arr.length);
}

function vertexNeighbors(m){
  const n=Array.from({length:m.vertices.length},()=>new Set());
  m.faces.forEach(f=>{
    for(let i=0;i<f.length;i++){
      const a=f[i], b=f[(i+1)%f.length];
      n[a].add(b); n[b].add(a);
    }
  });
  return n;
}

function turboSmooth(m,{target="all",iterations=1,strength=0.5}){
  const t=parseTarget(m,target);
  const iter=Math.max(1,Number(iterations)||1);
  const s=clamp(Number(strength)||0.5,0,1);
  for(let k=0;k<iter;k++){
    const neigh=vertexNeighbors(m);
    const next=m.vertices.map(v=>({...v}));
    t.vertices.forEach(i=>{
      const ns=[...neigh[i]];
      if(!ns.length)return;
      let avg=V();
      ns.forEach(j=>avg=add(avg,m.vertices[j]));
      avg=mul(avg,1/ns.length);
      next[i]=add(m.vertices[i],mul(sub(avg,m.vertices[i]),s));
    });
    m.vertices=next;
  }
  recalc(m);
}

function subdivideFace(m,{index=0}){
  index=Number(index)||0;
  const f=m.faces[index];
  if(!f||f.length<3)return;
  const c=faceCenter(m,index);
  const ci=m.vertices.length;
  m.vertices.push(c);
  const newFaces=[];
  for(let i=0;i<f.length;i++)newFaces.push([f[i],f[(i+1)%f.length],ci]);
  m.faces.splice(index,1,...newFaces);
  recalc(m);
}

function insetFace(m,{index=0,factor=0.75}){
  index=Number(index)||0;
  const f=m.faces[index];
  if(!f||f.length<3)return;
  const c=faceCenter(m,index);
  const inner=[];
  f.forEach(i=>{
    const nv=add(c,mul(sub(m.vertices[i],c),Number(factor)||0.75));
    m.vertices.push(nv);
    inner.push(m.vertices.length-1);
  });
  const border=[];
  for(let i=0;i<f.length;i++)border.push([f[i],f[(i+1)%f.length],inner[(i+1)%inner.length],inner[i]]);
  m.faces.splice(index,1,inner,...border);
  recalc(m);
}

function normalExtrude(m,{target="faces:0",distance=0.1}){
  const t=parseTarget(m,target);
  const faces=[...t.faces].sort((a,b)=>b-a);
  faces.forEach(fi=>extrudeFace(m,{index:fi,distance}));
  recalc(m);
}

function moveVertex(m,{index=0,x=0,y=0,z=0}){
  index=Number(index)||0;
  if(!m.vertices[index])return;
  m.vertices[index]=V(Number(x)||0,Number(y)||0,Number(z)||0);
  recalc(m);
}

function moveTarget(m,{target="all",x=0,y=0,z=0}){
  const t=parseTarget(m,target);
  t.vertices.forEach(i=>{
    m.vertices[i].x+=Number(x)||0;
    m.vertices[i].y+=Number(y)||0;
    m.vertices[i].z+=Number(z)||0;
  });
  recalc(m);
}

function scaleTarget(m,{target="all",factor=1}){
  const t=parseTarget(m,target);
  const c=targetCenter(m,t);
  const f=Number(factor)||1;
  t.vertices.forEach(i=>m.vertices[i]=add(c,mul(sub(m.vertices[i],c),f)));
  recalc(m);
}

function noiseTarget(m,{target="all",amount=0.02,seed=1}){
  const t=parseTarget(m,target);
  let s=Number(seed)||1;
  function rnd(){s=(s*9301+49297)%233280;return s/233280;}
  const a=Number(amount)||0.02;
  t.vertices.forEach(i=>{
    m.vertices[i].x+=(rnd()*2-1)*a;
    m.vertices[i].y+=(rnd()*2-1)*a;
    m.vertices[i].z+=(rnd()*2-1)*a;
  });
  recalc(m);
}

function deleteFace(m,{index=0}){
  index=Number(index)||0;
  if(m.faces[index])m.faces.splice(index,1);
  recalc(m);
}

function arrayMesh(m,{count=2,offsetX=1,offsetY=0,offsetZ=0}){
  const original=JSON.parse(JSON.stringify(m));
  for(let c=1;c<count;c++){
    const addm=JSON.parse(JSON.stringify(original));
    addm.vertices.forEach(v=>{v.x+=offsetX*c;v.y+=offsetY*c;v.z+=offsetZ*c;});
    appendMesh(m,addm);
  }
}

function parseLine(line){
  line=line.trim();
  if(!line||line.startsWith("#")||line.startsWith("//"))return null;
  let parts=line.split(/\s+/),op=parts[0].toUpperCase(),args={};
  if(!KNOWN_OPS.has(op)) throw new Error("未知指令："+op+"。如果这是参数，请把它接在上一条命令后面。");
  parts.slice(1).forEach(p=>{
    let[k,v]=p.split("=");
    if(v===undefined)return;
    if(!isNaN(Number(v)))v=Number(v);
    args[k]=v;
  });
  return{op,args,raw:line};
}
function execute(cmd,mesh){
  let{op,args}=cmd;
  if(op==="CREATE_CYLINDER")return createCylinder(args);
  if(op==="CREATE_BOX")return createBox(args);
  if(op==="CREATE_PLANE")return createPlane(args);
  if(!mesh)throw new Error("必须先 CREATE 基础体");

  // Official base library
  if(op==="SCALE")scaleMesh(mesh,args);
  else if(op==="MOVE")moveMesh(mesh,args);
  else if(op==="TAPER")taperMesh(mesh,args);
  else if(op==="TWIST")twistMesh(mesh,args);
  else if(op==="ADD_RING")addRing(mesh,args);
  else if(op==="ADD_SPIKES")addSpikes(mesh,args);
  else if(op==="EXTRUDE_FACE")extrudeFace(mesh,args);
  else if(op==="SCALE_FACE")scaleFace(mesh,args);
  else if(op==="MOVE_VERTEX")moveVertex(mesh,args);
  else if(op==="MIRROR")mirror(mesh,args);
  else if(op==="ARRAY")arrayMesh(mesh,args);
  else if(op==="BEND")bendMesh(mesh,args);

  // Advanced modifier library
  else if(op==="TURBO_SMOOTH")turboSmooth(mesh,args);
  else if(op==="SUBDIVIDE_FACE")subdivideFace(mesh,args);
  else if(op==="INSET_FACE")insetFace(mesh,args);
  else if(op==="NORMAL_EXTRUDE")normalExtrude(mesh,args);
  else if(op==="MOVE_TARGET")moveTarget(mesh,args);
  else if(op==="SCALE_TARGET")scaleTarget(mesh,args);
  else if(op==="NOISE")noiseTarget(mesh,args);
  else if(op==="DELETE_FACE")deleteFace(mesh,args);

  else throw new Error("未知指令："+op);
  return mesh;
}
function runWMS(script){
  let mesh=null,commands=[];
  const logicalLines=mergeContinuationLines(script);
  logicalLines.forEach((line,i)=>{
    let cmd=parseLine(line);
    if(cmd){
      mesh=execute(cmd,mesh);
      commands.push(cmd);
    }
  });
  if(mesh)recalc(mesh);
  return{mesh,commands};
}
function currentPart(){return state.parts.find(p=>p.part_id===state.selectedPartId)}
function defaultScript(){return`CREATE_CYLINDER radius=0.08 height=1.2 segments=32
ADD_RING position=-0.45 width=0.05 radius_add=0.02
ADD_RING position=0.45 width=0.05 radius_add=0.02`}
function newPart(name="新零件",script=defaultScript()){
  let p={
    part_id:uid("PART"),
    name,
    script,
    mesh:null,
    commands:[],
    transform:{x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:1},
    color:[.72,.82,.92]
  };
  state.parts.push(p);
  state.selectedPartId=p.part_id;
  state.selectedPartIds=[p.part_id];
  $("scriptEditor").value=p.script;
  log("新建零件："+p.name+" / "+p.part_id);
  return p;
}
function runCurrent(){
  let p=currentPart();
  if(!p){
    log("ERROR: 没有选中零件");
    return;
  }
  try{
    p.script=$("scriptEditor").value;
    let r=runWMS(p.script);
    p.mesh=r.mesh;
    p.commands=r.commands;
    log("生成零件："+p.name+" / "+p.part_id);
    refresh();
  }catch(e){
    log("ERROR: "+e.message);
  }
}
function duplicatePart(){let p=currentPart();if(!p)return;let q=JSON.parse(JSON.stringify(p));q.part_id=uid("PART");q.name=p.name+" Copy";q.transform.x+=.5;state.parts.push(q);state.selectedPartId=q.part_id;state.selectedPartIds=[q.part_id];refresh()}
function radialArrayPart(){let p=currentPart();if(!p)return;let count=+$("radialCount").value||12,r=+$("radialRadius").value||.75,axis=$("radialAxis").value;for(let i=1;i<count;i++){let q=JSON.parse(JSON.stringify(p));q.part_id=uid("PART");q.name=p.name+" Radial "+i;let a=i/count*Math.PI*2;if(axis==="z"){q.transform.x=Math.cos(a)*r;q.transform.y=Math.sin(a)*r;q.transform.rz=a*180/Math.PI}else if(axis==="y"){q.transform.x=Math.cos(a)*r;q.transform.z=Math.sin(a)*r;q.transform.ry=-a*180/Math.PI}else{q.transform.y=Math.cos(a)*r;q.transform.z=Math.sin(a)*r;q.transform.rx=a*180/Math.PI}state.parts.push(q)}log("环形阵列："+p.name+" x"+count);refresh()}

function transformedVertex(v,t){
  const s=t.scale||1;
  let x=v.x*s,y=v.y*s,z=v.z*s;
  const rx=(t.rx||0)*Math.PI/180, ry=(t.ry||0)*Math.PI/180, rz=(t.rz||0)*Math.PI/180;

  let cy=Math.cos(rx), sy=Math.sin(rx);
  let y1=y*cy-z*sy, z1=y*sy+z*cy; y=y1; z=z1;

  cy=Math.cos(ry); sy=Math.sin(ry);
  let x2=x*cy+z*sy, z2=-x*sy+z*cy; x=x2; z=z2;

  cy=Math.cos(rz); sy=Math.sin(rz);
  let x3=x*cy-y*sy, y3=x*sy+y*cy; x=x3; y=y3;

  return V(x+(t.x||0), y+(t.y||0), z+(t.z||0));
}


function componentById(id){
  return state.components.find(c=>c.component_id===id);
}

function partById(id){
  return state.parts.find(p=>p.part_id===id);
}

function ensureComponentTransform(c){
  if(!c.transform)c.transform={x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:1};
  return c.transform;
}

function applyDeltaToTransform(t,delta){
  t.x=(t.x||0)+(delta.x||0);
  t.y=(t.y||0)+(delta.y||0);
  t.z=(t.z||0)+(delta.z||0);
  t.rx=(t.rx||0)+(delta.rx||0);
  t.ry=(t.ry||0)+(delta.ry||0);
  t.rz=(t.rz||0)+(delta.rz||0);
  t.scale=(t.scale||1)*(delta.scale||1);
}

function transformDiff(oldT,newT){
  return {
    x:(newT.x||0)-(oldT.x||0),
    y:(newT.y||0)-(oldT.y||0),
    z:(newT.z||0)-(oldT.z||0),
    rx:(newT.rx||0)-(oldT.rx||0),
    ry:(newT.ry||0)-(oldT.ry||0),
    rz:(newT.rz||0)-(oldT.rz||0),
    scale:(newT.scale||1)/(oldT.scale||1)
  };
}


function buildComponentMeshFromParts(parts){
  const merged=createMesh();
  parts.forEach(p=>{
    if(!p.mesh) return;
    const offset=merged.vertices.length;
    p.mesh.vertices.forEach(v=>merged.vertices.push(transformedVertex(v,p.transform||{})));
    p.mesh.faces.forEach(f=>merged.faces.push(f.map(i=>i+offset)));
  });
  recalc(merged);
  return merged;
}

function componentWearPreview(parts){
  if(!parts.length) return 0;
  // 当前还没有材料磨损接入，这里先保留接口：默认用零件数量产生轻微合成损耗
  return Number(Math.min(3,(parts.length-1)*0.03).toFixed(6));
}


function makeComponent(){
  const ids = [...new Set(state.fusionPartIds || [])];

  if(ids.length < 2){
    alert("至少选择两个零件。请在左侧“Component 部件合成”的合成选择区勾选多个零件。");
    return;
  }

  const parts = state.parts.filter(p=>ids.includes(p.part_id));
  if(parts.length < 2){
    alert("有效零件不足两个，请重新勾选。");
    return;
  }

  const mergedMesh = buildComponentMeshFromParts(parts);
  const c = {
    component_id: uid("COMP"),
    name: $("componentName").value || "自制部件",
    part_ids: parts.map(p=>p.part_id),
    source_parts: parts.map(p=>({
      part_id:p.part_id,
      name:p.name,
      vertex_count:p.mesh ? p.mesh.vertices.length : 0,
      face_count:p.mesh ? p.mesh.faces.length : 0,
      transform:JSON.parse(JSON.stringify(p.transform||{}))
    })),
    mesh: mergedMesh,
    stats:{
      vertex_count: mergedMesh.vertices.length,
      face_count: mergedMesh.faces.length
    },
    transform:{x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:1},
    unified_wear: componentWearPreview(parts),
    status:"COMPONENT_CREATED",
    created_at:new Date().toISOString()
  };

  state.components.push(c);
  parts.forEach(p=>p.component_id=c.component_id);
  state.selectedComponentId=c.component_id;

  log("合成部件："+c.name+" / 来源零件 "+parts.length+" 个 / V:"+c.stats.vertex_count+" F:"+c.stats.face_count);
  refresh();
}
function stateName(){let s=$("stateSelect").value;if(s==="custom")s=$("customStateName").value||"custom";return s}
function saveState(){
  let name=stateName();
  state.states[name]={name,transforms:{},componentTransforms:{}};
  state.parts.forEach(p=>state.states[name].transforms[p.part_id]=JSON.parse(JSON.stringify(p.transform)));
  state.components.forEach(c=>state.states[name].componentTransforms[c.component_id]=JSON.parse(JSON.stringify(ensureComponentTransform(c))));
  log("保存形态："+name);
  refresh();
}
function loadState(){
  let name=stateName(),s=state.states[name];
  if(!s)return alert("这个形态还没有保存");
  state.parts.forEach(p=>{if(s.transforms[p.part_id])p.transform=JSON.parse(JSON.stringify(s.transforms[p.part_id]))});
  state.components.forEach(c=>{
    if(s.componentTransforms && s.componentTransforms[c.component_id]) c.transform=JSON.parse(JSON.stringify(s.componentTransforms[c.component_id]));
    const parts=state.parts.filter(p=>c.part_ids.includes(p.part_id));
    c.mesh=buildComponentMeshFromParts(parts);
    c.stats={vertex_count:c.mesh.vertices.length,face_count:c.mesh.faces.length};
  });
  log("加载形态："+name);
  refresh();
}

const canvas=$("glCanvas"),gl=canvas.getContext("webgl",{antialias:true});
canvas.onmousedown=e=>{drag=true;last={x:e.clientX,y:e.clientY}};window.onmouseup=()=>drag=false;window.onmousemove=e=>{if(!drag)return;let dx=e.clientX-last.x,dy=e.clientY-last.y;yaw+=dx*.01;pitch=clamp(pitch+dy*.01,-1.4,1.4);last={x:e.clientX,y:e.clientY}};canvas.onwheel=e=>{e.preventDefault();dist=clamp(dist*(e.deltaY>0?1.1:.9),2,14)};
const vs=`attribute vec3 p;attribute vec3 n;uniform mat4 mvp;uniform mat4 model;uniform vec3 color;varying vec3 v;varying vec3 nn;void main(){v=color;nn=normalize((model*vec4(n,0.0)).xyz);gl_Position=mvp*vec4(p,1.0);}`;
const fs=`precision mediump float;varying vec3 v;varying vec3 nn;void main(){vec3 l=normalize(vec3(.4,.8,.5));float d=max(dot(nn,l),.0)*.55+.35;gl_FragColor=vec4(v*d,.95);}`;
const lvs=`attribute vec3 p;uniform mat4 mvp;void main(){gl_Position=mvp*vec4(p,1.0);}`;
const lfs=`precision mediump float;uniform vec4 color;void main(){gl_FragColor=color;}`;
function shader(t,s){let sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);return sh}
function prog(v,f){let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p}
const solid=prog(vs,fs),linep=prog(lvs,lfs);
function mat4(){return[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function mul4(a,b){let r=Array(16).fill(0);for(let c=0;c<4;c++)for(let r0=0;r0<4;r0++)for(let k=0;k<4;k++)r[c*4+r0]+=a[k*4+r0]*b[c*4+k];return r}
function persp(fov,asp,n,f){let t=Math.tan(fov/2);return[1/(asp*t),0,0,0,0,1/t,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]}
function trans(x,y,z){let m=mat4();m[12]=x;m[13]=y;m[14]=z;return m}
function scaleM(s){let m=mat4();m[0]=m[5]=m[10]=s;return m}
function rotx(a){let c=Math.cos(a),s=Math.sin(a),m=mat4();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function roty(a){let c=Math.cos(a),s=Math.sin(a),m=mat4();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rotz(a){let c=Math.cos(a),s=Math.sin(a),m=mat4();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m}
function modelM(t){return mul4(trans(t.x||0,t.y||0,t.z||0),mul4(rotz((t.rz||0)*Math.PI/180),mul4(roty((t.ry||0)*Math.PI/180),mul4(rotx((t.rx||0)*Math.PI/180),scaleM(t.scale||1)))))}
function vp(){let asp=canvas.width/canvas.height;return mul4(persp(Math.PI/4,asp,.1,100),mul4(trans(0,0,-dist),mul4(rotx(pitch),roty(yaw))))}
function triangles(m){let arr=[],nor=[];recalc(m);m.faces.forEach((f,fi)=>{for(let i=1;i<f.length-1;i++){[f[0],f[i],f[i+1]].forEach(idx=>{let v=m.vertices[idx];arr.push(v.x,v.y,v.z);let n=m.normals[fi];nor.push(n.x,n.y,n.z)})}});return{arr,nor}}
function edges(m){let a=[];m.faces.forEach(f=>{for(let i=0;i<f.length;i++){let v=m.vertices[f[i]],w=m.vertices[f[(i+1)%f.length]];a.push(v.x,v.y,v.z,w.x,w.y,w.z)}});return a}
function drawMesh(part){if(!part.mesh)return;let tri=triangles(part.mesh),mm=modelM(part.transform),mvp=mul4(vp(),mm),sel=part.part_id===state.selectedPartId,col=sel?[.2,.9,1]:part.color;gl.useProgram(solid);let pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri.arr),gl.STATIC_DRAW);let loc=gl.getAttribLocation(solid,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);let nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri.nor),gl.STATIC_DRAW);let nl=gl.getAttribLocation(solid,"n");gl.enableVertexAttribArray(nl);gl.vertexAttribPointer(nl,3,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(gl.getUniformLocation(solid,"mvp"),false,new Float32Array(mvp));gl.uniformMatrix4fv(gl.getUniformLocation(solid,"model"),false,new Float32Array(mm));gl.uniform3fv(gl.getUniformLocation(solid,"color"),new Float32Array(col));gl.drawArrays(gl.TRIANGLES,0,tri.arr.length/3);drawLines(edges(part.mesh),mm,sel?[1,.85,.2,1]:[.5,.8,1,.45])}
function drawLines(arr,mm,color){let mvp=mul4(vp(),mm);gl.useProgram(linep);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);let loc=gl.getAttribLocation(linep,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(gl.getUniformLocation(linep,"mvp"),false,new Float32Array(mvp));gl.uniform4fv(gl.getUniformLocation(linep,"color"),new Float32Array(color));gl.drawArrays(gl.LINES,0,arr.length/3)}
function grid(){let a=[];for(let i=-5;i<=5;i++){a.push(i,0,-5,i,0,5,-5,0,i,5,0,i)}drawLines(a,mat4(),[.1,.3,.48,.45])}
function render(){
  updateAnimationPlayback();
  updateControlPointPlayback();
  updateJsonClipPlayback();
  resize();
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.02,.04,.08,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  grid();
  state.parts.forEach(drawMesh);
  requestAnimationFrame(render);
}
function resize(){let r=canvas.parentElement.getBoundingClientRect();canvas.width=Math.max(300,Math.floor(r.width));canvas.height=Math.max(300,Math.floor(r.height))}

function refresh(){
  renderLists();
  fillTransform();
  fillComponentTransform();
  if($('fromStateSelect')) refreshStateDropdowns();
  if($('animationList')) renderAnimationList();
  renderControlPointList();
  if($('jsonClipEditor') && $('jsonClipEditor').value.trim()) { try { renderJsonActionList(JSON.parse($('jsonClipEditor').value)); } catch(e){} }
  let v=0,f=0;
  state.parts.forEach(p=>{
    if(p.mesh){
      v+=p.mesh.vertices.length;
      f+=p.mesh.faces.length;
    }
  });
  $("partCount").textContent=state.parts.length;
  $("componentCount").textContent=state.components.length;
  if($("stateCount")) $("stateCount").textContent=Object.keys(state.states||{}).length;
  $("vertexCount").textContent=v;
  $("faceCount").textContent=f;
  $("meshStats").textContent=`Parts:${state.parts.length} V:${v} F:${f}`;
}

function renderLists(){
  const partBox = $("partList");
  partBox.innerHTML = "";

  state.parts.forEach(p=>{
    const card = document.createElement("div");
    card.className = "card " + (p.part_id===state.selectedPartId ? "active" : "");
    card.dataset.partId = p.part_id;

    const compLine = p.component_id ? `<p><span class="badge">已加入 ${p.component_id}</span></p>` : "";
    const fusionMark = state.fusionPartIds.includes(p.part_id) ? `<span class="badge">待合成</span>` : "";

    card.innerHTML = `
      <h3>${p.name}</h3>
      <p>${p.part_id}</p>
      <p>
        <span class="badge">${p.mesh ? p.mesh.vertices.length : 0} V</span>
        <span class="badge">${p.mesh ? p.mesh.faces.length : 0} F</span>
        ${fusionMark}
      </p>
      ${compLine}
    `;

    card.addEventListener("click",(e)=>{
      selectPartById(p.part_id, e.shiftKey);
    });

    partBox.appendChild(card);
  });

  renderFusionPartList();

  const compBox = $("componentList");
  compBox.innerHTML = "";
  state.components.forEach(c=>{
    const card = document.createElement("div");
    card.className = "card " + (state.selectedComponentId===c.component_id ? "active" : "");
    card.innerHTML = `
      <h3>${c.name}</h3>
      <p>${c.component_id}</p>
      <p>
        <span class="badge">${c.part_ids.length} 个零件</span>
        <span class="badge">${c.stats?.vertex_count || c.mesh?.vertices?.length || 0} V</span>
        <span class="badge">${c.stats?.face_count || c.mesh?.faces?.length || 0} F</span>
      </p>
      <p>来源：${c.source_parts ? c.source_parts.map(x=>x.name).join(" / ") : c.part_ids.join(" / ")}</p>
      <p>统一磨损预览：${c.unified_wear ?? 0}</p>
      <p><span class="badge">点击选中部件</span></p>
    `;
    card.addEventListener("click",()=>{
      selectComponentById(c.component_id);
    });
    compBox.appendChild(card);
  });

  const stateBox = $("stateList");
  if(stateBox){
    stateBox.innerHTML = "";
    Object.keys(state.states || {}).forEach(k=>{
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${k}</h3>
        <p>${Object.keys((state.states[k] && state.states[k].transforms) || {}).length} 个 Transform</p>
      `;
      stateBox.appendChild(card);
    });
  }
}

function renderFusionPartList(){
  const box = $("fusionPartList");
  if(!box) return;
  box.innerHTML = "";

  if(!state.parts.length){
    box.innerHTML = `<div class="mini">还没有零件。</div>`;
    return;
  }

  state.parts.forEach(p=>{
    const row = document.createElement("label");
    row.className = "fusion-row";
    const checked = state.fusionPartIds.includes(p.part_id) ? "checked" : "";
    row.innerHTML = `
      <input type="checkbox" class="fusion-check" ${checked}>
      <span>
        <b>${p.name}</b><br>
        <small>${p.part_id} · ${p.mesh ? p.mesh.vertices.length : 0}V / ${p.mesh ? p.mesh.faces.length : 0}F</small>
      </span>
    `;
    const cb = row.querySelector(".fusion-check");
    cb.addEventListener("change",()=>{
      if(cb.checked){
        if(!state.fusionPartIds.includes(p.part_id)) state.fusionPartIds.push(p.part_id);
      }else{
        state.fusionPartIds = state.fusionPartIds.filter(x=>x!==p.part_id);
      }
      log("合成选择数量："+state.fusionPartIds.length);
      renderLists();
    });
    box.appendChild(row);
  });
}

function togglePartSelection(id, checked){
  // 保留旧函数，但现在只作为兼容：实际合成选择使用 fusionPartIds
  if(checked){
    if(!state.fusionPartIds.includes(id)) state.fusionPartIds.push(id);
  }else{
    state.fusionPartIds = state.fusionPartIds.filter(x=>x!==id);
  }
  log("合成选择数量："+state.fusionPartIds.length);
  refresh();
}

function togglePartSelection(id, checked){
  if(checked){
    if(!state.selectedPartIds.includes(id)) state.selectedPartIds.push(id);
    state.selectedPartId = id;
  }else{
    state.selectedPartIds = state.selectedPartIds.filter(x=>x!==id);
    if(state.selectedPartId===id) state.selectedPartId = state.selectedPartIds[0] || null;
  }
  const current = currentPart();
  if(current){
    $("scriptEditor").value = current.script || "";
    $("posX").value = current.transform.x || 0;
    $("posY").value = current.transform.y || 0;
    $("posZ").value = current.transform.z || 0;
    $("rotX").value = current.transform.rx || 0;
    $("rotY").value = current.transform.ry || 0;
    $("rotZ").value = current.transform.rz || 0;
    $("scale").value = current.transform.scale || 1;
  }
  log("当前选择零件数："+state.selectedPartIds.length);
  refresh();
}

function selectPartById(id, multi=false){
  const part = state.parts.find(p=>p.part_id===id);
  if(!part) return;

  if(multi){
    if(state.selectedPartIds.includes(id)){
      state.selectedPartIds = state.selectedPartIds.filter(x=>x!==id);
      if(state.selectedPartId===id){
        state.selectedPartId = state.selectedPartIds[0] || null;
      }
    }else{
      state.selectedPartIds.push(id);
      state.selectedPartId = id;
    }
  }else{
    state.selectedPartId = id;
    state.selectedPartIds = [id];
  }

  const current = currentPart();
  if(current){
    $("scriptEditor").value = current.script || "";
    $("posX").value = current.transform.x || 0;
    $("posY").value = current.transform.y || 0;
    $("posZ").value = current.transform.z || 0;
    $("rotX").value = current.transform.rx || 0;
    $("rotY").value = current.transform.ry || 0;
    $("rotZ").value = current.transform.rz || 0;
    $("scale").value = current.transform.scale || 1;
    log("切换零件：" + current.name + " / " + current.part_id);
  }

  refresh();
}


function selectComponentById(id){
  const c=componentById(id);
  if(!c)return;
  state.selectedComponentId=id;
  ensureComponentTransform(c);
  $("compPosX").value=c.transform.x||0;
  $("compPosY").value=c.transform.y||0;
  $("compPosZ").value=c.transform.z||0;
  $("compRotX").value=c.transform.rx||0;
  $("compRotY").value=c.transform.ry||0;
  $("compRotZ").value=c.transform.rz||0;
  $("compScale").value=c.transform.scale||1;
  log("选中部件："+c.name+" / "+c.component_id);
  refresh();
}

function fillComponentTransform(){
  if(!$("compPosX")) return;

  const c=componentById(state.selectedComponentId);
  if(!c){
    $("compPosX").value=0;$("compPosY").value=0;$("compPosZ").value=0;
    $("compRotX").value=0;$("compRotY").value=0;$("compRotZ").value=0;
    $("compScale").value=1;
    return;
  }
  ensureComponentTransform(c);
  $("compPosX").value=c.transform.x||0;
  $("compPosY").value=c.transform.y||0;
  $("compPosZ").value=c.transform.z||0;
  $("compRotX").value=c.transform.rx||0;
  $("compRotY").value=c.transform.ry||0;
  $("compRotZ").value=c.transform.rz||0;
  $("compScale").value=c.transform.scale||1;
}

function applyComponentTransform(){
  const c=componentById(state.selectedComponentId);
  if(!c){
    alert("请先点击一个 Component 部件。");
    return;
  }
  const oldT=JSON.parse(JSON.stringify(ensureComponentTransform(c)));
  const newT={
    x:+$("compPosX").value||0,
    y:+$("compPosY").value||0,
    z:+$("compPosZ").value||0,
    rx:+$("compRotX").value||0,
    ry:+$("compRotY").value||0,
    rz:+$("compRotZ").value||0,
    scale:+$("compScale").value||1
  };
  const delta=transformDiff(oldT,newT);
  c.transform=newT;

  // v0.6.5：Component Transform 会同步作用到来源零件，这样视口中能立即看到部件整体移动
  c.part_ids.forEach(id=>{
    const p=partById(id);
    if(p) applyDeltaToTransform(p.transform,delta);
  });

  // 更新 component.mesh 为新的合并预览
  const parts=state.parts.filter(p=>c.part_ids.includes(p.part_id));
  c.mesh=buildComponentMeshFromParts(parts);
  c.stats={vertex_count:c.mesh.vertices.length,face_count:c.mesh.faces.length};

  log("应用部件 Transform："+c.name);
  refresh();
}

function selectComponentParts(){
  const c=componentById(state.selectedComponentId);
  if(!c){
    alert("请先点击一个 Component 部件。");
    return;
  }
  state.selectedPartIds=[...c.part_ids];
  state.fusionPartIds=[...c.part_ids];
  state.selectedPartId=c.part_ids[0]||null;
  log("已选中部件来源零件："+c.name);
  refresh();
}

function breakComponent(){
  const c=componentById(state.selectedComponentId);
  if(!c){
    alert("请先点击一个 Component 部件。");
    return;
  }
  c.part_ids.forEach(id=>{
    const p=partById(id);
    if(p && p.component_id===c.component_id) delete p.component_id;
  });
  state.components=state.components.filter(x=>x.component_id!==c.component_id);
  state.selectedComponentId=null;
  log("已拆散部件："+c.name);
  refresh();
}


function fillTransform(){
  const p=currentPart();
  if(!p){
    $("scriptEditor").value="";
    $("posX").value=0;
    $("posY").value=0;
    $("posZ").value=0;
    $("rotX").value=0;
    $("rotY").value=0;
    $("rotZ").value=0;
    $("scale").value=1;
    return;
  }

  // 关键修复：只要切换零件，就强制把该零件自己的 script 和 transform 写回 UI
  $("scriptEditor").value=p.script || "";
  $("posX").value=p.transform.x || 0;
  $("posY").value=p.transform.y || 0;
  $("posZ").value=p.transform.z || 0;
  $("rotX").value=p.transform.rx || 0;
  $("rotY").value=p.transform.ry || 0;
  $("rotZ").value=p.transform.rz || 0;
  $("scale").value=p.transform.scale || 1;
}

window.selectPart=(e,id)=>selectPartById(id, e && e.shiftKey);
function applyTransform(){
  let p=currentPart();
  if(!p){
    alert("请先在 Part 列表中选择一个零件。");
    return;
  }
  p.transform={
    x:+($("posX")?.value||0)||0,
    y:+($("posY")?.value||0)||0,
    z:+($("posZ")?.value||0)||0,
    rx:+($("rotX")?.value||0)||0,
    ry:+($("rotY")?.value||0)||0,
    rz:+($("rotZ")?.value||0)||0,
    scale:+($("scale")?.value||1)||1
  };
  log("已应用 Transform 到零件："+p.name);
  refresh();
}


window.selectPart=(e,id)=>{if(e.shiftKey){state.selectedPartIds.includes(id)?state.selectedPartIds=state.selectedPartIds.filter(x=>x!==id):state.selectedPartIds.push(id)}else{state.selectedPartId=id;state.selectedPartIds=[id]}refresh()}
function log(s){$("logBox").value="["+new Date().toLocaleTimeString()+"] "+s+"\\n"+$("logBox").value}

function safeTransform(t){
  return {
    x:(t&&Number.isFinite(+t.x))?+t.x:0,
    y:(t&&Number.isFinite(+t.y))?+t.y:0,
    z:(t&&Number.isFinite(+t.z))?+t.z:0,
    rx:(t&&Number.isFinite(+t.rx))?+t.rx:0,
    ry:(t&&Number.isFinite(+t.ry))?+t.ry:0,
    rz:(t&&Number.isFinite(+t.rz))?+t.rz:0,
    scale:(t&&Number.isFinite(+t.scale))?+t.scale:1
  };
}

function lerp(a,b,t){
  return a+(b-a)*t;
}

function lerpVec3(a,b,t){
  return [
    lerp(a[0]||0,b[0]||0,t),
    lerp(a[1]||0,b[1]||0,t),
    lerp(a[2]||0,b[2]||0,t)
  ];
}

function lerpTransform(a,b,t){
  a=safeTransform(a); b=safeTransform(b);
  return {
    x:lerp(a.x,b.x,t),
    y:lerp(a.y,b.y,t),
    z:lerp(a.z,b.z,t),
    rx:lerp(a.rx,b.rx,t),
    ry:lerp(a.ry,b.ry,t),
    rz:lerp(a.rz,b.rz,t),
    scale:lerp(a.scale,b.scale,t)
  };
}

function refreshStateDropdowns(){
  if(!$("fromStateSelect") || !$("toStateSelect")) return;

  const names=Object.keys(state.states);
  const opts=names.map(n=>`<option value="${n}">${n}</option>`).join("");
  if($("fromStateSelect")) $("fromStateSelect").innerHTML=opts;
  if($("toStateSelect")) $("toStateSelect").innerHTML=opts;
  if(names.includes("closed")) $("fromStateSelect").value="closed";
  if(names.includes("open")) $("toStateSelect").value="open";
}

function generateAnimationFromStates(){
  const fromName=$("fromStateSelect").value;
  const toName=$("toStateSelect").value;
  const fromState=state.states[fromName];
  const toState=state.states[toName];

  if(!fromState || !toState){
    alert("请先保存两个 State，例如 closed 和 open。");
    return;
  }

  const anim={
    animation_id:uid("ANIM"),
    name:$("animationName").value || "state_animation",
    from_state:fromName,
    to_state:toName,
    duration:+$("animationDuration").value || 1.5,
    tracks:[],
    created_at:new Date().toISOString()
  };

  state.parts.forEach(p=>{
    const a=fromState.transforms && fromState.transforms[p.part_id];
    const b=toState.transforms && toState.transforms[p.part_id];
    if(a && b){
      anim.tracks.push({
        target_type:"part",
        target_id:p.part_id,
        target_name:p.name,
        property:"transform",
        keyframes:[
          {time:0, transform:safeTransform(a), visible:true},
          {time:anim.duration, transform:safeTransform(b), visible:true}
        ]
      });
    }
  });

  state.components.forEach(c=>{
    const a=fromState.componentTransforms && fromState.componentTransforms[c.component_id];
    const b=toState.componentTransforms && toState.componentTransforms[c.component_id];
    if(a && b){
      anim.tracks.push({
        target_type:"component",
        target_id:c.component_id,
        target_name:c.name,
        property:"transform",
        keyframes:[
          {time:0, transform:safeTransform(a), visible:true},
          {time:anim.duration, transform:safeTransform(b), visible:true}
        ]
      });
    }
  });

  if(!anim.tracks.length){
    alert("这两个 State 没有可生成的 Transform 轨道。");
    return;
  }

  state.animations.push(anim);
  state.selectedAnimationId=anim.animation_id;
  $("animationInfo").textContent=`已生成动画：${anim.name}，轨道 ${anim.tracks.length} 条，时长 ${anim.duration}s。closed/open 已使用同步轴心规则。`;
  log("生成动画："+anim.name+" / tracks:"+anim.tracks.length);
  refresh();
}

function selectedAnimation(){
  return state.animations.find(a=>a.animation_id===state.selectedAnimationId) || state.animations[state.animations.length-1];
}

function applyAnimationAt(anim,t){
  if(!anim)return;
  t=clamp(t,0,1);
  anim.tracks.forEach(track=>{
    const a=track.keyframes[0].transform;
    const b=track.keyframes[1].transform;
    const cur=lerpTransform(a,b,t);

    if(track.target_type==="part"){
      const p=partById(track.target_id);
      if(p) p.transform=cur;
    }else if(track.target_type==="component"){
      const c=componentById(track.target_id);
      if(c){
        c.transform=cur;
        const parts=state.parts.filter(p=>c.part_ids.includes(p.part_id));
        c.mesh=buildComponentMeshFromParts(parts);
        c.stats={vertex_count:c.mesh.vertices.length,face_count:c.mesh.faces.length};
      }
    }
  });
  if($("timelineSlider")) $("timelineSlider").value=t;
}

function playAnimation(){
  const anim=selectedAnimation();
  if(!anim){
    alert("请先生成动画。");
    return;
  }
  state.isPlaying=true;
  state.playAnim=anim;
  state.playStartTime=performance.now();
  log("播放动画："+anim.name);
}

function stopAnimation(){
  state.isPlaying=false;
  if($("timelineSlider")) $("timelineSlider").value=0;
  const anim=selectedAnimation();
  if(anim) applyAnimationAt(anim,0);
  log("停止动画");
  refresh();
}

function updateAnimationPlayback(){
  if(!state.isPlaying || !state.playAnim)return;
  const anim=state.playAnim;
  const elapsed=(performance.now()-state.playStartTime)/1000;
  const t=clamp(elapsed/anim.duration,0,1);
  applyAnimationAt(anim,t);
  if(t>=1){
    state.isPlaying=false;
    log("动画播放完成："+anim.name);
  }
}

function renderAnimationList(){
  if(!$("animationList")) return;

  const box=$("animationList");
  if(!box)return;
  box.innerHTML="";
  state.animations.forEach(a=>{
    const card=document.createElement("div");
    card.className="card "+(state.selectedAnimationId===a.animation_id?"active":"");
    card.innerHTML=`
      <h3>${a.name}</h3>
      <p>${a.animation_id}</p>
      <p><span class="badge">${a.from_state} → ${a.to_state}</span><span class="badge">${a.duration}s</span><span class="badge">${a.tracks.length} tracks</span></p>
    `;
    card.addEventListener("click",()=>{
      state.selectedAnimationId=a.animation_id;
      $("animationInfo").textContent=`选中动画：${a.name}，${a.from_state} → ${a.to_state}`;
      refresh();
    });
    box.appendChild(card);
  });
}



function currentPartSafe(){
  return currentPart ? currentPart() : null;
}

function controlPointById(id){
  return state.controlPoints.find(cp=>cp.control_point_id===id);
}

function vecFromInputs(prefix){
  return {
    x:+$(prefix+"X").value||0,
    y:+$(prefix+"Y").value||0,
    z:+$(prefix+"Z").value||0
  };
}

function setInputsFromVec(prefix,v){
  $(prefix+"X").value=v.x||0;
  $(prefix+"Y").value=v.y||0;
  $(prefix+"Z").value=v.z||0;
}

function getSelectedControlPoint(){
  return controlPointById(state.selectedControlPointId) || state.controlPoints[0] || null;
}

function createControlPoint(){
  const p=currentPart();
  const name=$("cpName").value || "ControlPoint";
  const cp={
    control_point_id:uid("CP"),
    name,
    position:{x:p?(p.transform.x||0):0,y:p?(p.transform.y||0):0,z:p?(p.transform.z||0):0},
    bound_parts:[],
    path:{
      mode:$("cpPathMode").value || "linear_mid",
      start:vecFromInputs("cpStart"),
      mid:vecFromInputs("cpMid"),
      end:vecFromInputs("cpEnd"),
      duration:+$("cpDuration").value || 1.5
    }
  };
  if(p){
    cp.bound_parts.push({
      part_id:p.part_id,
      offset:{
        x:(p.transform.x||0)-cp.position.x,
        y:(p.transform.y||0)-cp.position.y,
        z:(p.transform.z||0)-cp.position.z
      },
      base_transform:JSON.parse(JSON.stringify(p.transform||{}))
    });
  }
  state.controlPoints.push(cp);
  state.selectedControlPointId=cp.control_point_id;
  log("创建控制点："+cp.name+" / 绑定零件："+(p?p.name:"无"));
  refresh();
}

function bindCurrentPartToControlPoint(){
  const cp=getSelectedControlPoint();
  const p=currentPart();
  if(!cp || !p){
    alert("请先选择控制点和当前零件。");
    return;
  }
  const exists=cp.bound_parts.find(x=>x.part_id===p.part_id);
  if(exists){
    alert("这个零件已经绑定到该控制点。");
    return;
  }
  cp.bound_parts.push({
    part_id:p.part_id,
    offset:{
      x:(p.transform.x||0)-(cp.position.x||0),
      y:(p.transform.y||0)-(cp.position.y||0),
      z:(p.transform.z||0)-(cp.position.z||0)
    },
    base_transform:JSON.parse(JSON.stringify(p.transform||{}))
  });
  log("绑定零件到控制点："+p.name+" → "+cp.name);
  refresh();
}

function saveControlPointPath(){
  const cp=getSelectedControlPoint();
  if(!cp){
    alert("请先创建或选择控制点。");
    return;
  }
  cp.path={
    mode:$("cpPathMode").value || "linear_mid",
    start:vecFromInputs("cpStart"),
    mid:vecFromInputs("cpMid"),
    end:vecFromInputs("cpEnd"),
    duration:+$("cpDuration").value || 1.5
  };
  state.cpPlayDuration=cp.path.duration;
  log("保存控制点路径："+cp.name);
  refresh();
}

function lerpVec(a,b,t){
  return {x:lerp(a.x||0,b.x||0,t),y:lerp(a.y||0,b.y||0,t),z:lerp(a.z||0,b.z||0,t)};
}

function pointOnControlPath(path,t){
  t=clamp(t,0,1);
  if(!path) return {x:0,y:0,z:0};
  if(path.mode==="direct"){
    return lerpVec(path.start,path.end,t);
  }
  // 分段直线：Start -> Mid -> End。不会绕圈，不会自动生成弧线。
  if(t<0.5){
    return lerpVec(path.start,path.mid,t/0.5);
  }else{
    return lerpVec(path.mid,path.end,(t-0.5)/0.5);
  }
}

function applyControlPointAt(cp,t){
  const pos=pointOnControlPath(cp.path,t);
  const old=cp.position || cp.path.start || {x:0,y:0,z:0};
  cp.position=pos;
  cp.bound_parts.forEach(bind=>{
    const p=partById(bind.part_id);
    if(!p)return;
    p.transform.x=pos.x+(bind.offset.x||0);
    p.transform.y=pos.y+(bind.offset.y||0);
    p.transform.z=pos.z+(bind.offset.z||0);
  });
}

function previewControlPointPath(){
  const cp=getSelectedControlPoint();
  if(!cp){
    alert("请先创建或选择控制点。");
    return;
  }
  saveControlPointPath();
  applyControlPointAt(cp,1);
  log("已预览控制点路径终点："+cp.name);
  refresh();
}

function playControlPointAnimation(){
  if(!state.controlPoints.length){
    alert("请先创建控制点并保存路径。");
    return;
  }
  saveControlPointPath();
  state.cpPlaying=true;
  state.cpPlayStartTime=performance.now();
  const cp=getSelectedControlPoint();
  state.cpPlayDuration=(cp&&cp.path&&cp.path.duration)||1.5;
  log("播放控制点动画。控制点数量："+state.controlPoints.length);
}

function stopControlPointAnimation(){
  state.cpPlaying=false;
  log("停止控制点动画");
  refresh();
}

function updateControlPointPlayback(){
  if(!state.cpPlaying)return;
  const elapsed=(performance.now()-state.cpPlayStartTime)/1000;
  const duration=state.cpPlayDuration||1.5;
  const t=clamp(elapsed/duration,0,1);
  state.controlPoints.forEach(cp=>applyControlPointAt(cp,t));
  if(t>=1){
    state.cpPlaying=false;
    log("控制点动画播放完成");
  }
}

function renderControlPointList(){
  if(!$("controlPointList")) return;

  const box=$("controlPointList");
  if(!box)return;
  box.innerHTML="";
  if($("controlPointSelect")){
    $("controlPointSelect").innerHTML=state.controlPoints.map(cp=>`<option value="${cp.control_point_id}">${cp.name}</option>`).join("");
    if(state.selectedControlPointId)$("controlPointSelect").value=state.selectedControlPointId;
  }
  state.controlPoints.forEach(cp=>{
    const card=document.createElement("div");
    card.className="card "+(state.selectedControlPointId===cp.control_point_id?"active":"");
    card.innerHTML=`
      <h3>${cp.name}</h3>
      <p>${cp.control_point_id}</p>
      <p><span class="badge">${cp.bound_parts.length} 个绑定零件</span><span class="badge">${cp.path?.mode||"linear"}</span></p>
      <p>Start (${cp.path?.start?.x??0}, ${cp.path?.start?.y??0}, ${cp.path?.start?.z??0}) → End (${cp.path?.end?.x??0}, ${cp.path?.end?.y??0}, ${cp.path?.end?.z??0})</p>
    `;
    card.addEventListener("click",()=>{
      state.selectedControlPointId=cp.control_point_id;
      setInputsFromVec("cpStart",cp.path.start||{x:0,y:0,z:0});
      setInputsFromVec("cpMid",cp.path.mid||{x:0,y:0,z:0});
      setInputsFromVec("cpEnd",cp.path.end||{x:0,y:0,z:0});
      $("cpDuration").value=cp.path.duration||1.5;
      $("cpPathMode").value=cp.path.mode||"linear_mid";
      refresh();
    });
    box.appendChild(card);
  });
}



function findAnimTarget(id){
  if(Array.isArray(id)) return id.map(findAnimTarget).filter(Boolean);
  const raw=String(id||"").trim();
  const resolved=typeof resolvePartIdForWas==="function" ? resolvePartIdForWas(raw) : raw;

  const p=partById ? partById(resolved) : null;
  if(p) return p;

  const pName=state.parts.find(x=>x.name===raw || normalizeNameKey(x.name)===normalizeNameKey(raw));
  if(pName) return pName;

  const c=componentById ? componentById(resolved) : null;
  if(c) return c;

  const cName=state.components.find(x=>x.name===raw || normalizeNameKey(x.name)===normalizeNameKey(raw));
  if(cName) return cName;

  const cp=state.controlPoints ? state.controlPoints.find(x=>x.control_point_id===resolved || x.name===raw || normalizeNameKey(x.name)===normalizeNameKey(raw)) : null;
  if(cp) return cp;

  if(state.states && state.states[raw]) return state.states[raw];
  return null;
}


function vec3FromArray(arr, fallback=[0,0,0]){
  if(!Array.isArray(arr)) arr=fallback;
  return [
    Number.isFinite(+arr[0]) ? +arr[0] : fallback[0],
    Number.isFinite(+arr[1]) ? +arr[1] : fallback[1],
    Number.isFinite(+arr[2]) ? +arr[2] : fallback[2]
  ];
}

function transformFromJson(obj){
  obj=obj||{};
  const pos=vec3FromArray(obj.position,[0,0,0]);
  const rot=vec3FromArray(obj.rotation,[0,0,0]);
  const sc=vec3FromArray(obj.scale,[1,1,1]);
  return {
    x:pos[0], y:pos[1], z:pos[2],
    rx:rot[0], ry:rot[1], rz:rot[2],
    // 当前系统 transform 只有统一 scale，这里取 xyz 平均值，后续可升级为非均匀缩放
    scale:(sc[0]+sc[1]+sc[2])/3
  };
}

function transformToJson(t){
  t=safeTransform(t);
  return {
    position:[t.x,t.y,t.z],
    rotation:[t.rx,t.ry,t.rz],
    scale:[t.scale,t.scale,t.scale]
  };
}

function easingJson(type,t){
  t=clamp(t,0,1);
  if(type==="easeOutQuad") return 1-(1-t)*(1-t);
  if(type==="easeOutCubic") return 1-Math.pow(1-t,3);
  if(type==="easeOutBack"){
    const c1=1.70158;
    const c3=c1+1;
    return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);
  }
  if(type==="easeInOutQuad") return t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  return t;
}

function applyTransformToTarget(target, tr){
  if(!target) return;
  if(target.part_id){
    target.transform=safeTransform(tr);
  }else if(target.component_id){
    const oldT=JSON.parse(JSON.stringify(ensureComponentTransform(target)));
    const newT=safeTransform(tr);
    const delta=transformDiff(oldT,newT);
    target.transform=newT;
    target.part_ids.forEach(id=>{
      const p=partById(id);
      if(p) applyDeltaToTransform(p.transform,delta);
    });
    const parts=state.parts.filter(p=>target.part_ids.includes(p.part_id));
    target.mesh=buildComponentMeshFromParts(parts);
    target.stats={vertex_count:target.mesh.vertices.length,face_count:target.mesh.faces.length};
  }
}

function executeJsonInstantAction(event){
  const targets=Array.isArray(event.target)?event.target.map(findAnimTarget).filter(Boolean):[findAnimTarget(event.target)].filter(Boolean);
  targets.forEach(target=>{
    if(!target) return;

    if(event.action==="GLOW" || event.action==="CORE_GLOW" || event.action==="ENERGY_RAIL_ON" || event.action==="TIP_EMISSION_ON"){
      target.vfx={
        type:event.action,
        color:event.color || "blue_violet",
        intensity:Number.isFinite(+event.intensity)?+event.intensity:1
      };
      // WebGL 原型里先用 color/intensity 数据保存，后续 Unity 再转发光材质/粒子。
    }

    if(event.action==="FORM_LOCK"){
      state.current_form=event.target;
      log("FORM_LOCK："+event.target);
    }
  });
}

function executeJsonContinuousAction(event,localT){
  const k=easingJson(event.easing||"linear",localT);
  const targets=Array.isArray(event.target)?event.target.map(findAnimTarget).filter(Boolean):[findAnimTarget(event.target)].filter(Boolean);

  targets.forEach(target=>{
    if(!target) return;

    if(event.action==="TRANSFORM" || event.action==="MOVE_SCALE" || event.action==="MOVE_ROTATE_SCALE" || event.action==="ROTATE"){
      let from=event.from ? transformFromJson(event.from) : safeTransform(target.transform);
      let to=event.to ? transformFromJson(event.to) : safeTransform(target.transform);

      // 兼容 ROTATE 单独写法
      if(event.action==="ROTATE" && event.rotation){
        from=safeTransform(target.transform);
        const r=vec3FromArray(event.rotation,[0,0,0]);
        to={...from,rx:r[0],ry:r[1],rz:r[2]};
      }

      // 兼容 MOVE_SCALE 中 from/to 只有 position/scale 没有 rotation
      const cur=lerpTransform(from,to,k);
      applyTransformToTarget(target,cur);
    }

    if(event.action==="MICRO_RECOIL"){
      const axis=event.axis||"z";
      const dist=Number.isFinite(+event.distance)?+event.distance:0;
      const recoil=Math.sin(k*Math.PI)*dist;
      const baseKey=event.target+"__recoil_base";
      if(!state.jsonBaseTransforms[baseKey]) state.jsonBaseTransforms[baseKey]=JSON.parse(JSON.stringify(safeTransform(target.transform)));
      const base=JSON.parse(JSON.stringify(state.jsonBaseTransforms[baseKey]));
      if(axis==="x") base.x+=recoil;
      if(axis==="y") base.y+=recoil;
      if(axis==="z") base.z+=recoil;
      applyTransformToTarget(target,base);
      if(k>=1) delete state.jsonBaseTransforms[baseKey];
    }

    if(event.action==="MOVE_CONTROL_POINT"){
      const cp=target;
      if(!cp || !cp.control_point_id) return;
      const from=event.from && event.from.position ? vec3FromArray(event.from.position,[cp.position?.x||0,cp.position?.y||0,cp.position?.z||0]) : [cp.position?.x||0,cp.position?.y||0,cp.position?.z||0];
      const to=event.to && event.to.position ? vec3FromArray(event.to.position,from) : from;
      const p=lerpVec3(from,to,k);
      cp.position={x:p[0],y:p[1],z:p[2]};
      if(typeof applyControlPointAt==="function"){
        // 这里不用路径函数，直接按 JSON 当前点更新绑定零件
        cp.bound_parts.forEach(bind=>{
          const part=partById(bind.part_id);
          if(!part)return;
          part.transform.x=cp.position.x+(bind.offset.x||0);
          part.transform.y=cp.position.y+(bind.offset.y||0);
          part.transform.z=cp.position.z+(bind.offset.z||0);
        });
      }
    }
  });
}

function parseJsonClipFromEditor(){
  const text=$("jsonClipEditor").value.trim();
  if(!text) throw new Error("JSON 编辑器为空。");
  const clip=JSON.parse(text);
  if(!clip.timeline || !Array.isArray(clip.timeline)) throw new Error("缺少 timeline 数组。");
  if(!Number.isFinite(+clip.duration)) throw new Error("缺少 duration。");
  if(!clip.clip_id) clip.clip_id=uid("JSONANIM");
  if(!clip.name) clip.name="JSON_ANIMATION_CLIP";
  return clip;
}

function validateJsonClip(){
  if(!$("jsonClipEditor")) return state.compiledWasClip || null;

  try{
    const clip=parseJsonClipFromEditor();
    $("jsonClipInfo").textContent=`JSON 正常：${clip.name} / ${clip.timeline.length} actions / ${clip.duration}s`;
    renderJsonActionList(clip);
    return clip;
  }catch(e){
    $("jsonClipInfo").textContent="JSON 错误："+e.message;
    log("JSON 错误："+e.message);
    return null;
  }
}

function playJsonClip(){
  const editor=$("jsonClipEditor");
  if(!editor){
    const clip=state.compiledWasClip || state.jsonClipActive;
    if(!clip){
      alert("当前版本不再使用直接 JSON 手写入口，请先在 WAS 区编译动画。");
      return;
    }
    playClipObjectDirect(clip);
    return;
  }

  const clip=validateJsonClip();
  if(!clip)return;
  state.jsonClipActive=JSON.parse(JSON.stringify(clip));
  state.jsonClipPlaying=true;
  state.jsonClipStartTime=performance.now();
  state.jsonStartedActions=[];
  state.jsonBaseTransforms={};
  state.selectedJsonClipId=clip.clip_id;

  if(!state.jsonClips) state.jsonClips=[];
  const existing=state.jsonClips.findIndex(c=>c.clip_id===clip.clip_id);
  if(existing>=0) state.jsonClips[existing]=clip;
  else state.jsonClips.push(clip);

  log("播放 JSON 动画："+clip.name);
}


function stopJsonClip(){
  state.jsonClipPlaying=false;
  state.jsonClipActive=null;
  state.jsonStartedActions=[];
  state.jsonBaseTransforms={};
  const slider=$("jsonTimelineSlider");
  if(slider) slider.value=0;
  log("停止 WAS/Clip 动画");
}


function updateJsonClipPlayback(){
  if(!state.jsonClipPlaying || !state.jsonClipActive)return;
  const clip=state.jsonClipActive;
  const t=(performance.now()-state.jsonClipStartTime)/1000;
  const normalized=clamp(t/(clip.duration||1),0,1);
  const jsonSlider=$("jsonTimelineSlider"); if(jsonSlider) jsonSlider.value=normalized;

  clip.timeline.forEach((event,idx)=>{
    if(t<event.time) return;

    if(event.duration){
      const localT=clamp((t-event.time)/(event.duration||1),0,1);
      executeJsonContinuousAction(event,localT);
    }else{
      if(!state.jsonStartedActions.includes(idx)){
        executeJsonInstantAction(event);
        state.jsonStartedActions.push(idx);
      }
    }
  });

  if(t>=clip.duration){
    state.jsonClipPlaying=false;
    log("JSON 动画播放完成："+clip.name);
  }
}

function scrubJsonClip(value){
  const clip=validateJsonClip();
  if(!clip)return;
  const t=(+value||0)*(clip.duration||1);
  clip.timeline.forEach(event=>{
    if(t<event.time)return;
    if(event.duration){
      const localT=clamp((t-event.time)/(event.duration||1),0,1);
      executeJsonContinuousAction(event,localT);
    }else{
      executeJsonInstantAction(event);
    }
  });
  refresh();
}

function renderJsonActionList(clip){
  if(!$("jsonActionList")) return;

  const box=$("jsonActionList");
  if(!box || !clip)return;
  box.innerHTML="";
  clip.timeline.forEach((a,i)=>{
    const card=document.createElement("div");
    card.className="card";
    card.innerHTML=`
      <h3>${i}. ${a.action}</h3>
      <p>time=${a.time} ${a.duration?("duration="+a.duration):""}</p>
      <p>target=${Array.isArray(a.target)?a.target.join(", "):a.target}</p>
    `;
    box.appendChild(card);
  });
}

function loadJsonClipExample(){
  const example={
    clip_id:"ANIM-JSON-001",
    name:"JSON_DIRECT_PART_TEST",
    duration:1.2,
    timeline:[
      {
        time:0.0,
        action:"GLOW",
        target:state.parts[0]?.part_id || "PART-001",
        color:"blue_violet",
        intensity:0.6
      },
      {
        time:0.1,
        action:"TRANSFORM",
        target:state.parts[0]?.part_id || "PART-001",
        from:{position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]},
        to:{position:[0,0.45,0.35],rotation:[0,0,90],scale:[1.15,1.15,1.15]},
        duration:0.65,
        easing:"easeOutCubic"
      },
      {
        time:0.85,
        action:"MICRO_RECOIL",
        target:state.parts[0]?.part_id || "PART-001",
        axis:"z",
        distance:-0.05,
        duration:0.18,
        easing:"easeOutQuad"
      },
      {
        time:1.2,
        action:"FORM_LOCK",
        target:"STATE-JSON-DEMO"
      }
    ]
  };
  $("jsonClipEditor").value=JSON.stringify(example,null,2);
  if($("jsonClipEditor")) validateJsonClip();
}



function parseWasValue(v){
  if(v===undefined) return true;
  if(/^\[.*\]$/.test(v)){
    try{return JSON.parse(v.replace(/'/g,'"'))}catch(e){return v}
  }
  if(v.includes(",")) return v.split(",").map(x=>x.trim()).filter(Boolean);
  if(!isNaN(Number(v))) return Number(v);
  return v;
}

function parseWasLine(line){
  line=line.trim();
  if(!line || line.startsWith("#") || line.startsWith("//")) return null;
  const parts=line.split(/\s+/);
  const op=parts[0].toUpperCase();
  const args={};
  parts.slice(1).forEach(p=>{
    const eq=p.indexOf("=");
    if(eq<0) return;
    const k=p.slice(0,eq);
    const v=p.slice(eq+1);
    args[k]=parseWasValue(v);
  });
  return {op,args,raw:line};
}

function parseWasScript(){
  const text=$("wasScriptEditor").value || "";
  const lines=text.split(/\r?\n/);
  const commands=[];
  const errors=[];
  lines.forEach((line,i)=>{
    try{
      const cmd=parseWasLine(line);
      if(cmd) commands.push(cmd);
    }catch(e){
      errors.push(`Line ${i+1}: ${e.message}`);
    }
  });
  if(errors.length){
    $("wasInfo").textContent="脚本解析错误："+errors.join(" / ");
    return null;
  }
  $("wasInfo").textContent=`脚本解析成功：${commands.length} 条指令`;
  return commands;
}


function normalizeNameKey(s){
  return String(s||"").trim().toLowerCase().replace(/\s+/g,"_");
}

function resolvePartIdForWas(token){
  if(!token) return token;
  const raw=String(token).trim();

  // 1. exact part_id
  const byId=state.parts.find(p=>p.part_id===raw);
  if(byId) return byId.part_id;

  // 2. exact name
  const byName=state.parts.find(p=>p.name===raw);
  if(byName) return byName.part_id;

  // 3. normalized name: ASTRAL_LANCE_TIP == Astral Lance Tip == astral_lance_tip
  const key=normalizeNameKey(raw);
  const byNorm=state.parts.find(p=>normalizeNameKey(p.name)===key);
  if(byNorm) return byNorm.part_id;

  // 4. component exact id/name
  const cById=state.components.find(c=>c.component_id===raw);
  if(cById) return cById.component_id;
  const cByName=state.components.find(c=>c.name===raw || normalizeNameKey(c.name)===key);
  if(cByName) return cByName.component_id;

  // 5. control point exact id/name
  const cpById=(state.controlPoints||[]).find(cp=>cp.control_point_id===raw);
  if(cpById) return cpById.control_point_id;
  const cpByName=(state.controlPoints||[]).find(cp=>cp.name===raw || normalizeNameKey(cp.name)===key);
  if(cpByName) return cpByName.control_point_id;

  return raw;
}


function expandWasTargets(target, groups){
  if(!target) return [];
  let arr=[];
  if(Array.isArray(target)) arr=target;
  else if(groups[target]) arr=groups[target];
  else if(String(target).includes(",")) arr=String(target).split(",").map(x=>x.trim()).filter(Boolean);
  else arr=[target];

  return arr.map(resolvePartIdForWas).filter(Boolean);
}


function axisDistanceToVec(axis,distance){
  const v=[0,0,0];
  if(axis==="x") v[0]=distance;
  else if(axis==="y") v[1]=distance;
  else v[2]=distance;
  return v;
}

function getTargetCurrentTransformForWas(id){
  const target=findAnimTarget(id);
  if(!target) return {position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]};
  return transformToJson(target.transform || {x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:1});
}

function makeTransformEvent({time,target,from,to,duration,easing}){
  return {
    time:Number(time)||0,
    action:"TRANSFORM",
    target,
    from,
    to,
    duration:Number(duration)||0.2,
    easing:easing||"easeOutCubic"
  };
}


function setCompiledClipPreview(clip){
  const preview=$("compiledJsonPreview");
  if(preview) preview.value=JSON.stringify(clip,null,2);

  const editor=$("jsonClipEditor");
  if(editor){
    editor.value=JSON.stringify(clip,null,2);
    if(typeof validateJsonClip==="function") validateJsonClip();
  }
}


function compileWasToJson(){
  const commands=parseWasScript();
  if(!commands) return null;

  const groups={};
  const parents={};
  let clip={
    clip_id:"ANIM-WAS-"+Date.now().toString(36).toUpperCase(),
    name:"WAS_COMPILED_ANIMATION",
    version:"1.1",
    duration:1.0,
    from_state:"",
    to_state:"",
    timeline:[]
  };

  commands.forEach(cmd=>{
    const a=cmd.args;
    if(cmd.op==="CLIP"){
      clip.clip_id=a.id || clip.clip_id;
      clip.name=a.name || clip.name;
      clip.duration=Number(a.duration)||clip.duration;
      clip.from_state=a.from || "";
      clip.to_state=a.to || "";
    }

    if(cmd.op==="GROUP"){
      const name=a.name;
      const parts=Array.isArray(a.parts)?a.parts:(String(a.parts||"").split(",").map(x=>x.trim()).filter(Boolean));
      if(name) groups[name]=parts.map(resolvePartIdForWas);
    }

    if(cmd.op==="PARENT"){
      if(a.child && a.parent) parents[a.child]=a.parent;
    }

    if(cmd.op==="MOVE"){
      const targets=expandWasTargets(a.target,groups);
      targets.forEach(t=>{
        const cur=getTargetCurrentTransformForWas(t);
        const from={...cur, position:Array.isArray(a.from)?a.from:cur.position};
        const to={...cur, position:Array.isArray(a.to)?a.to:cur.position};
        clip.timeline.push(makeTransformEvent({
          time:a.start ?? a.time ?? 0,
          target:t,
          from,
          to,
          duration:a.duration ?? 0.2,
          easing:a.ease || a.easing || "easeOutCubic"
        }));
      });
    }

    if(cmd.op==="ROTATE"){
      const targets=expandWasTargets(a.target,groups);
      const axis=a.axis||"z";
      targets.forEach(t=>{
        const cur=getTargetCurrentTransformForWas(t);
        const from={...cur};
        const to=JSON.parse(JSON.stringify(cur));
        const angle=Number(a.angle)||0;
        if(axis==="x") to.rotation[0]+=angle;
        else if(axis==="y") to.rotation[1]+=angle;
        else to.rotation[2]+=angle;
        clip.timeline.push(makeTransformEvent({
          time:a.start ?? a.time ?? 0,
          target:t,
          from,
          to,
          duration:a.duration ?? 0.2,
          easing:a.ease || a.easing || "easeOutCubic"
        }));
      });
    }

    if(cmd.op==="SCALE"){
      const targets=expandWasTargets(a.target,groups);
      targets.forEach(t=>{
        const cur=getTargetCurrentTransformForWas(t);
        const from={...cur, scale:Array.isArray(a.from)?a.from:cur.scale};
        const to={...cur, scale:Array.isArray(a.to)?a.to:cur.scale};
        clip.timeline.push(makeTransformEvent({
          time:a.start ?? a.time ?? 0,
          target:t,
          from,
          to,
          duration:a.duration ?? 0.2,
          easing:a.ease || a.easing || "easeOutCubic"
        }));
      });
    }

    if(cmd.op==="SLIDE"){
      const targets=expandWasTargets(a.target,groups);
      const vec=axisDistanceToVec(a.axis||"z",Number(a.distance)||0);
      targets.forEach(t=>{
        const cur=getTargetCurrentTransformForWas(t);
        const from=JSON.parse(JSON.stringify(cur));
        const to=JSON.parse(JSON.stringify(cur));
        to.position=[cur.position[0]+vec[0],cur.position[1]+vec[1],cur.position[2]+vec[2]];
        clip.timeline.push(makeTransformEvent({
          time:a.start ?? a.time ?? 0,
          target:t,
          from,
          to,
          duration:a.duration ?? 0.2,
          easing:a.ease || a.easing || "easeOutCubic"
        }));
      });
    }

    if(cmd.op==="GLOW"){
      expandWasTargets(a.target,groups).forEach(t=>{
        clip.timeline.push({
          time:Number(a.time ?? a.start ?? 0),
          action:a.action || "GLOW",
          target:t,
          color:a.color || "blue_violet",
          intensity:Number(a.intensity ?? 1)
        });
      });
    }


    if(cmd.op==="ENERGY_RAIL" || cmd.op==="ENERGY_RAIL_ON"){
      expandWasTargets(a.target,groups).forEach(t=>{
        clip.timeline.push({
          time:Number(a.time ?? a.start ?? 0),
          action:"ENERGY_RAIL_ON",
          target:t,
          color:a.color || "blue_violet",
          intensity:Number(a.intensity ?? 1)
        });
      });
    }

    if(cmd.op==="RECOIL"){
      expandWasTargets(a.target,groups).forEach(t=>{
        clip.timeline.push({
          time:Number(a.start ?? a.time ?? 0),
          action:"MICRO_RECOIL",
          target:t,
          axis:a.axis || "z",
          distance:Number(a.distance ?? -0.03),
          duration:Number(a.duration ?? 0.08),
          easing:a.ease || a.easing || "easeOutQuad"
        });
      });
    }

    if(cmd.op==="MOVE_CP" || cmd.op==="MOVE_CONTROL_POINT"){
      clip.timeline.push({
        time:Number(a.start ?? a.time ?? 0),
        action:"MOVE_CONTROL_POINT",
        target:a.target,
        from:{position:Array.isArray(a.from)?a.from:[0,0,0]},
        to:{position:Array.isArray(a.to)?a.to:[0,0,0]},
        duration:Number(a.duration ?? 0.2),
        easing:a.ease || a.easing || "easeOutQuad"
      });
    }

    if(cmd.op==="FORM_LOCK"){
      clip.timeline.push({
        time:Number(a.time ?? clip.duration),
        action:"FORM_LOCK",
        target:a.state || a.target || clip.to_state
      });
    }
  });

  const unresolvedTargets=[];
  clip.timeline.forEach(ev=>{
    const targets=Array.isArray(ev.target)?ev.target:[ev.target];
    targets.forEach(t=>{
      if(!findAnimTarget(t) && !String(t||"").startsWith("STATE-")) unresolvedTargets.push(t);
    });
  });
  if(unresolvedTargets.length){
    $("wasInfo").textContent=`编译完成，但有目标未找到：${[...new Set(unresolvedTargets)].join(", ")}。请检查零件名称或 ID。`;
  }

  clip.timeline.sort((x,y)=>(x.time||0)-(y.time||0));
  state.compiledWasClip=clip;
  state.wasGroups=groups;
  state.wasParents=parents;

  setCompiledClipPreview(clip);
  $("wasInfo").textContent=`编译成功：${clip.timeline.length} 个底层动作，可直接播放或导出 Clip JSON`;
  return clip;
}


function playClipObjectDirect(clip){
  if(!clip) return;
  state.jsonClipActive=JSON.parse(JSON.stringify(clip));
  state.jsonClipPlaying=true;
  state.jsonClipStartTime=performance.now();
  state.jsonStartedActions=[];
  state.jsonBaseTransforms={};
  state.selectedJsonClipId=clip.clip_id;
  const existing=state.jsonClips.findIndex(c=>c.clip_id===clip.clip_id);
  if(existing>=0) state.jsonClips[existing]=clip;
  else state.jsonClips.push(clip);
  log("播放 WAS 编译动画："+clip.name);
}

function playCompiledWasJson(){
  const clip=state.compiledWasClip || compileWasToJson();
  if(!clip){
    alert("请先编译 WAS 动画脚本。");
    return;
  }
  setCompiledClipPreview(clip);
  playClipObjectDirect(clip);
}


function stopCompiledWasJson(){
  stopJsonClip();
}


function loadWasExample(){
  const p0=state.parts[0]?.part_id || "PART-001";
  const p1=state.parts[1]?.part_id || p0;
  const p2=state.parts[2]?.part_id || p0;
  const example=`CLIP id=ANIM-WAS-001 name=TRANSFORM_SEALED_TO_ASTRAL_LANCE duration=0.90 from=STATE-00-SEALED to=STATE-02-LANCE

# 先把多个零件定义成一个组，避免上面动了下面不动
GROUP name=LANCE_HEAD parts=${p0},${p1},${p2}

# 发光类动作
GLOW target=LANCE_HEAD color=blue_violet intensity=0.45 time=0.00

# 组整体前移：组内每个 Part 都会生成对应 JSON 动作
MOVE target=LANCE_HEAD from=[0,0,0] to=[0,0,0.55] start=0.08 duration=0.30 ease=easeOutBack

# 组整体旋转
ROTATE target=LANCE_HEAD axis=z angle=120 start=0.12 duration=0.24 ease=easeOutCubic

# 单独滑出一个尖端/前端零件
SLIDE target=${p0} axis=z distance=0.25 start=0.42 duration=0.18 ease=easeOutQuad

# 机械回弹，避免动画僵硬
RECOIL target=${p0} axis=z distance=-0.035 start=0.68 duration=0.08 ease=easeOutQuad

FORM_LOCK state=STATE-02-LANCE time=0.90`;
  $("wasScriptEditor").value=example;
  $("wasInfo").textContent="已载入 WAS 动画脚本示例。";
}

function exportCompiledWasJson(){
  const clip=state.compiledWasClip || compileWasToJson();
  if(!clip)return;
  download("compiled_animation_clip.json",clip);
}


function exportProject(){return{format:"WFS_SUPER_WEAPON_PROJECT",version:"1.1",project_id:state.project_id,name:state.name,parts:state.parts,components:state.components,states:state.states,animations:state.animations,controlPoints:state.controlPoints,jsonClips:state.jsonClips,compiledWasClip:state.compiledWasClip,wasGroups:state.wasGroups,wasParents:state.wasParents,fusionPartIds:state.fusionPartIds}}
function exportWfsm(){return{HEADER:{magic:"WFSM_SUPER",version:"0.7-json"},META:{project_id:state.project_id,name:state.name},OBJECTS:state.parts.map(p=>({objectId:p.part_id,type:"PART",name:p.name,transform:p.transform,geometry:p.part_id+"_geo"})).concat(state.components.map(c=>({objectId:c.component_id,type:"COMPONENT",partIds:c.part_ids,transform:c.transform}))),GEOMETRY:state.parts.map(p=>({id:p.part_id+"_geo",mesh:p.mesh,script:p.script,commands:p.commands})),PARAMS:{components:state.components,states:state.states,animations:state.animations,controlPoints:state.controlPoints,jsonClips:state.jsonClips,compiledWasClip:state.compiledWasClip,wasGroups:state.wasGroups,wasParents:state.wasParents},SECURITYFOOTER:{enabled:false}}}
function download(name,data){let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}

const umbrellaScripts={
axis:`CREATE_CYLINDER radius=0.055 height=1.45 segments=36
ADD_RING position=-0.55 width=0.05 radius_add=0.025
ADD_RING position=0.00 width=0.04 radius_add=0.018
ADD_RING position=0.55 width=0.05 radius_add=0.025`,
rib:`CREATE_BOX width=0.035 height=0.025 depth=0.78
TAPER top=0.55 bottom=1.0
BEND axis=x angle=16`,
panel:`CREATE_PLANE width=0.28 depth=0.42
TAPER top=0.4 bottom=1.0
BEND axis=x angle=24`,
tip:`CREATE_CYLINDER radius=0.08 height=0.42 segments=6
TAPER top=0.08 bottom=1.0
TWIST angle=12
ADD_RING position=-0.16 width=0.04 radius_add=0.025`,
handle:`CREATE_CYLINDER radius=0.075 height=0.55 segments=28
ADD_RING position=-0.20 width=0.035 radius_add=0.018
ADD_RING position=0.20 width=0.035 radius_add=0.018`
};
function loadUmbrellaExample(){state.parts=[];state.components=[];state.states={};state.fusionPartIds=[];let a=newPart("中轴",umbrellaScripts.axis);runCurrent();a.transform.z=0;let h=newPart("握把",umbrellaScripts.handle);runCurrent();h.transform.z=-1.02;let t=newPart("前端枪尖",umbrellaScripts.tip);runCurrent();t.transform.z=.95;let r=newPart("伞骨",umbrellaScripts.rib);runCurrent();r.transform.z=.1;r.transform.y=.25;state.selectedPartId=r.part_id;radialArrayPart();let p=newPart("伞面片",umbrellaScripts.panel);runCurrent();p.transform.z=.12;p.transform.y=.42;p.transform.scale=1.0;state.selectedPartId=p.part_id;$("radialCount").value=12;$("radialRadius").value=.55;radialArrayPart();state.selectedPartId=a.part_id;state.selectedPartIds=[a.part_id];log("已载入机关伞结构示例");createUmbrellaDefaultStates();refresh()}



function getRadialInfo(p){
  const x=p.transform.x||0;
  const y=p.transform.y||0;
  let angle=Math.atan2(y,x);
  if(!Number.isFinite(angle)) angle=0;
  const radius=Math.hypot(x,y);
  return {angle,radius};
}

function polarTransform(angle,radius,z,extra={}){
  return {
    x:Math.cos(angle)*radius,
    y:Math.sin(angle)*radius,
    z:z||0,
    rx:extra.rx||0,
    ry:extra.ry||0,
    rz:(angle*180/Math.PI)+(extra.rzOffset||0),
    scale:extra.scale||1
  };
}

function isRibPart(p){
  return p.name.includes("伞骨") || p.name.toLowerCase().includes("rib") || (p.name.includes("Radial") && !p.name.includes("伞面"));
}

function isPanelPart(p){
  return p.name.includes("伞面") || p.name.includes("伞面片") || p.name.toLowerCase().includes("panel");
}

function isTipOrAxisPart(p){
  return p.name.includes("中轴") || p.name.includes("枪尖") || p.name.includes("握把") || p.name.includes("锁定");
}

function createSynchronizedUmbrellaStates(){
  if(!state.parts.length){
    alert("请先载入机关伞示例或创建零件。");
    return;
  }

  const closed={name:"closed",transforms:{},componentTransforms:{}};
  const open={name:"open",transforms:{},componentTransforms:{}};

  state.parts.forEach(p=>{
    const base=JSON.parse(JSON.stringify(p.transform||{x:0,y:0,z:0,rx:0,ry:0,rz:0,scale:1}));
    const info=getRadialInfo(p);
    let angle=info.angle;

    if(isTipOrAxisPart(p)){
      closed.transforms[p.part_id]=safeTransform(base);
      open.transforms[p.part_id]=safeTransform(base);
      return;
    }

    if(isRibPart(p)){
      const openRadius=Math.max(info.radius,0.72);
      const closedRadius=0.13;
      const zOpen=base.z || 0;
      const zClosed=(base.z || 0)-0.28;

      closed.transforms[p.part_id]=polarTransform(angle,closedRadius,zClosed,{rx:-72,rzOffset:0,scale:0.82});
      open.transforms[p.part_id]=polarTransform(angle,openRadius,zOpen,{rx:18,rzOffset:0,scale:1.0});
      return;
    }

    if(isPanelPart(p)){
      const openRadius=Math.max(info.radius,0.55);
      const closedRadius=0.09;
      const zOpen=base.z || 0;
      const zClosed=(base.z || 0)-0.34;

      closed.transforms[p.part_id]=polarTransform(angle,closedRadius,zClosed,{rx:-82,rzOffset:0,scale:0.22});
      open.transforms[p.part_id]=polarTransform(angle,openRadius,zOpen,{rx:28,rzOffset:0,scale:1.0});
      return;
    }

    closed.transforms[p.part_id]=safeTransform(base);
    open.transforms[p.part_id]=safeTransform(base);
  });

  state.components.forEach(c=>{
    closed.componentTransforms[c.component_id]=JSON.parse(JSON.stringify(ensureComponentTransform(c)));
    open.componentTransforms[c.component_id]=JSON.parse(JSON.stringify(ensureComponentTransform(c)));
  });

  state.states["closed"]=closed;
  state.states["open"]=open;

  state.parts.forEach(p=>{
    if(closed.transforms[p.part_id]) p.transform=JSON.parse(JSON.stringify(closed.transforms[p.part_id]));
  });

  log("已重新生成同步伞形 closed/open：所有伞骨和伞面片按统一中轴半径闭合/展开");
  refresh();
}


function createUmbrellaDefaultStates(){
  createSynchronizedUmbrellaStates();
}


function safeBind(id,event,handler){
  const el=$(id);
  if(el && typeof handler === "function") el.addEventListener(event,handler);
}

function init(){
  newPart("中轴", defaultScript());
  runCurrent();

  safeBind("btnRunPart","click",runCurrent);
  safeBind("btnRunPartSmall","click",runCurrent);

  const createNewPart = () => {
    newPart($("newPartName") ? ($("newPartName").value || "新零件") : "新零件");
    refresh();
  };
  safeBind("btnNewPart","click",createNewPart);
  safeBind("btnNewPartSmall","click",createNewPart);

  safeBind("btnDuplicatePart","click",duplicatePart);
  safeBind("btnRadialArray","click",radialArrayPart);

  safeBind("btnApplyTransform","click",applyTransform);
  safeBind("btnDeletePart","click",()=>{
    const deleted=state.selectedPartId;
    if(!deleted){
      alert("请先选择要删除的零件。");
      return;
    }
    state.parts=state.parts.filter(p=>p.part_id!==deleted);
    state.fusionPartIds=(state.fusionPartIds||[]).filter(id=>id!==deleted);
    state.components.forEach(c=>{
      c.part_ids=c.part_ids.filter(id=>id!==deleted);
      if(c.source_parts)c.source_parts=c.source_parts.filter(x=>x.part_id!==deleted);
    });
    state.components=state.components.filter(c=>c.part_ids.length>0);
    state.controlPoints=(state.controlPoints||[]).map(cp=>{
      cp.bound_parts=(cp.bound_parts||[]).filter(b=>b.part_id!==deleted);
      return cp;
    });
    state.selectedPartId=state.parts[0]?.part_id||null;
    state.selectedPartIds=state.selectedPartId?[state.selectedPartId]:[];
    log("已删除零件："+deleted);
    refresh();
  });

  safeBind("btnMakeComponent","click",makeComponent);
  safeBind("btnApplyComponentTransform","click",applyComponentTransform);
  safeBind("btnSelectComponentParts","click",selectComponentParts);
  safeBind("btnBreakComponent","click",breakComponent);

  safeBind("btnSelectAllFusion","click",()=>{
    state.fusionPartIds = state.parts.map(p=>p.part_id);
    log("已全选合成零件：" + state.fusionPartIds.length);
    refresh();
  });

  safeBind("btnClearFusion","click",()=>{
    state.fusionPartIds = [];
    log("已清空合成选择");
    refresh();
  });

  // State 功能已从主界面删除，仅保留旧数据兼容，不绑定入口
  // safeBind("btnSaveState","click",saveState);
  // safeBind("btnLoadState","click",loadState);

  safeBind("btnPlayControlPointAnimation","click",playControlPointAnimation);
  safeBind("btnPlayControlPointAnimationSmall","click",playControlPointAnimation);
  safeBind("btnStopControlPointAnimation","click",stopControlPointAnimation);
  safeBind("btnCreateControlPoint","click",createControlPoint);
  safeBind("btnBindPartToControlPoint","click",bindCurrentPartToControlPoint);
  safeBind("btnSaveControlPointPath","click",saveControlPointPath);
  safeBind("btnPreviewControlPointPath","click",previewControlPointPath);

  const cpSelect = $("controlPointSelect");
  if(cpSelect){
    cpSelect.addEventListener("change",()=>{
      state.selectedControlPointId = cpSelect.value;
      refresh();
    });
  }

  safeBind("btnLoadWasExample","click",loadWasExample);
  safeBind("btnCompileWasTop","click",compileWasToJson);
  safeBind("btnPlayWasTop","click",playCompiledWasJson);
  safeBind("btnParseWasScript","click",parseWasScript);
  safeBind("btnCompileWasToJson","click",compileWasToJson);
  safeBind("btnPlayCompiledWasJson","click",playCompiledWasJson);
  safeBind("btnStopCompiledWasJson","click",stopCompiledWasJson);
  safeBind("btnExportCompiledWasJson","click",exportCompiledWasJson);

  safeBind("btnExportProject","click",()=>download("super_weapon_project.json",exportProject()));
  safeBind("btnExportWfsm","click",()=>download("simplified_wfsm_super_weapon.json",exportWfsm()));
  safeBind("btnLoadUmbrellaExample","click",loadUmbrellaExample);

  render();
  refresh();
}

init();
