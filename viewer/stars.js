import * as T from 'three';

// The same sky is shared by the plaza, the walking route and all twelve viewpoints.
export function eveningSky() {
  const canvas = document.createElement('canvas');
  canvas.width = 3072;
  canvas.height = 1536;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0,0,0,900);
  for(const [offset,color] of [[0,'#040925'],[.6,'#122558'],[.78,'#324a84'],[.86,'#bd8293'],[1,'#232944']])
    sky.addColorStop(offset,color);
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,3072,1536);
  let seed = 1272;
  const rand = () => (seed = seed*16807%2147483647)/2147483647;
  for (let i=0; i<9500; i++) {
    const x = 3072*rand();
    const y = i<5000 ? rand()*750 : 465+125*Math.cos(x*Math.PI/768)+(rand()+rand()-1)*130;
    const r = .25 + rand()**8*1.35;
    ctx.globalAlpha = (.3+rand()*.7)*Math.max(0,Math.min(1,(760-y)/110));
    ctx.fillStyle = i%3 ? '#eaf6ff' : '#ffddaa';
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const x=1010, y=555;
  const moon = ctx.createRadialGradient(x,y,0,x,y,148);
  moon.addColorStop(0,'#fff7d8');
  moon.addColorStop(.19,'#fff3c6');
  moon.addColorStop(.20,'#ffe1a85e');
  moon.addColorStop(.48,'#facfc323');
  moon.addColorStop(1,'#d3cdff00');
  ctx.fillStyle=moon;
  ctx.fillRect(x-148,y-148,296,296);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.mapping = T.EquirectangularReflectionMapping;
  return texture;
}

// Three intertwining chains of warm lights suspended over the real plaza.
export function constellation() {
  const group = new T.Group();
  const geometry = new T.IcosahedronGeometry(1, 1);
  const light = new T.MeshBasicMaterial({color:0xffe1a0, toneMapped:false, fog:false});
  const lamps = new T.InstancedMesh(geometry,light,3*120);
  const matrix = new T.Matrix4();
  for(let i=0;i<lamps.count;i++) {
    const t = i%120/119, a = t*2*Math.PI, strand = Math.floor(i/120);
    const radius = .065+.095*(.5+.5*Math.cos(18*a));
    matrix.makeScale(radius,radius,radius);
    matrix.setPosition((t-.5)*110, 14+15*Math.sin(Math.PI*t)+3*Math.sin(3*a+strand*2.094),
      -56+6*Math.cos(3*a+strand*2.094));
    lamps.setMatrixAt(i,matrix);
  }
  group.add(lamps);
  const glow = new T.PointLight(0xffb557, 1750, 58);
  glow.position.set(0,14,-49);
  group.add(glow);
  return group;
}
