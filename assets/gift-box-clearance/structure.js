(() => {
const root = document.querySelector('.box-study') || document
const canvas = root.querySelector('canvas')
const slider = root.querySelector('input')
const buttons = root.querySelectorAll('[data-view]')
const T = THREE
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1,1,1,-1,1,1800)
camera.position.z = 800
let renderer
try {
  renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true})
} catch (error) {
  root.querySelector('#error').hidden = false
  root.querySelector('.tools').remove()
  root.querySelector('.tip').remove()
  root.querySelector('.measurements').hidden = true
  return
}
renderer.setPixelRatio(Math.min(2, devicePixelRatio))
const model = new T.Group()
scene.add(model, new T.HemisphereLight(0xfffaf1,0xc3c8d2,1.75))
const key = new T.DirectionalLight(0xfff9ec,2.1)
key.position.set(-4,7,5)
scene.add(key)
const rim = new T.DirectionalLight(0xe4f6ff,1)
rim.position.set(6,1,-4)
scene.add(rim)
const [base,tray,items,frame] = Array.from({length:4},()=>new T.Group())
model.add(base,tray,items,frame)
function material(color, roughness=.76) {
  return new T.MeshStandardMaterial({color,roughness})
}
const white = material(0xfaf9f4)
const paper = material(0xe4decf)
const glass = material(0xb7bbb5,.25)
const stone = material(0xd0e7ca,.22)
const panel = new T.MeshStandardMaterial({color:0xc2e0eb,transparent:true,opacity:.14,roughness:.2,depthWrite:false})
function mesh(parent, geometry, finish, x,y,z) {
  const part = new T.Mesh(geometry,finish)
  part.position.set(x,y,z)
  parent.add(part)
  return part
}
function box(parent,w,h,d,x,y,z,finish=white) {
  return mesh(parent,new T.BoxGeometry(w,h,d),finish,x,y,z)
}
box(base,244,138,3,0,0,-18)
for (const sign of [-1,1]) {
  box(base,244,3,34,0,sign*67.5,.5)
  const wall = box(base,3,132,34,sign*120.5,0,.5)
  wall.userData.sideWall = true
  box(frame,246,15,4,0,sign*62,21)
  const rail = box(frame,14,109,4,sign*116,0,21)
  rail.userData.sideWall = true
}
box(frame,219,110,.6,0,0,18.8,panel)
const insert = new T.Shape()
insert.moveTo(-118,-65)
insert.lineTo(118,-65)
insert.lineTo(118,65)
insert.lineTo(-118,65)
insert.closePath()
const centers = [-85,-39,7]
for (const x of centers) {
  const cut = new T.Path()
  const profile = [[-17,-49],[-17,-27],[-23,-25],[-27,-20],[-27,-12],[-23,-7],[-17,-5],[-17,14],[-14,19],[-14,32],[-7,32],[-7,50],[7,50],[7,32],[14,32],[14,19],[18,14],[18,-49]]
  profile.forEach(([u,v],i)=>i ? cut.lineTo(x+u,v) : cut.moveTo(x+u,v))
  cut.closePath()
  insert.holes.push(cut)
  const bottle = new T.Group()
  items.add(bottle)
  bottle.position.set(x,0,.5)
  box(tray,34,98,2,x,0,-15.5)
  mesh(bottle,new T.CylinderGeometry(15,15,57,64),glass,0,-17,0)
  mesh(bottle,new T.CylinderGeometry(12,15,6,64),glass,0,14.5,0)
  mesh(bottle,new T.CylinderGeometry(12.5,12.5,14,64),white,0,24,0)
  mesh(bottle,new T.CylinderGeometry(4.5,5,13,40),white,0,37,0)
  mesh(bottle,new T.SphereGeometry(4.5,32,20),white,0,43.5,0)
}
function heart(path) {
  path.moveTo(67,37)
  path.bezierCurveTo(44,55,33,39,39,11)
  path.bezierCurveTo(46,-18,31,-54,55,-44)
  path.bezierCurveTo(85,-29,107,13,98,34)
  path.bezierCurveTo(93,46,79,51,67,37)
  return path
}
insert.holes.push(heart(new T.Path()))
mesh(tray,new T.ExtrudeGeometry(insert,{depth:20,bevelEnabled:false}),paper,0,0,-14.5)
const tool = mesh(items,new T.ExtrudeGeometry(heart(new T.Shape()),{depth:8,bevelSegments:5,bevelSize:1.6,bevelThickness:2}),stone,6,0,-4)
tool.scale.set(.91,.91,1)
box(tray,68,99,10,67,0,-11,paper)
// Coordinates are in illustrative millimeters. Depth runs from the back toward the window.
const dimensions = [
  ['Product width', '30 mm', items, [-100,-16,.5],[-70,-16,.5],[-.25,.04,48],
    'Measure the widest finished bottle, including the label. Here the round body also occupies 30 mm of depth.'],
  ['Insert thickness','20 mm',tray,[-118,55,-14.5],[-118,55,5.5],[1.04,.22,86],
    'The cutout surrounds the bottle. Only the 2 mm support underneath it adds to the depth of the packed set.'],
  ['Finger clearance','12 mm',tray,[-112,-16,5.5],[-100,-16,5.5],[0,0,0],
    'The notch reaches 12 mm beyond the seated bottle edge in this example. Check the grip with the actual product.'],
  ['Lid clearance','3 mm',items,[-85,-16,15.5],[-85,-16,18.5],[1.48,.02,0],
    'The gap runs from the bottle surface to the underside of the window. A 4 mm leaflet under the tray would use up this gap and push the bottle 1 mm too far.'],
  ['Internal depth','35 mm',base,[-85,-16,-16.5],[-85,-16,18.5],[1.48,.02,0],
    'Measure from the inside back panel to the window. In this example, 2 mm of support plus a 30 mm bottle leaves 3 mm free.']
]
const overlay = document.createElement('canvas')
overlay.className = 'dimension-overlay'
overlay.setAttribute('aria-hidden','true')
canvas.after(overlay)
const context = overlay.getContext('2d')
const note = root.querySelector('.dimension-note')
const choices = root.querySelector('.dimension-options')
let selected = null
function annotate() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  overlay.width = width * 2
  overlay.height = height * 2
  if (!selected) return
  const [name,value,part,start,end] = selected
  function screen(point) {
    const v = part.localToWorld(new T.Vector3(...point)).project(camera)
    return [(v.x+1)*width/2,(1-v.y)*height/2]
  }
  const a = screen(start)
  const b = screen(end)
  context.scale(2,2)
  context.font = 'bold 14px system-ui'
  const label = name+' · '+value
  const length = context.measureText(label).width+26
  context.fillStyle = '#172d32'
  context.beginPath()
  context.roundRect((width-length)/2,10,length,32,8)
  context.fill()
  context.fillStyle = '#fff7df'
  context.textAlign = 'center'
  context.fillText(label,width/2,31)
  context.strokeStyle = '#193738'
  context.setLineDash([4,3])
  context.beginPath()
  context.moveTo(width/2,42)
  context.lineTo((a[0]+b[0])/2,(a[1]+b[1])/2)
  context.stroke()
  context.setLineDash([])
  context.beginPath()
  context.moveTo(...a)
  context.lineTo(...b)
  context.lineWidth = 5
  context.stroke()
  context.strokeStyle = '#ffcb5b'
  context.lineWidth = 2
  context.stroke()
  for (const point of [a,b]) {
    context.beginPath()
    context.arc(...point,3,0,2*Math.PI)
    context.fillStyle = '#ffcb5b'
    context.fill()
    context.strokeStyle = '#193738'
    context.stroke()
  }
}
function setMeasurement(entry) {
  selected = entry
  const cutaway = entry === dimensions[3] || entry === dimensions[4]
  for (const layer of [base,frame]) {
    for (const part of layer.children) {
      if (part.userData.sideWall) part.visible = !cutaway
    }
  }
  tray.children[0].visible = !cutaway
  note.textContent = entry ? entry[6] : 'Select a measurement to locate it on the model. All dimensions are examples, not production tolerances.'
  if (cutaway) note.textContent += ' Side walls, frame edges and the cutout layer are hidden for this view.'
  Array.from(choices.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(dimensions[i]===entry)))
}
for (const entry of dimensions) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = entry[0]
  button.onclick = () => {
    if (selected === entry) {
      setMeasurement(null)
    } else {
      setMeasurement(entry)
      const [a,b,gap] = entry[5]
      yaw = a
      pitch = b
      slider.value = gap
      buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'))
    }
    draw()
  }
  choices.append(button)
}
const views = {closed:[-.38,.16,0],open:[.89,.26,85],side:[1.49,.05,12]}
let yaw, pitch
function draw() {
  const gap = Number(slider.value)
  base.position.z = -1.35*gap
  tray.position.z = -.79*gap
  items.position.z = .32*gap
  frame.position.z = 1.35*gap
  model.rotation.set(pitch,yaw,0,'XYZ')
  const aspect = canvas.clientWidth/canvas.clientHeight
  const bounds = new T.Box3().setFromObject(model)
  const size = bounds.getSize(new T.Vector3())
  const half = Math.max(100,size.y*.63,size.x*.57/aspect)
  camera.left = -half*aspect
  camera.right = half*aspect
  camera.top = half
  camera.bottom = -half
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  annotate()
}
function selectView(name) {
  setMeasurement(null)
  const [a,b,gap] = views[name]
  yaw = a
  pitch = b
  slider.value = gap
  buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===name)))
  draw()
}
function adjust(dx,dy) {
  yaw += dx
  pitch = Math.max(-1.5,Math.min(1.5,pitch+dy))
  buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'))
  draw()
}
buttons.forEach(btn=>btn.onclick=()=>selectView(btn.dataset.view))
root.querySelector('#reset').onclick=()=>selectView('open')
slider.oninput=()=>{
  setMeasurement(null)
  adjust(0,0)
}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{
  if(canvas.hasPointerCapture(e.pointerId)) adjust(e.movementX*.01,e.movementY*.01)
}
canvas.onkeydown=e=>{
  const delta = {ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key]
  if(delta) { e.preventDefault(); adjust(...delta) }
}
function resize() {
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  draw()
}
selectView('open')
new ResizeObserver(resize).observe(canvas)
resize()

})()



