// A cena usa os elementos montados pelo React.
export function initializePortfolioScene() {
// Simulação orbital, navegação e animações controladas pela rolagem.
const canvas = document.querySelector('.art canvas')
const ctx = canvas.getContext('2d')
const slider = document.querySelector('input')
const play = document.querySelector('#play')
const {sin,cos,PI} = Math
const colors = ['#ff642d','#61ddff']
const graph = document.querySelector('#history')
function sigmoid(x){
  return 1/(1+Math.exp(-x))
}
// Each hidden unit has four sensor weights and one bias.
// Calcula as saídas dos dois motores a partir dos sensores e dos pesos da rede.
function predict(weights,inputs,hidden){
  let main = weights[28], lateral = weights[29]
  for(let j=0;j<4;j++){
    const k = j*5
    const value = sigmoid(weights[k]*inputs[0]+weights[k+1]*inputs[1]+weights[k+2]*inputs[2]+weights[k+3]*inputs[3]+weights[k+4])
    if(hidden) hidden[j] = value
    main += weights[20+j]*value
    lateral += weights[24+j]*value
  }
  return [sigmoid(main),sigmoid(lateral)]
}
const dt = 1/60
let goal = {x:3.45,y:0}
let preview = null
let marker = [0,0]
// Use a finite central field so every point of the disk can be explored.
// Integra o movimento sob gravidade e mede a aproximação ao alvo e o combustível.
function evaluate(weights,side,record=false){
  let x = goal.x < -2.5 ? 3.65 : -3.65, y = 0, vx = 0, vy = side*1.72
  let spent = 0, fuel = 0, error = Infinity, closest = 0
  const flight = []
  for(let i=0;i<=900;i++){
    const r = Math.sqrt(x*x+y*y)
    const speed = Math.max(.00001,Math.sqrt(vx*vx+vy*vy))
    const dx = goal.x-x, dy = goal.y-y
    const distance = Math.sqrt(dx*dx+dy*dy)
    const bearing = (vx*dy-vy*dx)/(speed*Math.max(distance,.00001))
    const gravity = 11/Math.max(1.55,r*r*r)
    const inputs = [distance/11,Math.min(speed/6,1),gravity*r/8.2,(1+bearing)/2]
    const [main,lateral] = predict(weights,inputs)
    const thrust = (main-.5)*.56
    const steer = (lateral-.5)*.78
    if(record) flight.push({x,y,vx,vy,inputs,thrust,steer})
    if(distance<error){
      closest = i
      error = distance
      fuel = spent
    }
    if(r>5.4) break
    const ax = (thrust*vx-steer*vy)/speed-gravity*x
    const ay = (thrust*vy+steer*vx)/speed-gravity*y
    vx += dt*ax
    vy += dt*ay
    x += dt*vx
    y += dt*vy
    spent += Math.sqrt(thrust*thrust+steer*steer)*dt
  }
  const finish = Math.max(closest,Math.round(1.5/dt))
  if(record) flight.length = finish+1
  return {flight,weights,fuel,error,total:finish*dt,cost:error+.045*fuel}
}
// Seleciona a melhor rede e testa mutações ao longo de 100 gerações.
function evolve(seed,side){
  function random(){
    seed = seed*16807%2147483647
    return seed/2147483647
  }
  const initial = Array.from({length:30},()=>random()*3-1.5)
  for(let k=20;k<30;k++) initial[k] *= .18
  initial[28] = -.28
  initial[29] = side*.16
  let best = evaluate(initial,side,true)
  return Array.from({length:100},(_,generation)=>{
    if(!generation) return best
    let winner = best
    for(let trial=0;trial<5;trial++){
      const weights = best.weights.slice()
      const k = Math.floor(random()*weights.length)
      weights[k] += (random()-.5)*1.2/(1+generation*.025)
      if(trial===0){
        weights[28] = random()*3-1.5
        weights[29] = random()*3-1.5
      }
      const candidate = evaluate(weights,side)
      if(candidate.cost<winner.cost) winner = candidate
    }
    if(best!==winner) best = evaluate(winner.weights,side,true)
    return best
  })
}
// Executa a evolução independente das duas sondas para o alvo atual.
function simulate(){
  return [evolve(1201,-1),evolve(4719,1)]
}
let runs = simulate()
const story = document.querySelector('.story')
const experiment = document.querySelector('#orbital')
const photo = document.querySelector('#portrait')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const panels = experiment.querySelectorAll('.intro,#brain,.controls,.art')
const system = document.querySelector('.system')
const narrow = matchMedia('(max-width:760px)')
function togglePreview(button){
  const project = button.closest('.project')
  const expanded = project.classList.toggle('enlarged')
  button.setAttribute('aria-label',expanded ? 'Reduzir imagem' : 'Ampliar imagem')
  project.scrollTop = 0
}
document.querySelectorAll('.preview').forEach(button=>{
  button.onclick = ()=>togglePreview(button)
})
// Controla o foco da câmera e a abertura dos detalhes de cada projeto.
function createViewer(system){
  const map = system.querySelector('.map')
  const worlds = [...system.querySelectorAll('.world')]
  const projects = [...system.querySelectorAll('.project')]
  let focused = -1
  let returnTimer
  function aimCamera(){
    const button = worlds[focused]
    const orbit = button.parentElement
    const width = system.clientWidth, height = system.clientHeight
    const diameter = narrow.matches ? Math.min(width*.38,height*.20) :
      Math.min(width*(focused===0 ? .265 : .33),height*.48)
    const zoom = diameter/button.offsetWidth
    const x = button.offsetLeft-orbit.clientWidth/2
    const y = button.offsetTop-orbit.clientHeight/2
    const targetX = narrow.matches ? 0 : -width*.26
    const targetY = narrow.matches ? -height*.34 : -height*.02
    map.style.setProperty('--camera',zoom)
    map.style.setProperty('--pan-x',targetX-x*zoom+'px')
    map.style.setProperty('--pan-y',targetY-y*zoom+'px')
  }
  function openItem(i){
    if(focused!==-1 || system.inert) return
    focused = i
    clearTimeout(returnTimer)
    system.classList.remove('returning')
    system.classList.add('inspecting')
    worlds[i].parentElement.classList.add('chosen')
    worlds[i].setAttribute('aria-expanded','true')
    aimCamera()
    const project = projects[i]
    project.hidden = false
    project.scrollTop = 0
    project.querySelector('button').focus({preventScroll:true})
    map.inert = true
  }
  function reset(restoreFocus=true){
    if(focused===-1) return
    const button = worlds[focused]
    if(projects[focused].classList.contains('enlarged')) togglePreview(projects[focused].querySelector('.preview'))
    projects[focused].hidden = true
    button.setAttribute('aria-expanded','false')
    button.parentElement.classList.remove('chosen')
    system.classList.remove('inspecting')
    system.classList.add('returning')
    for(const name of ['--camera','--pan-x','--pan-y']) map.style.removeProperty(name)
    map.inert = false
    focused = -1
    if(restoreFocus) button.focus({preventScroll:true})
    returnTimer = setTimeout(()=>system.classList.remove('returning'),reduced.matches?0:850)
  }
  worlds.forEach((button,i)=>{
    button.onclick = ()=>openItem(i)
    projects[i].querySelector('button').onclick = ()=>reset()
  })
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape' || focused<0) return
    const enlarged = projects[focused].querySelector('.enlarged .preview')
    if(enlarged) togglePreview(enlarged)
    else reset()
  })
  new ResizeObserver(()=>{
    if(focused!==-1) aimCamera()
  }).observe(map)
  return {map,worlds,reset}
}
const solarView = createViewer(system)
const {map,worlds} = solarView
const galaxy = document.querySelector('.galaxy')
const galaxyView = createViewer(galaxy)
// Draw a seeded spiral once and scale it with the scroll camera.
// Desenha a galáxia com uma distribuição de estrelas reproduzível.
function paintGalaxy(){
  const dust = document.querySelector('#dust')
  dust.width = 1700
  dust.height = 1280
  const g = dust.getContext('2d')
  g.translate(850,640)
  g.rotate(-.42)
  g.scale(1,.64)
  g.globalCompositeOperation = 'lighter'
  let seed = 8123
  function random(){
    seed = seed*16807%2147483647
    return seed/2147483647
  }
  const spread = ()=>random()+random()+random()-1.5
  function cloud(x,y,r,color){
    const gradient = g.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,color)
    gradient.addColorStop(1,'transparent')
    g.fillStyle = gradient
    g.fillRect(x-r,y-r,2*r,2*r)
  }
  cloud(0,0,520,'#283e9588')
  cloud(0,0,265,'#337cffaa')
  cloud(0,0,105,'#98d8ff')
  for(let i=0;i<66000;i++){
    const r = 835*Math.pow(random(),1.4)
    const arm = Math.floor(random()*3)
    const theta = arm*2*PI/3+5.1*Math.log(1+r/210)+spread()*(i%3 ? .29 : 1.7)
    const x = r*cos(theta)+spread()*49
    const y = r*sin(theta)+spread()*52
    const warm = random()>.36+r/1300
    g.globalAlpha = Math.max(0,1-(r/840)**3)
    if(i<2500){
      cloud(x,y,20+random()*75,warm?'#399aff08':'#617cff0b')
    }else{
      const size = .65+random()**6*3.6
      g.fillStyle = warm?'#71c8ff66':'#a9c3ff75'
      g.fillRect(x,y,size,size)
      if(i%73===0) cloud(x,y,10,warm?'#69dfffaa':'#a0bfffbb')
    }
  }
}
paintGalaxy()

