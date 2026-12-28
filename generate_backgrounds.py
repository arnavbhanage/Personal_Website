import numpy as np
from PIL import Image
w,h=2400,1600
x=np.linspace(0,1,w,dtype='f')[None,:]
y=np.linspace(0,1,h,dtype='f')[:,None]
def ramp(t,stops):
    p,c=zip(*stops)
    rgb=np.array([list(bytes.fromhex(s)) for s in c])
    return np.stack([np.interp(t,p,v) for v in rgb.T],-1).astype('f')
def fold(t,light,black,blur=.002):
    global a
    mix=np.clip(.5+t/blur,0,1)[...,None]
    a+=mix*(ramp(t,black if dark else light)-a)
for dark in (0,1):
    a=ramp(y+.15*x,[(0,'57575c'),(.22,'27272c'),(.45,'17171b')] if dark else [(0,'f5f9fe'),(.22,'dde3f0'),(.45,'a3b6dd')])
    t=y-.11-.12*np.sin(3*x+.1)
    fold(t,[(0,'ffffff'),(.01,'e5edff'),(.07,'cddbf7'),(.19,'f5f9fe'),(.38,'eaf1ff'),(.6,'acbfea')],[(0,'87888e'),(.012,'45464d'),(.05,'626368'),(.14,'35363c'),(.33,'23242a'),(.58,'4a4b54')],.006)
    t=(y-.655+.43*x**2.55)/(1+.65*x)
    fold(t,[(-.004,'ffffff'),(0,'ffffff'),(.006,'dcebff'),(.047,'abc9ff'),(.11,'89abf3'),(.215,'e0eeff'),(.36,'839afe'),(.55,'5355cb')],[(0,'fafaff'),(.005,'93949c'),(.015,'090910'),(.04,'1f2029'),(.17,'030304'),(.37,'15151b')],.006)
    t=(y-.81+.30*np.sin(3.45*x-2.05))/(.75+.55*x)
    fold(t,[(0,'ffffff'),(.006,'dadaff'),(.03,'909bff'),(.09,'5856df'),(.21,'a8c6ff'),(.34,'736bf1'),(.55,'414abb')],[(0,'66676d'),(.014,'8e9097'),(.05,'3e3f46'),(.12,'111217'),(.27,'030304')],.009)
    a+=np.random.default_rng(1).normal(0,2.5,(h,w,1))
    im=Image.fromarray(a.clip(0,255).astype('uint8'))
    im.save(('black-satin' if dark else 'clear-wave')+'.webp',quality=89)
