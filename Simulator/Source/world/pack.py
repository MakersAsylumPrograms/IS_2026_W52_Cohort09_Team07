import numpy as np,zlib,base64,json,io
from PIL import Image
h=np.fromfile('h.f32','<f4').reshape(2048,2048);q=np.round((h+60)*3).astype('i4')
p=np.zeros_like(q);p[1:,1:]=q[1:,:-1]+q[:-1,1:]-q[:-1,:-1];p[0,1:]=q[0,:-1];p[1:,0]=q[:-1,0]
d=q-p;z=np.where(d>=0,2*d,-2*d-1);assert z.max()<65536
c=zlib.compress((z&255).astype('u1').tobytes()+(z>>8).astype('u1').tobytes(),9);print('height',len(c),z.max(),np.log2(1+z).mean())
b=np.fromfile('b.rgb','u1').reshape(1024,1024,3);o=io.BytesIO();Image.fromarray(b).save(o,'WEBP',quality=80,method=6);print('bake',len(o.getvalue()))
json.dump({'h':base64.b64encode(c).decode(),'b':base64.b64encode(o.getvalue()).decode()},open('world.json','w'))