let orbitalTime = 0
let lastOrbitFrame = 0
// Posiciona os planetas em suas órbitas a partir do tempo decorrido.
function positionWorlds(){
  // Stagger the phases so nearby orbits stay readable on small screens.
  const phase = orbitalTime*2*PI/54
  worlds.forEach((button,i)=>{
    const theta = phase + [3.94,5.51,2.37,.8][i] + .12*sin(phase*(4-i))
    const x = cos(theta), y = sin(theta)
    button.style.left = (50+50*x)+'%'
    button.style.top = (50+50*y)+'%'
    button.style.setProperty('--light',(50-28*x)+'% '+(50-28*y)+'%')
    button.classList.toggle('above',(i===2 || i===3) && y>.62)
    const shift = i>=2 ? Math.sign(x)*Math.max(0,Math.abs(x)-.72)*-140 : 0
    button.style.setProperty('--label-shift',shift+'px')
  })
}
positionWorlds()
// Avança as órbitas enquanto a cena está visível e sem seleção.
function animateOrbits(now){
  const elapsed = Math.min(60,now-lastOrbitFrame)
  lastOrbitFrame = now
  if(!visible || pullback<.2 || reduced.matches || system.classList.contains('inspecting') || system.classList.contains('returning')) return
  if(map.matches(':hover') || map.querySelector(':focus-visible')) return
  orbitalTime += elapsed/1000
  positionWorlds()
}
let pullback = 0
let progress = 0
let visible = true
function ease(start,end,value){
  const t = Math.min(1,Math.max(0,(value-start)/(end-start)))
  return t*t*(3-2*t)
}
const sky = document.querySelector('#sky')
// Distribui estrelas e aglomerados pelo fundo da cena.
function paintSky(){
  const ratio = Math.min(devicePixelRatio,2)
  const width = sky.clientWidth, height = sky.clientHeight
  sky.width = Math.round(width*ratio)
  sky.height = Math.round(height*ratio)
  const g = sky.getContext('2d')
  g.scale(ratio,ratio)
  let seed = 5789
  function random(){
    seed = seed*16807%2147483647
    return seed/2147483647
  }
  const scatter = ()=>random()+random()+random()-1.5
  function star(x,y){
    const size = .32+random()**6*1.15
    g.globalAlpha = (.18+random()*.68)*(x<width*.45 ? .48 : 1)
    g.fillStyle = random()<.7 ? '#c8e4ff' : '#719bff'
    if(size>1.15){
      g.shadowColor = '#58aaff'
      g.shadowBlur = 5*ratio
    }
    g.beginPath()
    g.arc(x,y,size,0,2*PI)
    g.fill()
    g.shadowBlur = 0
  }
  const count = width*height/1250
  for(let i=0;i<count;i++) star(random()*width,random()*height)
  for(let i=0;i<count/20;i++){
    const x = random()*width
    const y = height*(.86-.65*x/width+.53*scatter())
    for(let j=0;j<16;j++) star(x+scatter()*118,y+scatter()*91)
  }
}
new ResizeObserver(paintSky).observe(sky)
// Converte a rolagem em movimento de câmera e controla a visibilidade das cenas.
function followScroll(){
  const bounds = story.getBoundingClientRect()
  const height = experiment.offsetHeight
  const pin = Math.min(0,window.innerHeight-height)
  const distance = bounds.height-height
  const scroll = (pin-bounds.top)/Math.max(1,distance)*3.75
  const far = reduced.matches ? Number(scroll>2.95) : ease(2.58,3.52,scroll)
  const solarScale = 1-.96*far
  const fraction = scroll/.79
  pullback = reduced.matches ? Number(scroll>1.6) : ease(1.19,2.05,scroll)
  const fadeOut = 1-ease(0,.46,pullback)
  story.style.setProperty('--sky',ease(.24,.94,pullback)*(1-ease(.52,1,far)))
  story.style.setProperty('--labels',ease(.94,1,pullback)*(1-ease(0,.26,far)))
  story.style.setProperty('--zoom',(1+1.65*(1-pullback))*solarScale)
  galaxy.style.setProperty('--depth',1+3.6*(1-far))
  galaxy.style.setProperty('--galaxy',ease(.26,.99,far))
  galaxy.style.setProperty('--names',ease(.81,1,far))
  galaxy.inert = far<.94
  system.inert = pullback<.94 || far>.08
  if(system.inert) solarView.reset(false)
  if(galaxy.inert) galaxyView.reset(false)
  // Move the original globe to the center of the expanding system.
  const art = canvas.offsetParent
  const dx = experiment.clientWidth/2-art.offsetLeft-canvas.offsetLeft-canvas.clientWidth/2
  const dy = height-system.clientHeight*.48-art.offsetTop-canvas.offsetTop-canvas.clientHeight/2
  system.style.setProperty('--shift-x',(-dx*(1-pullback))+'px')
  system.style.setProperty('--shift-y',(-dy*(1-pullback))+'px')
  canvas.style.transform = 'translate('+dx*pullback+'px,'+dy*pullback+'px) scale('+(1-.43*pullback)*solarScale+')'
  progress = reduced.matches ? Number(fraction>.5) : ease(0,1,fraction)
  visible = bounds.bottom>0 && bounds.top<innerHeight
  sky.style.opacity = (.06+.94*ease(.15,.85,progress))*(1-.6*pullback)*(1-far)
  const ready = progress>=.95 && pullback<.05
  story.style.setProperty('--pin',pin+'px')
  story.style.setProperty('--show',1-ease(.04,.35,progress))
  story.style.setProperty('--fade',ease(.32,.69,progress)*fadeOut)
  story.style.setProperty('--tools',ease(.72,.95,progress)*fadeOut)
  story.classList.toggle('ready',ready)
  for(const panel of panels) panel.inert = !ready
  document.querySelector('.bio').inert = progress>=.35
  draw()
}
let selected = +slider.value-1
let time = 2, previous = 0, angle = -.29, tilt = .72
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches
let dragging = false
const format = n => n.toFixed(2).replace('.',',')
// Desenha a distância mínima ao alvo em cada geração.
function chart(){
  const g = graph.getContext('2d')
  const w = graph.width, h = graph.height
  const totals = runs.flat().map(r=>r.error)
  const low = Math.min(...totals), high = Math.max(...totals)
  const x = i=>4+(w-8)*i/99
  const y = t=>6+(h-12)*(high-t)/(high-low || 1)
  g.clearRect(0,0,w,h)
  g.fillStyle = '#ffffff18'
  g.fillRect(0,0,x(selected),h)
  g.fillStyle = '#ddd'
  g.fillRect(x(selected),0,1,h)
  runs.forEach((series,a)=>{
    g.beginPath()
    series.forEach((r,i)=>g.lineTo(x(i),y(r.error)))
    g.strokeStyle = g.fillStyle = colors[a]
    g.lineWidth = 1.6
    g.stroke()
    g.beginPath()
    g.arc(x(selected),y(series[selected].error),3,0,PI*2)
    g.fill()
  })
}
// Atualiza os indicadores e o gráfico da geração selecionada.
function compare(){
  selected = +slider.value-1
  document.querySelector('output').value = slider.value.padStart(3,'0')
  document.querySelector('#prev').disabled = selected===0
  document.querySelector('#next').disabled = selected===99
  document.querySelectorAll('.score div').forEach((box,a)=>{
    const run = runs[a][selected]
    box.querySelector('b').textContent = format(run.error*1000)+' km'
    box.querySelector('small').textContent = 'Consumo '+format(run.fuel)+' u'
  })
  chart()
  draw()
}
function choose(value){
  const fraction = Math.min(1,time/(slowest()||1))
  slider.value = value
  time = fraction*slowest()
  compare()
}
function slowest(){
  return Math.max(...runs.map(series=>series[+slider.value-1].total))
}
slider.oninput = ()=>{
  const fraction = Math.min(1,time/Math.max(.001,...runs.map(series=>series[selected].total)))
  time = fraction*slowest()
  compare()
}
document.querySelector('#prev').onclick = ()=>choose(selected)
document.querySelector('#next').onclick = ()=>choose(selected+2)
graph.onclick = e=>choose(1+Math.round(99*e.offsetX/graph.clientWidth))
document.querySelector('#restart').onclick = ()=>{
  time = 0
  paused = false
  updateButton()
  draw()
}

