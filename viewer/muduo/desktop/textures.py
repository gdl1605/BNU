from pathlib import Path
import subprocess as sp, foliage
base=Path('cache')
with open(base/'textures.bin','wb') as file:
 file.write(bytes(foliage.mask()))
 for asset,w,h in [('stone.jpg',1024,1024),('gravel.jpg',1024,1024),('turf.jpg',1024,1024),('flag.tex',768,512),('amber.hdr',2048,1024)]:
  data=sp.check_output(['magick','models/'+asset,'-colorspace','sRGB','-resize',f'{w}x{h}!','-depth','8','RGB:-'])
  assert len(data)==w*h*3
  file.write(data)
