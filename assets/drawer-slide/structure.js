const el = id => document.getElementById(id)
const canvas = el('box')
const T = THREE
let renderer
try {
  renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true})
} catch {
  document.querySelector('main').innerHTML = '<img src="assets/drawer-slide/fallback.webp" alt="Mint sleeve and partially open drawer">WebGL unavailable. Static product illustration.'
  document.querySelectorAll('div,label,p').forEach(node => node.remove())
}
if (renderer) init()
function init(){
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,1500)
  camera.position.z = 700
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  const light = new T.DirectionalLight(0xfffaf3,2)
  light.position.set(-4,7,5)
  scene.add(light,new T.HemisphereLight(0xffffff,0xaaa9aa,1.9))
  const model = new T.Group(), tray = new T.Group()
  scene.add(model)
  model.add(tray)
  const mint = 0xb5d69f
  const marble = new T.MeshStandardMaterial({color:0xffffff})
  const textureCanvas = document.createElement('canvas')
  textureCanvas.width=textureCanvas.height=512
  const ctx=textureCanvas.getContext('2d')
  ctx.fillStyle='#f9f8f6'
  ctx.fillRect(0,0,512,512)
  for(let n=0;n<16;n++){
    ctx.strokeStyle='rgba(120,130,136,.17)'
    ctx.lineWidth=1+n%4
    ctx.beginPath()
    for(let i=0;i<513;i+=4)ctx.lineTo(i,n*74-70-i*.84+7*Math.sin(i/23+n)+3*Math.sin(i/4))
    ctx.stroke()
  }
  marble.map=new T.CanvasTexture(textureCanvas)
  function block(parent,w,h,d,x,y,z,color){
    const part=new T.Mesh(new T.BoxGeometry(w,h,d),color===marble?marble:new T.MeshStandardMaterial({color}))
    part.position.set(x,y,z)
    parent.add(part)
    return part
  }
  for(const sign of [-1,1]){
    block(model,108,3,100,0,sign*23.5,0,mint)
    block(model,3,44,100,sign*52.5,0,0,mint)
    block(tray,3,38,94,sign*48.5,0,0,marble)
  }
  block(model,102,44,2,0,0,-49,mint)
  block(tray,94,3,94,0,-17.5,0,marble)
  block(tray,94,35,3,0,1.5,-45.5,marble)
  const face=block(tray,94,35,3,0,1.5,45.5,marble)
  const shape=new T.Shape()
  shape.moveTo(-47,-16)
  shape.lineTo(47,-16)
  shape.lineTo(47,19)
  shape.lineTo(12,19)
  shape.absarc(0,19,12,0,-Math.PI,true)
  shape.lineTo(-47,19)
  shape.closePath()
  const notch=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:3,bevelEnabled:false}),marble)
  notch.position.z=44
  tray.add(notch)
  const ribbon=new T.Group()
  tray.add(ribbon)
  for(const side of [-1,1])block(ribbon,17,1,16,0,side*2,55,0x88be86)
  const loop=new T.Mesh(new T.CylinderGeometry(2.5,2.5,17,24),new T.MeshStandardMaterial({color:0x88be86}))
  loop.rotation.z=Math.PI/2
  loop.position.z=63
  ribbon.add(loop)
  const foam=block(tray,93,30,87,0,-1,0,0x242428)
  const range=document.querySelector('input')
  let angle=.65, tilt=.54, view=3, fit=1, handle=0, dim=2
  function select(group,value){
    Array.from(el(group).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===value))
  }
  function draw(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    const outer=[103,100,88][fit]
    const gap=(102-outer)/2
    const travel=view===1?122:Number(range.value)*.91
    tray.scale.x=outer/100
    tray.position.set(fit===2?4:0,-3,travel+2)
    foam.position.y=view===1?65:-1
    face.visible=ribbon.visible=!handle
    notch.visible=!!handle
    model.rotation.set(tilt,angle,0,'XYZ')
    model.position.set(0,0,0)
    const bounds=new T.Box3().setFromObject(model)
    model.position.copy(bounds.getCenter(new T.Vector3())).negate()
    const size=bounds.getSize(new T.Vector3())
    const half=Math.max(size.y*.73,size.x*.57*height/width,66)
    camera.top=half
    camera.bottom=-half
    camera.left=-half*width/height
    camera.right=-camera.left
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    const info=[
      [model,[-51,22,50],[51,22,50],'Inside width · 102 mm'],
      [tray,[-50,-19,47],[50,-19,47],'Outside width · '+outer+' mm'],
      [model,[-51,0,50],[tray.position.x-outer/2,0,50],gap<0?'Interference · 1 mm total':'Left gap · '+(gap+tray.position.x)+' mm'],
      [model,[51,-22,50],[51,22,50],'Inside height · 44 mm']
    ][dim]
    const overlay=el('scale')
    overlay.width=width*2
    overlay.height=height*2
    const c=overlay.getContext('2d')
    c.scale(2,2)
    function project(point){
      const v=info[0].localToWorld(new T.Vector3(...point)).project(camera)
      return [(v.x+1)*width/2,(1-v.y)*height/2]
    }
    const a=project(info[1]), b=project(info[2])
    c.strokeStyle='#174640'
    c.setLineDash([3,3])
    c.beginPath()
    c.moveTo(width/2,30)
    c.lineTo((a[0]+b[0])/2,(a[1]+b[1])/2)
    c.stroke()
    c.setLineDash([])
    c.lineWidth=2
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    c.stroke()
    for(const point of [a,b]){
      c.beginPath()
      c.arc(...point,3,0,Math.PI*2)
      c.fillStyle='#ffcb68'
      c.fill()
      c.stroke()
    }
    c.fillStyle='#163a33'
    c.fillRect(width/2-104,5,208,27)
    c.fillStyle='white'
    c.font='bold 13px system-ui'
    c.textAlign='center'
    c.fillText(info[3],width/2,23)
    select('fit',fit)
    select('handle',handle)
    select('views',view===3?-1:view)
    select('dims',dim)
    range.disabled=view===1
    el('status').textContent=[
      '103 mm tray / 102 mm sleeve. The overlap shows a blocked fit. Separate the parts for inspection.',
      '100 mm tray / 102 mm sleeve. Centered, the example leaves 1 mm per side.',
      '88 mm tray / 102 mm sleeve. Shifted 4 mm to the right, the gaps are 11 mm and 3 mm.'
    ][fit]
  }
  function bind(group,fn){
    Array.from(el(group).children).forEach((button,i)=>button.onclick=()=>{fn(i);draw()})
  }
  bind('views',i=>{
    view=i
    angle=[.32,.82,1.5,.65][i]
    tilt=[.28,.6,.16,.54][i]
    if(i===3){fit=1;handle=0;dim=2;range.value=55}
    if(i===0)range.value=0
    if(i===1)dim=1
  })
  bind('fit',i=>{fit=i;view=0;range.value=0;angle=0;tilt=0;dim=2})
  bind('handle',i=>{handle=i;angle=.38;tilt=.43})
  bind('dims',i=>{dim=i;angle=0;tilt=0;view=0;range.value=0})
  range.oninput=()=>{view=-1;draw()}
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    angle+=e.movementX*.01
    tilt=Math.max(-1.5,Math.min(1.5,tilt+e.movementY*.01))
    draw()
  }
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    angle+=({ArrowLeft:-.12,ArrowRight:.12}[e.key]||0)
    tilt+=({ArrowUp:-.12,ArrowDown:.12}[e.key]||0)
    draw()
  }
  new ResizeObserver(()=>{
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
    draw()
  }).observe(canvas)
}