const brain = document.querySelector('#brain')
const network = document.querySelector('#network')
const agents = [...document.querySelectorAll('.score button')]
const targets = []
let active = null
function inspectAgent(a){
  active = a
  brain.hidden = a===null
  document.querySelector('.intro').hidden = !brain.hidden
  agents.forEach((button,i)=>button.setAttribute('aria-pressed',i===a))
  if(!brain.hidden){
    brain.style.setProperty('--signal',colors[a])
    brain.querySelector('span').textContent = 'Rede neural · '+agents[a].textContent
  }
  draw()
}
agents.forEach((button,a)=>button.onclick = ()=>inspectAgent(a))
brain.querySelector('button').onclick = ()=>inspectAgent(null)
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && pullback===0 && active!==null) inspectAgent(null)
})
// Mostra as ativações e conexões da rede da sonda selecionada.
function drawNetwork(run,index){
  const width = network.clientWidth
  const height = network.clientHeight
  const ratio = Math.min(2,devicePixelRatio)
  if(network.width!==Math.round(width*ratio)||network.height!==Math.round(height*ratio)){
    network.width = Math.round(width*ratio)
    network.height = Math.round(height*ratio)
  }
  const g = network.getContext('2d')
  g.setTransform(ratio,0,0,ratio,0,0)
  g.clearRect(0,0,width,height)
  const inputs = run.flight[index].inputs
  const hidden = []
  const output = predict(run.weights,inputs,hidden)
  const color = colors[active]
  const row = (x,values)=>values.map((value,i)=>({x,y:20+(height-30)*(i+.5)/values.length,value}))
  const sensors = row(84,inputs)
  const units = row((width+50)/2,hidden)
  const motors = row(width-36,output)
  function connect(from,to,weight){
    g.beginPath()
    g.moveTo(from.x,from.y)
    g.lineTo(to.x,to.y)
    g.setLineDash(weight<0?[4,4]:[])
    g.lineWidth = .8+Math.min(2,Math.abs(weight)*.6)
    g.globalAlpha = .16+.8*Math.min(1,Math.abs(from.value*weight))
    g.strokeStyle = color
    g.stroke()
  }
  units.forEach((unit,j)=>{
    sensors.forEach((source,i)=>connect(source,unit,run.weights[5*j+i]))
    motors.forEach((motor,k)=>connect(unit,motor,run.weights[20+4*k+j]))
  })
  g.setLineDash([])
  g.globalAlpha = 1
  for(const node of [...sensors,...units,...motors]){
    g.beginPath()
    g.arc(node.x,node.y,10,0,2*PI)
    g.fillStyle = '#101112'
    g.fill()
    g.lineWidth = 1
    g.strokeStyle = color
    g.stroke()
    g.beginPath()
    g.arc(node.x,node.y,2+7*node.value,0,2*PI)
    g.fillStyle = color
    g.globalAlpha = .25+.75*node.value
    g.shadowColor = color
    g.shadowBlur = 12*node.value
    g.fill()
    g.shadowBlur = 0
    g.globalAlpha = 1
  }
  g.font = '13px Arial'
  g.textAlign = 'left'
  g.fillStyle = '#ddd'
  g.fillText('Entradas',0,16)
  g.textAlign = 'center'
  g.fillText('Oculta',units[0].x,16)
  g.fillText('Motores',motors[0].x,16)
  g.textAlign = 'left'
  sensors.forEach((node,i)=>{
    g.fillStyle = '#eee'
    g.fillText(['Alvo','Velocidade','Gravidade','Direção'][i],0,node.y-2)
    g.fillStyle = color
    g.fillText(format(node.value),0,node.y+13)
  })
  g.textAlign = 'center'
  motors.forEach((motor,i)=>{
    g.fillText(i?'Lateral':'Principal',motor.x,motor.y-17)
    g.fillText(format(motor.value),motor.x,motor.y+26)
  })
  brain.querySelector('strong').textContent = index===run.flight.length-1 ? 'Fim da manobra · '+format(run.total)+' s' : (output[0]<.5?'Frenagem':'Propulsão')+' · '+Math.round(Math.abs(output[0]-.5)*200)+'%'
}
function fieldScale(){
  return Math.min(canvas.width/11.6,canvas.height/(10.8*tilt+1.7))
}
let phaseOffset = 0
// Projeta o campo gravitacional, o planeta e as trajetórias no canvas.
function draw(){
  const w = canvas.width, h = canvas.height
  if(!w || !h) return
  const scale = fieldScale()
  ctx.clearRect(0,0,w,h)
  ctx.lineJoin = 'round'
  function project(x,y,z){
    return [w/2+scale*(x*cos(angle)-y*sin(angle)),h/2+scale*((x*sin(angle)+y*cos(angle))*tilt-z*Math.sqrt(1-tilt*tilt))]
  }
  function line(points,color,width=1){
    ctx.beginPath()
    for(const p of points) ctx.lineTo(...p)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  function disc(x,y,r,color){
    ctx.beginPath()
    ctx.arc(x,y,r,0,PI*2)
    ctx.fillStyle = color
    ctx.fill()
  }
  const unit = Math.min(devicePixelRatio,2)
  const cx = w/2, cy = h/2
  const orbit = Math.min(w*.47,h*.55,340*unit)
  const radius = orbit*.61*(1-progress)+scale*1.14*progress
  const reveal = ease(.15,.85,progress)
  const warmth = reveal*(1-pullback)
  function orbitalColor(blue,orange){
    if(warmth===0) return blue
    if(warmth===1) return orange
    return 'color-mix(in srgb, '+blue+', '+orange+' '+warmth*100+'%)'
  }
  ctx.globalAlpha = reveal*(1-pullback)

  function well(x,y){
    return project(x,y,-2.2/(1+.52*(x*x+y*y)))
  }
  for(let j=-12;j<=12;j++){
    const row = [], column = []
    for(let k=-48;k<=48;k++){
      const x = j*.41, y = k*.1025
      if(x*x+y*y>25) continue
      row.push(well(x,y))
      column.push(well(y,x))
    }
    line(row,'#7ea5db42',unit*.7)
    line(column,'#7ea5db42',unit*.7)
  }
  if(photo.complete && photo.naturalWidth && reveal<1){
    ctx.save()
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.arc(cx,cy,radius,0,PI*2)
    ctx.clip()
    ctx.drawImage(photo,cx-radius,cy-radius,2*radius,2*radius)
    ctx.restore()
  }
  ctx.globalAlpha = reveal
  const glow = ctx.createRadialGradient(cx,cy,0,cx,cy,radius*2.2)
  glow.addColorStop(0,orbitalColor('#247aff99','#ff531c99'))
  glow.addColorStop(.5,orbitalColor('#247aff44','#ff531c44'))
  glow.addColorStop(1,orbitalColor('#247aff00','#ff531c00'))
  disc(cx,cy,radius*2.2,glow)
  const planet = ctx.createRadialGradient(cx-radius*.3,cy-radius*.35,0,cx,cy,radius)
  planet.addColorStop(0,orbitalColor('#123476','#803313'))
  planet.addColorStop(.87,orbitalColor('#071936','#361708'))
  planet.addColorStop(1,orbitalColor('#428fff','#ff6727'))
  disc(cx,cy,radius,planet)
  // Rotating latitude/longitude mesh.
  function meridian(u,v){
    const x = cos(v)*cos(u), y = cos(v)*sin(u), z = sin(v)
    const r = radius/scale
    return project(r*x,r*y,r*z)
  }
  for(let j=-7;j<=7;j++){
    const latitude = [], longitude = []
    const phase = time*.12+progress*1.2
    for(let k=0;k<=80;k++){
      const t = k*PI/80
      latitude.push(meridian(t*2,j*PI/16))
      longitude.push(meridian(phase+j*PI/7.5,t-PI/2))
    }
    line(latitude,orbitalColor('#77bfff90','#ff974b90'),unit*.65)
    line(longitude,orbitalColor('#459cffc9','#ff743fc9'),unit*.75)
  }
  ctx.globalAlpha = 1
  function ellipse(t,ratio){
    const x = orbit*cos(t), y = orbit*ratio*sin(t)
    return [cx+x*cos(-.33)-y*sin(-.33),cy+x*sin(-.33)+y*cos(-.33)]
  }
  if(progress<1){
    ctx.globalAlpha = 1-progress
    line(Array.from({length:181},(_,i)=>ellipse(PI*i/90,.78)),'#799aca70',unit)
  }
  ctx.globalAlpha = 1
  if(pullback===1) return
  const target = preview || goal
  marker = project(target.x,target.y,0)
  const [gx,gy] = marker
  function drawMarker(){
    const radius = Math.max(scale*.32,10*unit)
    disc(gx,gy,radius,'#10111299')
    ctx.beginPath()
    ctx.arc(gx,gy,radius,0,2*PI)
    ctx.strokeStyle = preview ? '#89baff' : '#e7f6ff'
    ctx.lineWidth = 1.6*unit
    ctx.stroke()
    disc(gx,gy,unit*2,'white')
    for(const side of [-1,1]){
      line([[gx+side*radius*.65,gy],[gx+side*radius*1.35,gy]],'white',unit)
      line([[gx,gy+side*radius*.65],[gx,gy+side*radius*1.35]],'white',unit)
    }
    ctx.font = 'bold '+12*unit+'px Consolas, monospace'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#e7f6ff'
    ctx.shadowBlur = 4*unit
    ctx.shadowColor = 'black'
    ctx.fillText('ALVO',gx,gy+radius+17*unit<h ? gy+radius+17*unit : gy-radius-9*unit)
    ctx.shadowBlur = 0
  }
  if(preview){
    drawMarker()
    return
  }
  runs.forEach((series,a)=>{
    const run = series[selected]
    const last = run.flight.length-1
    const liveIndex = Math.min(last,Math.floor(time/dt))
    const orbitIndex = last*(.5+.46*sin(phaseOffset+a*PI))
    const index = Math.round(orbitIndex+(liveIndex-orbitIndex)*progress)
    const p = run.flight[index]
    const color = a===0 ? orbitalColor('#468dff',colors[a]) : colors[a]
    // Pair each orbit half with its probe's flight samples.
    const route = run.flight.map((q,i)=>{
      const projected = project(q.x,q.y,0)
      if(progress===1) return projected
      const t = PI+(a?-1:1)*PI*i/(run.flight.length-1)
      const start = ellipse(t,.64)
      return start.map((v,k)=>v+(projected[k]-v)*progress)
    })
    if(progress<1){
      ctx.globalAlpha = 1-progress
      line(route,'#499aff',unit)
      disc(...route[index],(a?4:6)*unit,color)
    }
    ctx.globalAlpha = progress*(1-pullback)
    ctx.setLineDash([2*unit,5*unit])
    line(route,orbitalColor(a===0 ? '#468dff88' : '#61ddff88',colors[a]+'88'),unit)
    ctx.setLineDash([])
    ctx.shadowColor = color
    ctx.shadowBlur = 7*unit
    line(route.slice(0,index+1),color,1.65*unit)
    line(route.slice(Math.max(0,index-24),index+1),color,3*unit)
    const [x,y] = route[index]
    const [nx,ny] = project(p.x+p.vx,p.y+p.vy,0)
    const heading = Math.atan2(ny-y,nx-x)
    const length = Math.max(scale*.32,9*unit)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(heading)
    ctx.scale(length,length)
    if(index<run.flight.length-1){
      line([[-.4,0],[-.4-p.thrust*5,-p.steer*4]],'#e3f6ff',.18)
    }
    ctx.beginPath()
    ctx.moveTo(1.1,0)
    ctx.lineTo(-.8,.67)
    ctx.lineTo(-.46,0)
    ctx.lineTo(-.8,-.67)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = 'white'
    ctx.lineWidth = .09
    ctx.stroke()
    ctx.restore()
    ctx.shadowBlur = 0
    const labelX = x+(a?1:-1)*length
    const labelY = y-1.5*length
    targets[a] = [[x,y],[labelX,labelY-6*unit]]
    line([[x,y],[labelX,labelY]],color,unit*.7)
    ctx.font = 'bold '+14*unit+'px Consolas, monospace'
    ctx.lineWidth = 4*unit
    ctx.strokeStyle = '#101112'
    ctx.strokeText(a?'B':'A',labelX,labelY)
    ctx.fillStyle = color
    ctx.fillText(a?'B':'A',labelX,labelY)
    if(active===a) drawNetwork(run,index)
  })
  ctx.globalAlpha = ease(.65,1,progress)*(1-pullback)
  drawMarker()
  ctx.globalAlpha = 1
}
// Coordena a animação e avança a geração após as duas manobras.
function frame(now){
  animateOrbits(now)
  if(visible && progress===0 && !reduced.matches && now-previous>=33){
    phaseOffset += Math.min(now-previous,60)*.00032
    previous = now
    draw()
  }
  if(visible && progress>.95 && pullback<1 && !paused && !dragging && now-previous>=16){
    time += Math.min(now-previous,60)/1000
    previous = now
    if(time>=slowest()+.6){
      time = 0
      slider.value = selected===99 ? 1 : selected+2
      compare()
    }
    draw()
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(()=>{
  if(!canvas.clientWidth) return
  const ratio = Math.min(devicePixelRatio,2)
  for(const surface of [canvas,graph]){
    surface.width = surface.clientWidth*ratio
    surface.height = surface.clientHeight*ratio
  }
  compare()
  followScroll()
}).observe(canvas)
function clampTilt(){
  tilt = Math.min(.95,Math.max(.48,tilt))
}
function updateButton(){
  play.textContent = paused ? '▶' : 'Ⅱ'
  play.setAttribute('aria-label',paused ? 'Iniciar animação' : 'Pausar animação')
}
play.onclick = ()=>{ paused = !paused; updateButton() }
function hitAgent(event){
  const bounds = canvas.getBoundingClientRect()
  const distances = targets.map(pair=>Math.min(...pair.map(([x,y])=>Math.hypot(
    event.clientX-bounds.left-x*bounds.width/canvas.width,
    event.clientY-bounds.top-y*bounds.height/canvas.height
  ))))
  const closest = Math.min(...distances)
  return closest<=24 ? distances.indexOf(closest) : null
}
function pointerPosition(event){
  const bounds = canvas.getBoundingClientRect()
  return [(event.clientX-bounds.left)*canvas.width/bounds.width,
          (event.clientY-bounds.top)*canvas.height/bounds.height]
}
function onMarker(event){
  const [x,y] = pointerPosition(event)
  return Math.hypot(x-marker[0],y-marker[1])<=Math.max(21*canvas.width/canvas.clientWidth,fieldScale()*.45)
}
// Converte a posição do ponteiro em coordenadas do campo.
function moveGoal(event){
  const [x,y] = pointerPosition(event)
  const u = (x-canvas.width/2)/fieldScale()
  const v = (y-canvas.height/2)/(fieldScale()*tilt)
  const factor = Math.min(1,5/Math.hypot(u,v))
  preview = {x:factor*(u*cos(angle)+v*sin(angle)),y:factor*(v*cos(angle)-u*sin(angle))}
  draw()
}
let press
canvas.onpointerdown = event=>{
  press = {x:event.clientX,y:event.clientY,agent:hitAgent(event),target:onMarker(event)}
  canvas.setPointerCapture(event.pointerId)
}
canvas.onpointerup = event=>{
  if(preview){
    moveGoal(event)
    goal = preview
    preview = null
    runs = simulate()
    slider.value = 1
    time = 0
    paused = false
    updateButton()
    compare()
    return
  }
  if(!dragging && press && press.agent!==null) inspectAgent(press.agent)
}
canvas.onlostpointercapture = ()=>{
  dragging = false
  press = null
  if(preview){ preview = null; draw() }
}
canvas.onpointermove = event=>{
  if(!press){
    canvas.style.cursor = onMarker(event) ? 'move' : hitAgent(event)===null ? 'grab' : 'pointer'
    return
  }
  if(!dragging && Math.hypot(event.clientX-press.x,event.clientY-press.y)<5) return
  dragging = true
  canvas.style.cursor = 'grabbing'
  if(press.target){
    moveGoal(event)
    return
  }
  angle += event.movementX*.01
  tilt += event.movementY*.01
  clampTilt()
  draw()
}
canvas.onkeydown = event=>{
  if(!event.key.startsWith('Arrow')) return
  event.preventDefault()
  angle += .12*((event.key==='ArrowRight')-(event.key==='ArrowLeft'))
  tilt += .12*((event.key==='ArrowDown')-(event.key==='ArrowUp'))
  clampTilt()
  draw()
}
photo.addEventListener('load',draw)
window.addEventListener('scroll',followScroll,{passive:true})
window.addEventListener('resize',followScroll)
reduced.addEventListener('change',followScroll)
followScroll()
updateButton()
requestAnimationFrame(frame)

}
