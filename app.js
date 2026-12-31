import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const $=s=>document.querySelector(s), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true})}catch(e){fail('WebGL is unavailable. Enable hardware acceleration or try another browser.');throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));$('#scene').append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x030712);scene.fog=new THREE.FogExp2(0x030712,.018);
const camera=new THREE.PerspectiveCamera(50,1,.1,200);camera.position.set(0,5,22);
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.maxDistance=60;
scene.add(new THREE.HemisphereLight(0x9bdcff,0x1a0b33,1.6));
for(const[c,x]of[[0x22d3ee,-10],[0xa855f7,10]]){const l=new THREE.PointLight(c,200);l.position.set(x,6,6);scene.add(l)}

/* ---------- builders ---------- */
const mat=(c,o=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.25,roughness:.35,transparent:o<1,opacity:o,depthWrite:o===1});
const ball=new THREE.SphereGeometry(1,16,12);
function sphere(c,r,p,parent=scene,o=1){const m=new THREE.Mesh(ball,mat(c,o));m.scale.setScalar(r);m.position.copy(p);parent.add(m);return m}
function group(parent=scene){const g=new THREE.Group();parent.add(g);return g}
function rod(a,b,c,r,parent){const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),mat(c));m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());parent.add(m);return m}
function molecule(c,parent=scene){const g=group(parent),p=[V(),V(.55,.25),V(1,-.15,.2),V(-.5,.3,.2),V(-.6,-.4,-.2)];
 p.forEach((v,i)=>sphere(i%2?0xf8fafc:c,.3,v,g));[[0,1],[1,2],[0,3],[0,4]].forEach(([a,b])=>rod(p[a],p[b],0x94a3b8,.08,g));return g}

// membrane (two leaflets) and background molecular network
const membrane=group();
{const heads=new THREE.InstancedMesh(ball,mat(0x2563eb,.75),1200),m=new THREE.Matrix4();let n=0;
 for(let x=-12;x<12;x++)for(let z=-12;z<12;z++)for(const y of[-1.6,1.6]){if(x*x+z*z<9)continue;m.makeScale(.28,.28,.28).setPosition(x*.9,y,z*.9);heads.setMatrixAt(n++,m)}
 heads.count=n;membrane.add(heads)}
const grid=new THREE.GridHelper(70,35,0x155e75,0x0b2a44);grid.position.y=-9;scene.add(grid);
const dustGeo=new THREE.BufferGeometry().setFromPoints(Array.from({length:700},()=>V(Math.random()*50-25,Math.random()*26-8,Math.random()*40-22)));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x38bdf8,size:.09,transparent:true,opacity:.7}));scene.add(dust);

// receptor: seven transmembrane segments (conceptual GPCR)
const receptor=group(),helices=[];
for(let i=0;i<7;i++){const a=i/7*Math.PI*2,h=group(receptor);h.position.set(Math.cos(a)*1.5,0,Math.sin(a)*1.5);
 const pts=Array.from({length:60},(_,k)=>V(Math.cos(k*.8)*.28,k*.07-2.1,Math.sin(k*.8)*.28));
 h.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.15,7),mat(0x8b5cf6)));h.userData.a=a;helices.push(h)}
const pocket=sphere(0x22d3ee,1,V(0,1.5,0),receptor,.18), allo=sphere(0xf59e0b,.55,V(-2,.6,1),receptor,.45);
const drug=molecule(0x2dd4bf), swarm=Array.from({length:14},()=>molecule(0x0ea5e9));swarm.forEach(s=>s.scale.setScalar(.6));
const glb=new URLSearchParams(location.search).get('glb');
if(glb)new GLTFLoader().load(glb,g=>{drug.clear();drug.add(g.scene)},undefined,()=>fail('Could not load '+glb));

// bonds: hydrogen, ionic, hydrophobic, van der Waals
const kinds=[['Hydrogen bond',0x38bdf8,V(1.3,2.1,.4)],['Ionic interaction',0xf43f5e,V(-1.3,1.9,.5)],['Hydrophobic',0xfacc15,V(.8,.6,1.1)],['Van der Waals',0xc084fc,V(-.9,.7,-1)]];
const bonds=kinds.map(([n,c,p])=>{const g=group(),s=V(0,1.5,0);for(let i=1;i<8;i++)sphere(c,.08,s.clone().lerp(p,i/8),g);sphere(c,.25,p,g);return g});
const line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x67e8f9}));line.frustumCulled=false;scene.add(line);

