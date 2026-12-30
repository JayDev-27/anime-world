import { gameSound } from '../../../../shared/sound.ts'

// Filtered mechanical rattle and low impacts share the realm's mute bus.
export function mechanisms() {
  let buffer,remaining=0
  return (dt,volume,court,phase,p)=>{
    remaining-=dt
    if(remaining>0 || !volume || p.x<600) return
    const sea=court.escape.state
    const active=Math.abs(p.z+460)<140 && !sea.disabled && sea.gap!==(sea.open?25:0)
    const span=Math.abs(p.z+295)<65 && sea.span!==Number(sea.split)
    const bridge=Math.abs(p.z+206)<65 && ['raising','lowering'].includes(court.bridge.state.phase)
    const gate=court.entry.doors.some(d=>Math.abs(p.z-d.plane)<28 && ['opening','closing'].includes(d.phase))
    const shell=phase===2 || phase===3
    if(!(active || span || bridge || gate || shell || phase===1)) return
    const bus=gameSound()
    if(!bus) return
    const {context,output}=bus
    if(!buffer) {
      buffer=context.createBuffer(1,context.sampleRate,context.sampleRate)
      const wave=buffer.getChannelData(0)
      for(let i=0;i<wave.length;i++) wave[i]=Math.random()*2-1
    }
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain()
    const t=context.currentTime
    source.buffer=buffer
    filter.type='lowpass'
    filter.frequency.setValueAtTime(shell?900:phase===1?1600:520,t)
    filter.frequency.exponentialRampToValueAtTime(shell?70:145,t+0.38)
    filter.Q.value=phase===1?14:2
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(shell?0.32:0.086,t+0.014)
    gain.gain.exponentialRampToValueAtTime(0.0001,t+(shell?0.97:0.44))
    source.connect(filter).connect(gain).connect(output)
    source.start(t)
    source.stop(t+1)
    remaining=shell?2.1:phase===1?0.9:0.31
  }
}
