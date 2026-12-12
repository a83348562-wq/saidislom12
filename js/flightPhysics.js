function newFlight(a,D){return{a,D,x:0,y:0,z:1400,v:0,h:0,p:0,r:0,vs:0,thr:0,on:false,gear:true,flaps:0,air:false,fuel:100,t:0,ap:null,done:false,stall:false}}
function step(f,c,dt,wind){const a=f.a,cl=(v,l,h)=>Math.max(l,Math.min(h,v));
 f.thr=cl(f.thr+c.thr*dt*.45,0,1);if(f.fuel<=0)f.on=false;
 if(f.ap){const brg=Math.atan2(-f.x,f.z+f.D),dh=Math.atan2(Math.sin(brg-f.h),Math.cos(brg-f.h));
  f.r+=(cl(dh,-.4,.4)-f.r)*dt;f.p+=(cl((f.ap.alt-f.y)*.002,-.12,.15)-f.p)*dt;f.thr=cl(f.thr+(f.ap.spd-f.v)*dt*.05,0,1)}
 else{f.p+=c.pitch*dt*.35;f.r+=c.roll*dt*.8;if(!c.roll)f.r*=1-dt*.5}
 const vs0=a.stall*(1-f.flaps*.1)/Math.sqrt(Math.max(.4,Math.cos(f.r)));
 let acc=(f.on?f.thr*a.acc:0)-a.acc*(f.v/a.vmax)**2*(1+f.flaps*.35+(f.gear?.25:0)+(c.spoil?1.2:0))-9.8*Math.sin(f.p)*.6-Math.abs(Math.sin(f.r))*f.v*.01;
 if(!f.air)acc-=(f.v>0?.25:0)+(c.brake?6:0);
 f.v=Math.max(0,f.v+acc*dt);
 let event=null;
 if(!f.air){f.r=0;f.p=cl(f.p,0,f.v>vs0*.85?.22:0);f.h+=c.yaw*dt*.4*Math.min(1,f.v/10);f.vs=0;
  if(f.p>.04&&f.v>vs0*1.05){f.air=true;f.y=1;event='liftoff'}}
 else{f.p=cl(f.p,-.5,.45);f.r=cl(f.r,-1,1);f.stall=f.v<vs0;if(f.stall)f.p-=dt*.3;
  f.h+=(9.8*Math.tan(f.r)/Math.max(f.v,30)+c.yaw*.12)*dt;
  f.vs=f.v*Math.sin(f.p)-Math.max(0,vs0*1.08-f.v)*.7;f.y+=f.vs*dt;
  if(wind){f.x+=wind*dt;f.r+=(Math.random()-.5)*wind*dt*.02}
  if(f.y<=0){const rw=Math.abs(f.x)<35&&(Math.abs(f.z)<1520||Math.abs(f.z+f.D)<1520);
   if(!rw||!f.gear||f.vs<-6||Math.abs(f.r)>.2||f.p<-.08)event='crash';else event=f.vs>-2?'perfect':f.vs>-4?'good':'hard';
   f.y=0;f.air=false;f.ap=null;f.vs=f.vs;f.touch=f.vs}}
 const g=f.v*Math.cos(f.p)*dt;f.x+=Math.sin(f.h)*g;f.z-=Math.cos(f.h)*g;
 if(f.on){f.fuel=Math.max(0,f.fuel-dt*(.02+f.thr*.12));f.t+=dt}
 return event}