// signalling cascade
const cascade=group(),nodes=[['β₂ / GPCR',0x8b5cf6,V(0,0,0)],['Gs protein: GDP',0x22c55e,V(2.8,-2.8,0)],['Adenylyl cyclase',0xf59e0b,V(6,-1.6,0)],['ATP → cAMP',0x38bdf8,V(6.5,-5,0)],['Protein kinase A',0xec4899,V(2.5,-6,0)],['Cell response',0x2dd4bf,V(-2.5,-6,0)]];
const units=nodes.map(([n,c,p],i)=>i?sphere(c,.8,p,cascade):null);
for(let i=1;i<6;i++)rod(nodes[i-1][2],nodes[i][2],0x1e4b73,.04,cascade);
const signals=Array.from({length:5},()=>sphere(0xffffff,.22,V(),cascade));
// smooth muscle / airway ring, therapeutic drug level and safety balance
const airway=new THREE.Mesh(new THREE.TorusGeometry(2,.6,16,48),mat(0xfb7185,.8));airway.position.set(-6,-5,0);scene.add(airway);
const plasma=group(),cells=Array.from({length:60},(_,i)=>sphere(0x2dd4bf,.25,V((i%10)-4.5,3+Math.floor(i/10)*.6,3),plasma));
const balance=group();balance.position.set(0,4.5,2);const beam=group(balance);rod(V(-4,0,0),V(4,0,0),0xe2e8f0,.12,beam);
const good=sphere(0x22c55e,1,V(-4,-.9,0),beam),bad=sphere(0xf43f5e,.8,V(4,-.9,0),beam);rod(V(0,-3,0),V(),0x64748b,.2,balance);
const warnings=Array.from({length:8},(_,i)=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.4),mat(0xf43f5e));balance.add(m);return m});

/* ---------- stage content ---------- */
const li=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
// [nav index, title, camera, target, facts]
const S=[
[0,'Drug in extracellular fluid',[0,6,21],[0,1,0],['Molecules move randomly (Brownian motion)','Binding starts with a chance encounter','Drag to rotate, scroll to zoom']],
[1,'Approaching the receptor',[6,7,15],[0,3,0],['Diffusion brings drug close to its target','Distance is shown in arbitrary model units','Affinity: how strongly a drug binds']],
[2,'Recognition at the binding pocket',[3,5,9],[0,1.5,0],['Shape and charge complementarity','Pocket glows as the ligand nears','7 transmembrane helices form a GPCR']],
[3,'Docking and binding',[4,4,8],[0,1.3,0],['<b>Orthosteric</b> (cyan): endogenous ligand site; <b>allosteric</b> (amber): separate modulating site','Blue H-bond, red ionic, yellow hydrophobic, purple van der Waals','<b>Reversible</b> drugs dissociate; <b>irreversible</b> ones (often covalent) do not on a useful timescale']],
[4,'Conformational change',[9,3,9],[0,0,0],['Receptors shift between inactive and active states','Outward movement of helix 6 is a hallmark (exaggerated here)']],
[4,'Activation or inhibition',[0,5,13],[0,0,0],['<b>Efficacy</b>: ability to activate once bound','<b>Competitive</b> antagonist: same site, surmountable if reversible','<b>Non-competitive</b>: lowers Emax; more agonist does not restore it']],
[5,'Signal transduction',[2,-1,19],[2,-3,0],['Gs releases GDP and binds GTP','Activated Gαs stimulates adenylyl cyclase','ATP → cAMP → PKA','Activation is the receptor changing state; signalling is what follows']],
[6,'Albuterol and the β₂ receptor',[-1,0,21],[0,-3,0],['Short-acting β₂ agonist (bronchodilator)','Gs → cAMP → PKA → airway smooth muscle relaxes','Adverse effects: tremor, tachycardia, low K⁺','Simplified: PKA has several targets and other pathways exist','Reference structures (not loaded): PDB 2RH1 inactive, 3SN6 Gs complex, rcsb.org']],
[7,'Dose–response',[0,4,18],[0,0,0],['<b>Potency</b>: dose needed (EC50)','<b>Efficacy</b>: maximum effect (Emax)','B is less potent than A; C has lower efficacy','Graded: effect size in one system']],
[8,'Therapeutic window',[0,6,17],[0,4,0],['MEC: minimum effective concentration','MTC: minimum toxic concentration','Illustrative units, not a real drug']],
[9,'Drug safety',[0,6,15],[0,3,0],['ADR: harmful, unintended response at normal doses','Toxicity: harm from excess exposure','TDM for narrow-window drugs, e.g. lithium, digoxin','Interactions can raise or lower levels','Scale: benefit (green) against risk (red)']],
[10,'Quiz',[0,5,22],[0,0,0],['Ten questions with explanations']]];
const names=['Overview','Drug Journey','Receptor Structure','Molecular Binding','Receptor Activation','Signal Transduction','Clinical Pharmacology','Dose–Response','Therapeutic Window','Drug Safety','Interactive Quiz'];

