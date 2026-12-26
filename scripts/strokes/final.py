import pickle,json,sys
from match import *
from hand import TE,SA
import route as rt
def dense(q):return resample(np.asarray(q,float),9) if np.hypot(*(np.asarray(q[-1])-q[0]))>20 or len(q)>2 else np.asarray(q,float)
def rdp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];n=np.hypot(*(b-a));dd=np.abs((b[0]-a[0])*(p[:,1]-a[1])-(b[1]-a[1])*(p[:,0]-a[0]))/n if n>1e-6 else np.hypot(*(p-a).T);i=int(dd.argmax())
    return np.vstack([rdp(p[:i+1],e)[:-1],rdp(p[i:],e)]) if dd[i]>e else np.array([a,b])
out={}
for l,T in(('te',TE),('sa',SA)):
    R=pickle.load(open(f'T-{l}.pkl','rb'));out[l]={}
    for i,(t,(new,q,w,m)) in enumerate(list(R.items())):
        d=EDT(m)
        if i in T:
            st=[['!',*[(a*2,b*2) for a,b in s[1:]]] if s[0]=='!' else [(a*2,b*2) for a,b in s] for s in T[i]]
            q=rt.route(rt.pixels(m),st,f'{l}{i}{t}')
        q=[dense(s) for s in q];w=[widths(s,d) for s in q];R[t]=(new,q,w,m)
        out[l][t]={'w':int(np.median(np.concatenate(w))),'o':''.join('M'+' '.join(f'{x:.0f} {y:.0f}' for x,y in rdp(np.array(c),.6))+'Z' for c in new),'s':[[int(round(v)) for (y,x),r in zip(s,ww) for v in(x,y,r)] for s,ww in zip(q,w)]}
    sheet(R,l)
json.dump(out,open('../../content/strokes.json','w'),ensure_ascii=False,separators=(',',':'));print({l:len(out[l]) for l in out})
