from lib import *
import heapq
def pixels(m):
    G=graph(m,26);P=set()
    for u,v,d in G.edges(data=True):P|={tuple(map(int,q)) for q in d['pts']}
    for n,d in G.nodes(data=True): # bridge junction clusters
        c=tuple(map(int,map(round,d['p'])))
        for u,v,e in G.edges(n,data=True):
            for q in (e['pts'][0],e['pts'][-1]):
                if math.dist(q,c)<14:
                    k=int(math.dist(q,c))+1
                    for i in range(k+1):P.add((round(c[0]+(q[0]-c[0])*i/k),round(c[1]+(q[1]-c[1])*i/k)))
    return P
def leg(P,a,b,used,h=None):
    D={a:0};prev={};Q=[(0,a)]
    while Q:
        d,p=heapq.heappop(Q)
        if p==b:break
        if d>D[p]:continue
        for i in range(-2,3):
            for j in range(-2,3):
                if not(i or j):continue
                q=(p[0]+i,p[1]+j)
                if q in P:
                    n=d+math.hypot(i,j)**1.15*(6 if q in used else 1)
                    if n<D.get(q,1e9):D[q]=n;prev[q]=p;heapq.heappush(Q,(n,q))
    if b not in D:return None
    o=[b]
    while o[-1]!=a:o.append(prev[o[-1]])
    return o[::-1]
def smooth(p,k=9):
    p=np.array(p,float)
    if len(p)<4:return p
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(4,int(s[-1]/6));t=np.linspace(0,s[-1],n);q=np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
    for _ in range(3):r=q.copy();r[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4;q=r
    return q
def extend(q,m,both=True):
    """skeletons stop short of the pen's end: run on to the edge of the ink, less half a pen"""
    return q
def route(P,strokes,warn=''):
    out=[];A=np.array(sorted(P))
    for st in strokes:
        if st[0]=='!':out.append(np.array([(y,x) for x,y in st[1:]],float));continue
        w=[tuple(A[np.argmin(((A-(y,x))**2).sum(1))]) for x,y in st];w=[(int(a),int(b)) for a,b in w]
        for (x,y),s in zip(st,w):
            if math.dist((y,x),s)>34:print(warn,'far',(round(x),round(y)),round(math.dist((y,x),s)))
        path=[w[0]];used=set()
        for a,b in zip(w,w[1:]):
            if a==b:continue
            L=leg(P,a,b,used)
            if L is None:print(warn,'no path',a,b);path.append(b);continue
            path+=L[1:];
            for q in L[:-4]:used|={(q[0]+i,q[1]+j) for i in(-1,0,1) for j in(-1,0,1)}
        out.append(smooth(path))
    return out
def sheetmap(n,cols=8):
    """pixel on a contact sheet -> glyph space, recomputed from the same matplotlib layout"""
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    r=math.ceil(n/cols);fig,ax=plt.subplots(r,cols,figsize=(cols*2.5,r*2.6));ax=np.array(ax).ravel()
    for i,a in enumerate(ax):
        a.axis('off')
        if i<n:a.imshow(np.zeros((560,560)));a.set_title(str(i),fontsize=8)
    plt.tight_layout(pad=.2);fig.set_dpi(72);fig.canvas.draw();H=fig.bbox.height;f=[]
    for i in range(n):
        inv=ax[i].transData.inverted().frozen();f.append(lambda x,y,inv=inv:tuple(inv.transform((x,H-y))))
    plt.close(fig);return f
def show(res,out,cols=8):
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    r=math.ceil(len(res)/cols);fig,ax=plt.subplots(r,cols,figsize=(cols*2.5,r*2.6));ax=np.array(ax).ravel();[a.axis('off') for a in ax];C=['#d00','#06c','#080','#a0a','#c60']
    for a,(t,m,ss) in zip(ax,res):
        a.imshow(~m,cmap='gray',vmin=-1.6,vmax=1)
        for k,s in enumerate(ss):
            a.plot(s[:,1],s[:,0],color=C[k%5],lw=1.6);a.text(s[0,1],s[0,0],str(k+1),color='w',fontsize=8,ha='center',va='center',bbox=dict(boxstyle='circle,pad=.15',fc=C[k%5],ec='none'))
            L=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]
            for d in np.arange(55,L[-1],70):
                i=np.searchsorted(L,d);i=min(max(i,1),len(s)-1);v=s[i]-s[i-1];a.annotate('',xy=(s[i,1]+v[1]*.6,s[i,0]+v[0]*.6),xytext=(s[i-1,1],s[i-1,0]),arrowprops=dict(arrowstyle='-|>',color=C[k%5],lw=.5,mutation_scale=9))
    plt.tight_layout(pad=.2);plt.savefig(out,dpi=72);plt.close(fig)
def build(lang,table,keys,out):
    f=sheetmap(len(keys));res=[];D={}
    for i,t in enumerate(keys):
        pl,S=outline(lang,t);m=raster(pl);P=pixels(m)
        ss=route(P,[[p if p=='!' else f[i](*p) for p in s] for s in table[t]],t);res.append((t,m,ss));D[t]=(pl,ss)
        cov=np.zeros_like(m)
        from scipy.ndimage import distance_transform_edt as E
        for s in ss:
            for a,b in zip(s,s[1:]):
                for u in np.linspace(0,1,8):
                    y,x=a+(b-a)*u;cov[int(y),int(x)]=1
        d=E(~cov);un=(m&(d>42)).sum()/m.sum()
        if un>.02:print(t,'uncovered',round(un,3))
    show(res,out);return D
if __name__=='__main__':
    from te1 import A,B;from sheet import TE
    build('te',A,TE[:24],'r1.png');build('te',B,TE[24:],'r2.png')