let stage=0,t=0,paused=false,auto=false,ligand='Full agonist',level=50,chart,q=0,score=0;
const ligands={'Full agonist':[1,0x2dd4bf,'Maximal activation'],'Partial agonist':[.5,0x38bdf8,'Sub-maximal even at full occupancy'],'Antagonist':[.15,0xf43f5e,'Binds, no efficacy; blocks agonist. Basal activity unchanged'],'Inverse agonist':[0,0xfacc15,'Reduces basal (constitutive) activity']};
const doses=Array.from({length:61},(_,i)=>10**(i/15-2)),hill=(d,e,k)=>e*d/(d+k);

function drawDose(){const x=$('#dose').value/100*4-2,d=10**x,log=$('#log').checked;
 $('#read').textContent=`Dose ${d.toPrecision(2)} → A: ${hill(d,100,1).toFixed(0)}% of Emax (EC50 = 1)`;
 chart?.destroy();chart=new Chart($('.chart'),{type:'line',data:{datasets:[['A',100,1,'#2dd4bf'],['B',100,8,'#c084fc'],['C',55,1,'#facc15']].map(([label,e,k,c])=>({label,borderColor:c,pointRadius:0,data:doses.map(v=>({x:v,y:hill(v,e,k)}))})).concat({label:'Now',backgroundColor:'#fff',pointRadius:6,data:[{x:d,y:hill(d,100,1)}]})},
 options:{animation:false,scales:{x:{type:log?'logarithmic':'linear',min:log?.01:0,max:log?100:Math.max(10,d),title:{display:true,text:'Dose'}},y:{min:0,max:100,title:{display:true,text:'% effect'}}}}})}

const Q=[ // question, options (first is correct), explanation
['Affinity describes…',['strength of binding','maximum effect','dose for half effect','rate of excretion'],'Affinity is binding; efficacy is activation.'],
['Potency is best compared using…',['EC50','Emax','half-life','bioavailability'],'Lower EC50 means higher potency.'],
['Efficacy refers to…',['ability to produce a response','dose needed','absorption speed','binding site location'],'Emax reflects efficacy in that system.'],
['A neutral antagonist…',['has affinity but no efficacy','has full efficacy','lowers basal activity','cannot bind'],'It blocks agonists without changing basal activity.'],
['An allosteric modulator binds…',['a site distinct from the orthosteric site','only the orthosteric site','DNA only','G-protein GTP site'],'It changes receptor behaviour from another site.'],
['Reversible competitive antagonism…',['shifts the curve right, same Emax','lowers Emax only','shifts left','abolishes binding permanently'],'More agonist overcomes it.'],
['Gs stimulates…',['adenylyl cyclase','phospholipase A2','DNA polymerase','monoamine oxidase'],'This raises cAMP.'],
['cAMP mainly activates…',['protein kinase A','protein kinase C','thrombin','renin'],'PKA phosphorylates downstream targets.'],
['Albuterol is a…',['β₂ agonist','β₁ blocker','muscarinic antagonist','leukotriene antagonist'],'It relaxes airway smooth muscle.'],
['A narrow therapeutic window calls for…',['drug monitoring','no dose adjustment','doubling the dose','ignoring interactions'],'Small changes can cause failure or toxicity.']];
function quiz(){const e=$('#extra');e.innerHTML='';const add=(tag,text,fn)=>{const n=document.createElement(tag);n.textContent=text;n.onclick=fn;e.append(n);return n};
 if(q>=Q.length){add('h2',`Final score: ${score}/10`);add('button','Retake quiz',()=>{q=score=0;quiz()});return}
 const[ask,opts,why]=Q[q];add('b',`${q+1}/10 · ${ask}`);let done=false;
 const btns=opts.map((o,i)=>({o,i,r:Math.random()})).sort((a,b)=>a.r-b.r).map(({o,i})=>{const b=add('button',o,()=>{if(done)return;done=true;if(!i)score++;b.textContent=(i?'✗ ':'✓ ')+o;
  add('p',`${i?'Incorrect. Answer: '+opts[0]+'.':'Correct.'} ${why} Score: ${score}`);add('button',q<9?'Next question':'See result',()=>{q++;quiz()})});b.style.whiteSpace='normal';return b})}

