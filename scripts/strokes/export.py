import pickle,json,numpy as np,math
from scipy.ndimage import distance_transform_edt as E
from lib import raster,outline
D=pickle.load(open('D.pkl','rb'))
# अः = अ, then two dots
pl,S2=outline('sa','अः');a,S1=outline('sa','अ')
A=np.concatenate(a);B=np.concatenate(pl);r=S2/S1;am=A.min(0);bm=B.min(0)
ss=[np.c_[(s[:,0]-am[1])*r+bm[1],(s[:,1]-am[0])*r+bm[0]] for s in D['sa']['अ'][1]]
dots=sorted([c for c in pl if np.ptp(c[:,0])<90 and np.ptp(c[:,1])<90 and c[:,0].mean()>B[:,0].max()-90],key=lambda c:c[:,1].mean());print('dots',len(dots))
for c in dots:m=c.mean(0);ss.append(np.array([[m[1],m[0]-3],[m[1],m[0]+3]]))
D['sa']['अः']=(pl,ss)
def rdp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];n=np.hypot(*(b-a))
    d=np.abs((b[0]-a[0])*(p[:,1]-a[1])-(b[1]-a[1])*(p[:,0]-a[0]))/n if n>1e-6 else np.hypot(*(p-a).T)
    i=int(d.argmax())
    return np.vstack([rdp(p[:i+1],e)[:-1],rdp(p[i:],e)]) if d[i]>e else np.array([a,b])
out={}
for l in D:
    out[l]={}
    for t,(pl,ss) in D[l].items():
        m=raster(pl);d=E(m);pts=np.concatenate(ss).astype(int);w=2*np.median([d[min(559,max(0,y)),min(559,max(0,x))] for y,x in pts])
        o=''.join('M'+' '.join(f'{x:.0f} {y:.0f}' for x,y in rdp(np.array(c),.7))+'Z' for c in pl)
        st=[]
        for s in ss:
            if len(s)>4:s=s[::2] if len(s)%2 else np.vstack([s[::2],s[-1:]])
            st.append([int(round(v)) for y,x in s for v in(x,y)])
        out[l][t]={'w':int(round(w)),'o':o,'s':st}
json.dump(out,open('../../content/strokes.json','w'),ensure_ascii=False,separators=(',',':'))
print({l:len(out[l]) for l in out})
