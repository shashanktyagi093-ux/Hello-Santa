'use client'
import {useEffect,useRef} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export default function Ride({flying=false}:{flying?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const el=ref.current!
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 let renderer:T.WebGLRenderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return}
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,2,.1,100)
 const red=0xe62231,white=0xfffaf0,gold=0xffb733,black=0x28182a,skin=0xffac79,brown=0xb95b27,dark=0x593127
 const sphere=new T.SphereGeometry(1,22,16),materials=new Map<number,T.MeshStandardMaterial>()
 function group(parent:T.Object3D,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function mesh(g:T.Object3D,geo:T.BufferGeometry,c:number,x:number,y:number,z:number){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold?.3:.61,metalness:c===gold?.24:0}))
 const obj=new T.Mesh(geo,materials.get(c));obj.position.set(x,y,z);g.add(obj);return obj}
 function ball(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h=w,d=w){const m=mesh(g,sphere,c,x,y,z);m.scale.set(w,h,d);return m}
 function box(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=.06){return mesh(g,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)}
 function line(g:T.Object3D,c:number,r:number,...pts:number[][]){const path=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z)));return mesh(g,new T.TubeGeometry(path,22,r,8,false),c,0,0,0)}
 const rig=group(scene),sled=group(rig,-1.28,-.45)
 for(const k of [-1,1]){
 line(sled,gold,.048,[-1.35,-.57,k*.48],[.99,-.57,k*.48],[1.42,-.4,k*.48],[1.38,-.21,k*.48],[1.22,-.23,k*.48])
 for(const x of [-.72,.68])line(sled,gold,.057,[x,-.55,k*.48],[x+.15,-.23,k*.48])
 box(sled,red,0,.09,k*.55,2.38,.74,.16,.08)
 line(sled,gold,.046,[-1.17,.66,k*.59],[-.88,.5,k*.59],[.65,.46,k*.59],[1.13,.67,k*.59])
 for(const x of [-.8,-.45,-.1,.25,.6,.95])ball(sled,gold,x,.1,k*.64,.046)
 }
 box(sled,0xae0d24,0,-.19,0,2.36,.28,1.18,.1)
 box(sled,red,1.1,.25,0,.22,.85,1.2,.1)
 box(sled,gold,1.1,.68,0,.23,.1,1.24)
 for(let i=0;i<3;i++){
 const gift=group(sled,-1.03,.57+i*.34,-.15+i*.12);gift.rotation.z=.16-i*.18
 box(gift,[0x138167,0xffae17,0x1c9a87][i],0,0,0,.56,.43,.63)
 box(gift,white,0,0,0,.09,.44,.64)
 box(gift,gold,0,0,0,.57,.08,.65)
 }
 const santa=group(sled,.04,.68,0);santa.rotation.y=.47
 ball(santa,red,0,.08,0,.62,.68,.5)
 ball(santa,black,0,-.08,0,.63,.13,.515)
 box(santa,gold,0,-.08,.52,.24,.19,.08)
 const head=group(santa,0,.75,0)
 ball(head,white,0,0,-.07,.59,.57,.54)
 ball(head,skin,0,.07,.12,.53,.5,.46)
 ball(head,white,0,-.24,.33,.53,.4,.32)
 for(let j=-3;j<=3;j++)ball(head,white,j*.127,-.49+j*j*.03,.41,.162)
 ball(head,black,0,-.245,.645,.12,.1,.035)
 for(const k of [-1,1]){
 ball(head,black,k*.187,.095,.562,.045,.071,.038)
 ball(head,white,k*.18,.119,.595,.014)
 ball(head,white,k*.194,.222,.532,.108,.04,.044).rotation.z=-k*.16
 ball(head,0xfa8064,k*.334,-.014,.48,.105,.07,.05)
 ball(head,white,k*.137,-.145,.66,.18,.093,.074).rotation.z=-k*.23
 }
 ball(head,0xff936a,0,-.05,.67,.132,.095,.106)
 ball(head,red,0,.46,0,.535,.46,.5)
 line(head,red,.178,[0,.7,0],[-.36,.77,0],[-.64,.51,0])
 ball(head,white,-.665,.42,.02,.175)
 for(let i=0;i<22;i++){const a=i*Math.PI/11;ball(head,white,.5*Math.cos(a),.375,.485*Math.sin(a),.127)}
 const arm=group(santa,-.46,.28,.2)
 ball(arm,red,0,.26,0,.174,.336,.169)
 ball(arm,white,0,.53,0,.19,.09,.18)
 ball(arm,red,0,.73,0,.149,.197,.139)
 ball(arm,red,.125,.69,.05,.074,.1,.07)
 line(santa,red,.158,[.4,.3,0],[.62,.19,.07],[.73,.34,.27])
 ball(santa,white,.74,.34,.27,.17)
 ball(santa,red,.81,.43,.34,.15)
 const deer=[-1,1].map((side,i)=>{
 const d=group(rig,i?1.1:2.23,i?-.1:.38,side*.63)
 ball(d,brown,0,0,0,.61,.35,.31)
 ball(d,white,-.56,.13,0,.18,.102,.12).rotation.z=-.5
 ball(d,brown,.39,.25,0,.243,.426,.26).rotation.z=-.42
 ball(d,red,.43,.31,0,.274,.089,.275).rotation.z=-.36
 ball(d,gold,.48,.217,.24,.086)
 const face=group(d,.545,.61,0);face.rotation.y=-.38
 ball(face,brown,0,0,0,.348,.356,.306)
 ball(face,0xffcd91,.27,-.08,0,.244,.177,.233)
 ball(face,i?dark:red,.46,-.023,0,.117,.103,.13)
 const legs=[]
 for(const k of [-1,1]){
 ball(face,black,.145,.065,.266*k,.049,.065,.044)
 ball(face,white,.167,.087,.302*k,.015)
 ball(face,brown,-.195,.19,.246*k,.19,.095,.091).rotation.z=-.49
 line(face,dark,.037,[-.035,.25,k*.13],[-.15,.52,k*.21],[-.37,.69,k*.22],[-.43,.83,k*.22])
 line(face,dark,.032,[-.21,.58,k*.21],[-.19,.81,k*.21])
 line(face,dark,.032,[-.12,.44,k*.2],[.024,.62,k*.23])
 for(const x of [-.36,.36]){
 const leg=group(d,x,-.13,k*.166)
 ball(leg,brown,0,-.155,0,.092,.23,.095)
 const knee=group(leg,0,-.306,0)
 ball(knee,brown,0,-.114,0,.066,.16,.073)
 ball(knee,dark,.024,-.252,0,.097,.085,.085)
 legs.push({leg,knee,k,x})
 }
 }
 return {d,legs,face,y:d.position.y}
 })
 const reins=[-1,1].map((k,i)=>line(rig,gold,.018,[-.54,.03,k*.27],[.58,-.14,k*.45],[deer[i].d.position.x+.4,deer[i].y+.31,k*.63]))
 const key=new T.DirectionalLight(0xffe4c7,2.65);key.position.set(3,6,5)
 const rim=new T.DirectionalLight(0xaccfff,3.2);rim.position.set(-3,4,-4)
 scene.add(new T.HemisphereLight(0xfff5ea,0xe3b6dd,1.75),key,rim)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(resize);ro.observe(el);resize()
 let frame=0,last=0
 const start=performance.now()
 function draw(t:number){
 frame=requestAnimationFrame(draw)
 if(t-last<30)return
 last=t
 const s=(t-start)/1000,a=s*4.4
 camera.position.set(0,1.22,Math.max(6.62,12.65/camera.aspect))
 camera.lookAt(0,.26,0)
 rig.rotation.y=flying?-.55+.49*Math.cos(s*1.65):-.31+.23*Math.cos(s*1.2)
 rig.rotation.z=.07+.043*Math.sin(s*2)
 rig.position.y=.095*Math.sin(a)
 rig.position.z=flying?-.74+1.05*Math.sin(s*1.65):- .18+.2*Math.sin(s)
 rig.position.x=flying?.92*Math.sin(s*1.65-.95):.12*Math.sin(s*1.2)
 arm.rotation.z=.65+.45*Math.sin(6*s)
 head.rotation.y=-.18+.18*Math.sin(s*2)
 head.rotation.z=.06*Math.sin(a)
 deer.forEach(({d,legs,face,y},i)=>{
 const phase=a+i*1.4
 d.position.y=y+.11*Math.sin(phase)
 face.rotation.z=.09*Math.cos(phase)
 legs.forEach(({leg,knee,k,x})=>{leg.rotation.z=Math.sign(x)*.7+.5*Math.sin(phase+k*.55);knee.rotation.z=-.48+.31*Math.cos(phase+k*.55)})
 reins[i].rotation.z=.035*Math.sin(phase)
 })
 renderer.render(scene,camera)
 }
 draw(start);el.appendChild(renderer.domElement);el.classList.add('rendered')
 return ()=>{cancelAnimationFrame(frame);ro.disconnect();scene.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();el.classList.remove('rendered')}
 },[flying])
 return <div ref={ref} className={flying?'ride flying':'ride'} role="img" aria-label="Santa waves from a sleigh pulled by two flying reindeer"><img src="/sleigh.webp" alt=""/></div>
}
