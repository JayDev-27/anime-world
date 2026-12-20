// Short, repeatable activities. The first clear pays once per room and
// never touches the campaign journal.
const activities = {
  Practice: ['Target drill', 'XBXBX', 'Strike X · Guard B'],
  Instructor: ['Sparring drill', 'BBXXBX', 'Strike X · Guard B'],
  Carving: ['Fit a puppet arm', 'ZXZXX', 'Turn Z · Lock X'],
  Artisan: ['Repair a puppet', 'XZZXZ', 'Turn Z · Lock X'],
  Medic: ['Prepare a field kit', 'ZXXZ', 'Pack Z · Seal X'],
  Herbs: ['Sort the herbs', 'ZXZZ', 'Dry Z · Store X'],
  Teacher: ['Copy hand signs', 'ZBXZ', 'Left Z · Centre B · Right X'],
  Study: ['Transcribe a scroll', 'ZBXBX', 'Left Z · Centre B · Right X'],
  Captain: ['Decode patrol flags', 'XBZX', 'West Z · Gate B · East X'],
  Armour: ['Fit shoulder plates', 'XXZZX', 'Buckle X · Tighten Z'],
  Weaving: ['Work the loom', 'ZXZXZ', 'Left Z · Right X'],
  Weaver: ['Set the warp', 'ZZXXZ', 'Left Z · Right X'],
  Kitchen: ['Bake flatbread', 'ZXXZ', 'Knead Z · Turn X'],
  Supply: ['Load a caravan', 'ZXBB', 'Pack Z · Stack X · Tie B'],
  Quartermaster: ['Check the cargo', 'XZZB', 'Pack Z · Stack X · Tie B'],
}
export function activity(room) {
  return activities[room?.role]
}
export function jobs(mission) {
  let run
  function begin(room) {
    const lesson = activity(room)
    if (!lesson) return
    run = { room, lesson, elapsed: 0, step: 0 }
  }
  function update(room, dt, key = '') {
    if (!run) return ''
    if (room?.id !== run.room.id) {
      run = null
      return ''
    }
    const [name, sequence, hint] = run.lesson
    run.elapsed += dt
    if (run.elapsed >= 9 || (key && key !== sequence[run.step])) {
      run = null
      return 'Try again with P'
    }
    if (key) run.step++
    if (run.step === sequence.length) {
      run = null
      if (mission.data.jobs.includes(room.id))
        return name + ' · Practice complete'
      mission.data.jobs.push(room.id)
      mission.data.coins++
      mission.save()
      return name + ' · Earned one coin'
    }
    return (
      name +
      '   ' +
      sequence.slice(run.step).split('').join('  ') +
      '    ' +
      hint +
      '    ' +
      Math.ceil(9 - run.elapsed) +
      ' s'
    )
  }
  return {
    begin,
    update,
    get active() {
      return !!run
    },
  }
}
