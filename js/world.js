const World=(()=>{const T=THREE,R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,1,40000);scene.fog=new T.Fog(0x8cc4ef,2000,18000);scene.background=new T.Color(0x8cc4ef);
const hemi=new T.HemisphereLight(0xffffff,0x334422,.8),sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(1,2,1);scene.add(hemi,sun);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const mat=c=>new T.MeshLambertMaterial({color:c}),box=(w,h,d,c,x,y,z,p=scene)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c=='object'?c:mat(c));m.position.set(x,y,z);p.add(m);return m};
box(90000,1,90000,0x2b6a99,0,-8,0);box(16000,1,50000,0x4f7f3a,0,-1.6,-10000);
const many=(geo,color,n,fn)=>{const m=new T.InstancedMesh(geo,mat(color),n),o=new T.Object3D();for(let i=0;i<n;i++){o.scale.set(1,1,1);fn(o,i);o.updateMatrix();m.setMatrixAt(i,o.matrix)}scene.add(m);return m};
const rnd=(a,b)=>a+Math.random()*(b-a),side=(a,b)=>(Math.random()<.5?-1:1)*rnd(a,b);
many(new T.ConeGeometry(12,35,6),0x2f5d2c,2500,o=>o.position.set(side(150,3500),16,rnd(3000,-23000)));
many(new T.ConeGeometry(600,900,7),0x6d6a5e,60,o=>{o.position.set(side(3000,7000),440,rnd(5000,-25000));o.scale.y=rnd(.4,1.5)});
const city=many(new T.BoxGeometry(35,1,35),0x9aa3ad,900,(o,i)=>{const h=rnd(15,120);o.position.set((i%2?1:-1)*rnd(350,1300),h/2,[800,-5000,-11000][i%3]+rnd(-900,900));o.scale.y=h});
box(90,.2,23000,0x2e86c1,-2200,-.9,-9000);
const clouds=many(new T.SphereGeometry(60,7,5),0xffffff,350,o=>{o.position.set(side(100,6000),rnd(500,1800),rnd(3000,-24000));o.scale.set(rnd(1,4),rnd(.4,1),rnd(1,3))});
const glow=new T.MeshBasicMaterial({color:0xffdd88});
function runway(){const g=new T.Group();box(60,1,3000,0x33363b,0,-.5,0,g);for(let z=-1400;z<1400;z+=100)box(1.5,.1,40,0xffffff,0,.1,z,g);for(let z=-1500;z<=1500;z+=100)for(const x of[-32,32])box(2,2,2,glow,x,1,z,g);box(120,30,60,0xc7ccd4,160,15,600,g);box(14,70,14,0xdddddd,110,35,200,g);box(24,10,24,0x1d7fe0,110,74,200,g);scene.add(g);return g}
const home=runway(),dest=runway();
const n=1500,pos=new Float32Array(n*3).map(()=>rnd(-150,150)),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));
const drops=new T.Points(pg,new T.PointsMaterial({color:0xcfe4ff,size:1.2}));scene.add(drops);
function plane(a,color){const g=new T.Group(),c=mat(color),w=mat(0xdde3ea),s=a.size;
 const cyl=(r1,r2,len,m,x,y,z)=>{const e=new T.Mesh(new T.CylinderGeometry(r1,r2,len,14),m);e.rotation.x=-Math.PI/2;e.position.set(x,y,z);g.add(e);return e};
 cyl(.9,.9,9,w,0,0,0);cyl(.1,.9,2.2,c,0,0,-5.6);cyl(.9,.2,3,w,0,0,6);
 const high=s<1.35;box(14,.18,2,w,0,high?.9:-.3,.3,g);box(5,.14,1.1,w,0,.3,6.6,g);box(.18,2.6,1.6,c,0,1.7,6.6,g);box(1.85,.25,7,c,0,0,0,g);
 if(a.name=='Cessna 172')cyl(.05,.05,.1,c,0,0,-6.8),box(2.6,.2,.1,0x222222,0,0,-6.8,g);
 else for(const x of /747|380/.test(a.name)?[-5,-3,3,5]:s==1.4?[-1.4,1.4]:[-3.5,3.5])cyl(.55,.45,2,c,x,s==1.4?0:-.8,s==1.4?4:0);
 g.gear=new T.Group();for(const [x,z] of[[0,-3.5],[-1.6,1],[1.6,1]]){box(.15,1.2,.15,0x888888,x,-1.3,z,g.gear);box(.35,.7,.7,0x111111,x,-1.9,z,g.gear)}g.add(g.gear);
 g.lights=[[-7,0xff2222],[7,0x22ff55]].map(([x,col])=>box(.3,.3,.3,new T.MeshBasicMaterial({color:col}),x,high?.9:-.3,.3,g));
 g.scale.setScalar(s);g.rotation.order='YXZ';return g}
function sky(weather,time){const w={sunny:[18000,0],cloudy:[11000,0],rain:[5000,1],storm:[3000,1],fog:[900,0],snow:[3500,1],windy:[15000,0]}[weather];
 const col=new T.Color({day:0x8cc4ef,sunset:0xe98d5b,night:0x071126}[time]);if(weather!='sunny'&&weather!='windy')col.lerp(new T.Color(time=='night'?0x10151d:0x8b949e),.7);
 scene.background=col;scene.fog.color=col;scene.fog.far=w[0];scene.fog.near=w[0]*.1;hemi.intensity=time=='night'?.25:.8;sun.intensity=time=='night'?.1:weather=='sunny'?.9:.4;sun.color.set(time=='sunset'?0xff9955:0xffffff);
 city.material.emissive.set(time=='night'?0x665522:0);clouds.visible=weather!='fog';drops.visible=!!w[1];drops.material.size=weather=='snow'?2.5:1}
function rain(dt,snow){if(!drops.visible)return;const p=pg.attributes.position;for(let i=0;i<n;i++){let y=p.getY(i)-dt*(snow?20:180);if(y<-150)y=150;p.setY(i,y)}p.needsUpdate=true;drops.position.copy(cam.position)}
return{R,scene,cam,home,dest,plane,sky,rain}})();