function go(n){stage=(n+S.length)%S.length;t=0;const[nav,title,c,target,facts]=S[stage];
 $('#title').textContent=title;$('#info').innerHTML=li(facts);const e=$('#extra');e.innerHTML='';chart?.destroy();chart=null;
 [...$('#nav').children].forEach((b,i)=>b.classList.toggle('on',i===nav));
 gsap.to(camera.position,{x:c[0],y:c[1],z:c[2],duration:1.6,ease:'power2.inOut'});gsap.to(orbit.target,{x:target[0],y:target[1],z:target[2],duration:1.6});
 if(stage===5){Object.keys(ligands).forEach(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>{ligand=k;t=0;go(5)};b.className=k===ligand?'on':'';e.append(b)});e.insertAdjacentHTML('beforeend',`<p>${ligands[ligand][2]}</p>`)}
 if(stage===8){e.innerHTML='<canvas class="chart" height="220"></canvas><label>Dose <input id="dose" type="range" min="0" max="100" value="50"></label><label><input id="log" type="checkbox" checked> Log dose axis</label><p id="read"></p>';e.oninput=drawDose;drawDose()}else e.oninput=null;
 if(stage===9){e.innerHTML='<div class="scale"><i></i></div><p id="read"></p><label>Concentration <input id="conc" type="range" max="100" value="50"></label>';$('#conc').oninput=v=>level=+v.target.value}
 if(stage===11)quiz()}

names.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>go(S.findIndex(s=>s[0]===i));$('#nav').append(b)});
const pause=p=>{paused=p;p?gsap.globalTimeline.pause():gsap.globalTimeline.resume()};
const autoBtn=()=>$('#controls').children[6];
function setAuto(a){auto=a;t=0;autoBtn().classList.toggle('on',a)}
[['Start simulation',()=>{pause(false);go(0);setAuto(true)}],['Pause',()=>pause(true)],['Resume',()=>pause(false)],['Reset',()=>{pause(false);setAuto(false);q=score=0;level=50;ligand='Full agonist';go(0)}],['Previous stage',()=>go(stage-1)],['Next stage',()=>go(stage+1)],['Auto play',()=>setAuto(!auto)],['Camera reset',()=>{const k=t;pause(false);go(stage);t=k}]]
.forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=f;$('#controls').append(b)});

/* ---------- labels ---------- */
const tags=Array.from({length:8},()=>{const d=document.createElement('div');d.className='tag';$('#labels').append(d);return d});
function label(list){tags.forEach((d,i)=>{const l=list[i];if(!l){d.hidden=true;return}const p=l[1].clone().project(camera);d.hidden=p.z>1;d.textContent=l[0];d.style.left=(p.x+1)/2*innerWidth+'px';d.style.top=(1-p.y)/2*innerHeight+'px'})}

