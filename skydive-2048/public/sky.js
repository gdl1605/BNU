// Draw the skyline at a low native resolution to keep the pixel art crisp.
function landscape() {
  const sky = document.querySelector('#sky')
  const ctx = sky.getContext('2d')
  const size = Math.max(2, Math.round(innerWidth / 440))
  const w = sky.width = Math.ceil(innerWidth / size)
  const h = sky.height = Math.ceil(innerHeight / size)
  function box(x,y,width,height,color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))
  }
  const gradient = ctx.createLinearGradient(0,0,0,h*.88)
  gradient.addColorStop(0,'#69bdfe')
  gradient.addColorStop(.65,'#b0e7ff')
  gradient.addColorStop(1,'#fff7c4')
  box(0,0,w,h,gradient)
  function cloud(x,y,s) {
    for (const [offset,color] of [[3,'#bfe4f7'],[0,'#fffeef']]) {
      for (const [a,b,c] of [[0,3,79],[4,7,68],[12,11,51],[17,14,16],[30,17,24],[34,21,15],[61,9,8]]) {
        box(x+a*s,y-b*s+offset*s,c*s,b*s,color)
      }
    }
    box(x-8*s,y+5*s,22*s,2*s,'#fffeef')
    box(x+56*s,y+6*s,31*s,s,'#fffeef')
  }
  cloud(-22,h*.31,1.1)
  cloud(w*.42,h*.19,.65)
  cloud(w*.90,h*.38,1.3)
  cloud(w*.06,h*.56,.65)
  cloud(w*.46,h*.65,1.15)
  cloud(-34,h*.72,1.6)
  cloud(w*.81,h*.69,1.6)
  for (const [x,y] of [[.125,.4],[.43,.26],[.51,.46],[.94,.55],[.23,.16],[.075,.61],[.76,.13]]) {
    box(x*w-3,y*h,7,1,'#fffde2')
    box(x*w,y*h-3,1,7,'#fffde2')
    box(x*w-1,y*h-1,3,3,'#fffde2')
  }
  let seed=165
  const random = () => (seed=seed*16807%2147483647)/2147483647
  for (const [cx,cy] of [[.02,.69],[.28,.8],[.75,.74],[.96,.65],[.14,.71],[.87,.76],[.53,.78]]) {
    for(let x=0;x<w;x++) {
      const d=x-w*cx, top=cy*h+Math.abs(d)*.82+Math.sin(x*.27)*1.6
      const shade=d>Math.sin(x*.4)*5
      box(x,top,1,h,shade?'#78b5d9':'#91c9e5')
      if(Math.abs(d)<h*.064+random()*5) box(x,top,1,Math.max(0,h*.061-Math.abs(d)*.6+random()*4),shade?'#cfebfa':'#fffef0')
    }
  }
  for (let layer=0;layer<3;layer++) {
    const color=['#64afb8','#408fa0','#20627b'][layer]
    for(let x=0;x<w;x++){
      const y=h*(.86+layer*.077-.072*Math.cos(x/w*Math.PI*2)) + 5*Math.sin(x*.053+layer)
      box(x,y,1,h,color)
      if(random()<.18){
        const height=4+Math.round(random()*(layer+1)*6)
        for(let j=0;j<height;j++){
          const width=Math.floor(j*.22+(j%5)*.4)
          box(x-width,y-height+j,2*width+1,1,color)
        }
      }
    }
  }
}
landscape()
window.addEventListener('resize',landscape)
