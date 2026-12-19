"""Overlay collisions of the displayed tree trunks on the preserved nav.bin.
Run after navigation.py. Skips leaf clusters, shrubs, and ground cover.
"""
from pathlib import Path
import numpy as np
import foliage
from navigation import cell, WIDTH, HEIGHT, NO, ROOT

def bake():
    src=np.fromfile(ROOT/'nav.bin',dtype='<i2').reshape(HEIGHT,WIDTH)
    nav=src.copy()
    n=0
    for p,_,_,_,kind,mats,_ in foliage.batches():
        # The BNU botanical prototypes are Z-up locally before their transforms.
        if kind!=0 or np.ptp(p[:,2])<3:continue
        # Estimate the main trunk radius from its low vertices, independent of
        # upper branches. Suppress exaggerated buttress flare at ground level.
        low=p[(p[:,2]>0.12)&(p[:,2]<1.35),:2]
        radius=np.quantile(np.linalg.norm(low,axis=1),.76) if len(low) else .19
        radius=np.clip(radius,.12,.30)
        for m in mats:
            x,y,z=m[:,3]
            j,i=cell(x,z)
            if not(0<=j<HEIGHT and 0<=i<WIDTH): continue
            # Separate footprints so the player's camera cannot enter the bark.
            r=.22+radius*max(np.linalg.norm(m[:,0]),np.linalg.norm(m[:,1]))
            l,b=max(i-6,0),max(j-6,0)
            rr,bb=min(i+7,WIDTH),min(j+7,HEIGHT)
            xx=np.arange(l,rr)*.25-309.875-x
            zz=np.arange(b,bb)*.25-408.875-z
            nav[b:bb,l:rr][zz[:,None]**2+xx[None,:]**2<=r*r]=NO
            n+=1
    changes=src!=nav
    assert np.all(nav[changes]==NO)
    print(n,'trunks;',changes.sum(),'newly blocked 25cm cells')
    for x,z in [(156,-34),(112,-119),(-111,-264),(-35,-12),(-51,-12),(-240,-216),(0,-315)]:
        print((x,z),int(nav[cell(x,z)]))
    temp=ROOT/'cache'/'nav_trees.partial';temp.parent.mkdir(exist_ok=True)
    nav.tofile(temp)
    temp.replace(ROOT/'nav_trees.bin')

if __name__=='__main__':
    bake()