/* ---------- animation: one behaviour per stage ---------- */
const clock=new THREE.Clock();let time=0;
function frame(){const dt=Math.min(clock.getDelta(),.05);
 if(!paused){time+=dt;t+=dt;if(auto&&t>12&&stage<11){const a=stage+1;go(a);if(a===11)setAuto(false)}}
 const s=stage,sig=s===6||s===7,ease=x=>THREE.MathUtils.smoothstep(x,0,1),loop=(t%8)/8;
 dust.rotation.y=time*.015;cascade.visible=sig;airway.visible=s===7;plasma.visible=s===9;balance.visible=s===10;
 receptor.visible=drug.visible=true;drug.scale.setScalar(1);
 swarm.forEach((m,i)=>{m.visible=s===0||s===1||s===11;m.position.set(Math.sin(time*.4+i*2.1)*8,5+Math.sin(time*.7+i)*2,Math.cos(time*.3+i*1.3)*6);m.rotation.set(time+i,time*.7,0)});
 let p=V(0,1.5,0),bound=1,active=0;
 if(s===0||s===11){p.set(Math.sin(time*.8)*4+Math.sin(time*2.3),5+Math.sin(time*1.7),Math.cos(time*.6)*3);bound=0}
 else if(s<4){const k=ease(Math.min(loop*(s===3?2.5:1.3),1));const end=s===3?1.5:s===2?2.7:3.6;p.set(7*(1-k),end+(8-end)*(1-k),2*(1-k));bound=k>.99?1:0}
 else if(s===4){const k=ease(Math.min(t%7/2,1));p.y=1.5+5*(1-k);active=ease(THREE.MathUtils.clamp((t%7-2)/2,0,1))}
 else active=s===5?ligands[ligand][0]:1;
 drug.position.copy(p);drug.rotation.set(bound?0:time,bound?0:time*1.3,bound?0:(s===2?(1-ease(loop*1.3))*3:0));
 if(s===1){orbit.target.lerp(p.clone().multiplyScalar(.6),.04)}
 if(s===5){drug.children.forEach((c,i)=>i<5&&i%2===0&&c.material.color.set(ligands[ligand][1]));p.y+=5*(1-ease(t/2));drug.position.copy(p);active=THREE.MathUtils.lerp(.2,active,ease((t-2)/1.5))}
 helices.forEach((h,i)=>{const a=h.userData.a,r=1.5+(i===5?1.1:i===4?.4:0)*active+Math.sin(time*2+i)*.03;h.position.set(Math.cos(a)*r,0,Math.sin(a)*r);h.rotation.z=i===5?-.25*active:0;h.children[0].material.color.setHSL(.73-.3*active,.8,.6)});
 const near=s>1&&p.distanceTo(V(0,1.5,0))<3;pocket.material.opacity=near?.3+.15*Math.sin(time*6):.1;
 allo.visible=s===2||s===3||s===5;
 bonds.forEach((b,i)=>b.visible=s===3&&bound&&loop*8>3.5+i*.8);
 line.visible=s===1;if(s===1)line.geometry.setFromPoints([p,V(0,1.5,0)]);
 const step=(t*.7)%6;
 if(sig){units.forEach((u,i)=>u&&u.scale.setScalar(.8+(Math.floor(step)===i?.35:0)));units[1].material.color.set(step>1?0xfacc15:0x22c55e);
  signals.forEach((m,i)=>{const x=step-i*.12,k=Math.max(0,Math.floor(x));m.visible=x>=0&&k<5;if(m.visible)m.position.lerpVectors(nodes[k][2],nodes[k+1][2],x-k)})}
 if(s===7){const relax=ease((t-4)/4);airway.scale.setScalar(.75+.45*relax)}
 if(s===9){const c=level+Math.sin(time*2)*2,color=c<30?0x64748b:c<=70?0x2dd4bf:0xf43f5e;cells.forEach((m,i)=>{m.visible=i<c*.6;m.material.color.set(color);m.material.emissive.set(color);m.position.y=3+Math.floor(i/10)*.6+Math.sin(time*3+i)*.1});
  const i=$('.scale i'),r=$('#read');if(i){i.style.left=level+'%';r.textContent=level<30?'Below MEC: subtherapeutic':level<=70?'Within therapeutic range':'Above MTC: toxic range'}}
 if(s===10){beam.rotation.z=.12+Math.sin(time*.8)*.18;good.scale.setScalar(1+Math.sin(time*2)*.05);bad.scale.setScalar(.8+Math.max(0,Math.sin(time*3))*.25);warnings.forEach((w,i)=>{w.position.set(Math.cos(time+i*.8)*6,Math.sin(time*2+i),Math.sin(time+i*.8)*3);w.rotation.y=time*3})}
 orbit.update();renderer.render(scene,camera);
 const L=[];
 if(receptor.visible&&!sig)L.push(['Receptor',V(0,-2.6,1.8)]);
 if(s<9)L.push([s===7?'Albuterol':s===5?ligand:'Drug',drug.position.clone().add(V(0,.8,0))]);
 if(s===0)L.push(['Cell membrane',V(-7,1.8,0)],['Extracellular fluid',V(-6,7,0)]);
 if(s===1)L.push([`Distance ${p.distanceTo(V(0,1.5,0)).toFixed(1)} units`,p.clone().add(V(0,1.5,0)).multiplyScalar(.5)]);
 if(s===2||s===3)L.push(['Orthosteric pocket',V(1.2,1.5,0)],['Allosteric site',V(-2.6,.4,1)]);
 if(s===3)kinds.forEach(([n,,v],i)=>bonds[i].visible&&L.push([n,v]));
 if(s===4||s===5)L.push([active>.6?'Active state':active>.3?'Partly active':'Inactive state',V(0,3.4,0)]);
 if(sig)nodes.forEach(([n,,v],i)=>L.push([i===1&&step>1?'Gs protein: GTP':s===7&&!i?'β₂-adrenergic receptor':s===7&&i===5?'Smooth muscle relaxes':n,v.clone().add(V(0,-1.2,0))]));
 if(s===7)L.push(['Bronchodilation',V(-6,-8,0)]);
 if(s===10)L.push(['Benefit',V(-4,6,2)],['Risk',V(4,6,2)],['Adverse effects / interactions',V(0,2,4)]);
 label(L)}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?70:50;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();go(0);renderer.setAnimationLoop(frame);window.appReady=true;

// link to the second page, placed beside Camera reset
const more=document.createElement('a');more.href='modules.html';more.className='more';more.textContent='All content and modules';$('#controls').append(more);
