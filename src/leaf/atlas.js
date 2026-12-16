import { woods, streets, annotations, mapCamera } from './cartography.js'
import { southTrack, crossings, exam, stream, trail } from './exam-ground.js'
import { buildings, sites, bridges, gardenLots } from './city.js'

export function atlas(jump) {
  const modal = document.getElementById('atlas')
  const chart = document.getElementById('chart')
  const list = document.getElementById('destinations')
  const search = document.getElementById('find-site')
  const normalize = (value) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const rows = []
  function filter() {
    const query = normalize(search.value.trim())
    for (const { row, tags } of rows) row.hidden = !tags.includes(query)
    document.getElementById('no-match').hidden = rows.some(({ row }) => !row.hidden)
  }
  search.oninput = filter
  const icon = document.querySelector('.map')
  const mini = document.getElementById('mini')
  const fit = mapCamera(chart.ownerSVGElement)
  const layer = buildings
    .map(
      (a) =>
        `<rect data-lot="${a.id}" x="${a.x - a.w / 2}" y="${a.z - a.d / 2}" width="${a.w}" height="${a.d}" rx="${a.round ? a.w / 2 : 0.9}" fill="${a.landmark ? '#ad4b32' : a.round ? '#63837c' : '#ac7951'}" stroke="#604738" stroke-width=".65"><title>${a.name}</title></rect>`,
    )
    .join('')
  const line = (n, point) =>
    Array.from({ length: n }, (_, i) =>
      point(i)
        .map((v) => v.toFixed(1))
        .join(','),
    ).join(' ')
  const water = line(88, (i) => [46 + 2 * i, stream(46 + 2 * i)])
  const road = line(40, (i) => [trail(79 + 2 * i), 79 + 2 * i])
  const southernPath = line(100, (i) => [southTrack(64 + i * 2.4), 64 + i * 2.4])
  const land = `<rect x="-600" y="-340" width="1200" height="940" fill="#50765b"/>
  <path d="M-350-193H350V-118L286-128L244-116L186-135L110-126L50-151L-31-143L-144-129L-241-134L-350-109Z" fill="#ad845c" stroke="#d7b87b" stroke-width="4"/>
  <circle cx="${exam.x}" cy="${exam.z}" r="${exam.r}" fill="#73925a" stroke="#ceb47f" stroke-width="2.2" stroke-dasharray="2.3 1.34"/>
  @TREES@
  <polyline points="${southernPath}" fill="none" stroke="#c8b579" stroke-width="4"/>
  <path d="M-286 69.5H286" stroke="#c8b579" stroke-width="4"/>
  <circle cx="133" cy="181" r="111" fill="none" stroke="#c8b579" stroke-width="3"/>
  <circle cx="133" cy="181" r="51" fill="none" stroke="#dabc80" stroke-width="3"/>
  <circle cx="133" cy="181" r="20" fill="#c5a56c"/>
  <polyline points="${road}" fill="none" stroke="#edcc91" stroke-width="4"/>
  <path d="M133 176V255 M76 184V246 M191 184V246" stroke="#dabc80" stroke-width="4"/>
  <polyline points="${water}" fill="none" stroke="#589ca3" stroke-width="8"/>
  ${crossings.map((x) => `<path d="M${x} ${stream(x) - 6}v12" stroke="#864128" stroke-width="4"/>`).join('')}
  <path d="M133 69V86" stroke="#e8ca8c" stroke-width="7"/>
  ${streets()}
  ${gardenLots.map(({ x, z }) => `<circle cx="${x}" cy="${z}" r="6.3" fill="#809757" stroke="#678650" stroke-width="1.2"/>`).join('')}
  ${bridges.map((z) => `<path d="M93 ${z}h14" stroke="#9e502f" stroke-width="5"/>`).join('')}
  <rect x="-180" y="-23" width="60" height="69" rx="14" fill="#889953"/>
  <circle cx="150" cy="13" r="21.4" fill="#bdbd79" stroke="#9c6a50" stroke-width="6"/>
  <rect x="-9" y="52" width="18" height="5" fill="#395e4c"/>${layer}`
  mini.innerHTML = land.replace('@TREES@', '')
  chart.innerHTML = land.replace('@TREES@', woods()) + annotations()
  for (const a of buildings) {
    chart.querySelector('[data-lot="' + a.id + '"]').onclick = () => {
      modal.close()
      jump(a, true)
    }
  }
  let inForest = false
  const village = document.getElementById('village-view')
  const forest = document.getElementById('forest-view')
  function page(woods) {
    const local = rows.filter((r) => r.outside === woods).map((r) => r.row)
    list.prepend(...local)
    list.scrollTop = 0
    fit(woods)
    forest.setAttribute('aria-pressed', String(woods))
    village.setAttribute('aria-pressed', String(!woods))
    document.querySelector('#atlas h2').textContent = woods ? 'Forest of Death' : 'Village map'
  }
  forest.onclick = () => page(true)
  village.onclick = () => page(false)
  function open() {
    if (modal.open) {
      modal.close()
      return
    }
    search.value = ''
    filter()
    page(inForest)
    modal.showModal()
    list.scrollTop = 0
  }
  function item(a) {
    const row = document.createElement('div')
    rows.push({ row, outside: a.z > 77, tags: normalize(a.name + ' ' + a.id + ' ' + a.kind) })
    list.append(row)
    if (a.kind !== 'open') {
      const door = document.createElement('button')
      door.dataset.door = a.id
      door.textContent = 'Door'
      door.setAttribute('aria-label', 'Door to ' + a.name)
      door.onclick = () => {
        modal.close()
        jump(a, true)
      }
      row.append(door)
    }
    return row
  }
  for (const [index, a] of sites.entries()) {
    const btn = document.createElement('button')
    const pin = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    const number = String(index + 1).padStart(2, '0')
    btn.dataset.site = a.id
    btn.innerHTML = '<small>' + number + '</small>' + a.name
    pin.innerHTML = `<circle r="6.25"/><text y="2.2" text-anchor="middle">${number}</text><title>${a.name}</title>`
    pin.setAttribute('transform', `translate(${a.x} ${a.z})`)
    btn.onclick = pin.onclick = () => {
      modal.close()
      jump(a)
    }
    pin.onmouseenter = () => {
      btn.classList.add('active')
      btn.scrollIntoView({ block: 'nearest' })
    }
    pin.onmouseleave = () => btn.classList.remove('active')
    btn.onmouseenter = () => {
      pin.classList.add('active')
    }
    btn.onmouseleave = () => pin.classList.remove('active')
    item(a).prepend(btn)
    chart.append(pin)
  }
  for (const a of buildings
    .filter((a) => !a.landmark)
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const row = item(a)
    const btn = document.createElement('button')
    btn.textContent = a.name
    btn.onclick = () => {
      modal.close()
      jump(a)
    }
    row.prepend(btn)
  }
  icon.onclick = open
  icon.onkeydown = (e) => {
    if (['Enter', ' '].includes(e.key)) open()
  }
  document.getElementById('close-map').onclick = open
  document.getElementById('map-button').onclick = open
  const here = document.getElementById('here')
  return {
    open,
    modal,
    move(x, z) {
      inForest = z > 77
      mini.setAttribute('transform', `translate(${-x * 0.84} ${-z * 0.84}) scale(.84)`)
      here.setAttribute('transform', `translate(${x} ${z})`)
    },
  }
}
