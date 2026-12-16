import {buildings,sites,bridges} from './city.js'

export function atlas(jump){
  const modal=document.getElementById('atlas')
  const chart=document.getElementById('chart')
  const list=document.getElementById('destinations')
  const icon=document.querySelector('.map')
  const mini=document.getElementById('mini')
  const layer=buildings.map(a=>`<rect data-lot="${a.id}" x="${a.x-a.w/2}" y="${a.z-a.d/2}" width="${a.w}" height="${a.d}" rx="${a.round?a.w/2:.9}" fill="${a.landmark?'#9a4733':'#b39869'}" stroke="#775c43" stroke-width=".65"><title>${a.name}</title></rect>`).join('')
  const land=`<rect x="-230" y="-157" width="460" height="290" fill="#50704d"/>
  <path d="M-190-100H190V54H-190Z" fill="#e8c990" stroke="#805431" stroke-width="3"/>
  <path d="M100-100V53" stroke="#45979d" stroke-width="12"/>
  <path d="M0-44V87 M-185-40H92 M108-40H184 M-184 9H92 M109 9H186" stroke="#fae1ab" stroke-width="5"/>
  ${bridges.map(z=>`<path d="M93 ${z}h14" stroke="#9e502f" stroke-width="5"/>`).join('')}
  <rect x="-180" y="-23" width="60" height="69" rx="14" fill="#889953"/>
  <circle cx="150" cy="13" r="21.4" fill="#bdbd79" stroke="#9c6a50" stroke-width="6"/>
  <rect x="-9" y="52" width="18" height="5" fill="#395e4c"/>${layer}`
  mini.innerHTML=land
  chart.innerHTML=land
  for(const a of buildings){
    chart.querySelector('[data-lot="'+a.id+'"]').onclick=()=>{modal.close();jump(a,true)}
  }
  function open(){
    if(modal.open){modal.close();return}
    modal.showModal()
    list.scrollTop=0
  }
  for(const [index,a] of sites.entries()){
    const btn=document.createElement('button')
    const pin=document.createElementNS('http://www.w3.org/2000/svg','g')
    const number=String(index+1).padStart(2,'0')
    btn.dataset.site=a.id
    btn.innerHTML='<small>'+number+'</small>'+a.name
    pin.innerHTML=`<circle r="6.25"/><text y="2.2" text-anchor="middle">${number}</text><title>${a.name}</title>`
    pin.setAttribute('transform',`translate(${a.x} ${Math.max(-111,a.z)})`)
    btn.onclick=pin.onclick=()=>{modal.close();jump(a)}
    pin.onmouseenter=()=>{btn.classList.add('active');btn.scrollIntoView({block:'nearest'})}
    pin.onmouseleave=()=>btn.classList.remove('active')
    btn.onmouseenter=()=>pin.classList.add('active')
    btn.onmouseleave=()=>pin.classList.remove('active')
    list.append(btn)
    chart.append(pin)
  }
  icon.onclick=open
  icon.onkeydown=e=>{if(['Enter',' '].includes(e.key))open()}
  document.getElementById('close-map').onclick=open
  document.getElementById('map-button').onclick=open
  const here=document.getElementById('here')
  return {open,modal,move(x,z){
    mini.setAttribute('transform',`translate(${-x*.84} ${-z*.84}) scale(.84)`)
    here.setAttribute('transform',`translate(${x} ${z})`)
  }}
}
