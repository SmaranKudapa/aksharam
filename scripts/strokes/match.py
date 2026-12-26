import pickle,sys,numpy as np
from refit import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
def follow(q,S,gd,pr,step=13): # best walk along the skeleton that stays near the warped path (Viterbi)
    q=resample(q,step);kt=cKDTree(S);C=[];
    for p in q:
        i=kt.query_ball_point(p,46);i=np.array(i if i else [kt.query(p)[1]]);
        if len(i)>45:i=i[np.argsort(((S[i]-p)**2).sum(1))][::max(1,len(i)//45)]
        C.append(i)
    em=lambda k:(((S[C[k]]-q[k])**2).sum(1))/18**2
    c=em(0);B=[]
    for k in range(1,len(q)):
        v=q[k]-q[k-1];dis=S[C[k]][:,None]-S[C[k-1]][None];g=gd[np.ix_(C[k],C[k-1])];g=np.where(np.isfinite(g),g,400)
        t=((dis-v)**2).sum(2)/8**2+np.abs(g-np.hypot(*v))/8;a=t+c[None];b=a.argmin(1);B.append(b);c=a.min(1)+em(k)
    j=int(c.argmin());I=[C[-1][j]]
    for k in range(len(B)-1,-1,-1):j=B[k][j];I.append(C[k][j])
    I=I[::-1];P=[S[I[0]]]
    for a,b in zip(I,I[1:]):
        if a==b:continue
        if not np.isfinite(gd[a,b]) or gd[a,b]>90:P.append(S[b]);continue
        t=[b]
        while t[-1]!=a:t.append(pr[a,t[-1]])
        P+=[S[x] for x in t[::-1][1:]]
    P=np.array(P);return smooth(resample(P,6),5) if len(P)>2 else P
def ruled(m,q,ax): # the middle of a bar or stem near q; ax=1 horizontal, 0 vertical
    M=m if ax else m.T;c=q.mean(0) if ax else q.mean(0)[::-1];best=[]
    ln=abs(q[1]-q[0]).max()
    for y in range(max(0,int(c[0])-45),min(559,int(c[0])+46)):
        r=M[y];e=np.flatnonzero(np.diff(np.r_[0,r.astype(int),0]));
        for a,b in zip(e[::2],e[1::2]):
            if a-25<c[1]<b+25:best.append((b-a,y,a,b))
    if not best:return None
    L=max(b[0] for b in best);ok=[b for b in best if b[0]>.86*L];ys=[b[1] for b in ok]
    # nearest contiguous band
    if L<.55*ln:return None
    y=np.mean(ys);a=np.median([b[2] for b in ok]);b=np.median([b[3] for b in ok]);p=np.array([[y,a+6],[y,b-6]]);p=p if ax else p[:,::-1]
    return p if (p[1]-p[0])@(q[1]-q[0])>0 else p[::-1]
def fit(old,new):
    pl,ss=old;mo=lib.raster(pl);mn=lib.raster(new);a0,a1=norm(pl);b0,b1=norm(new);f=cpd((sk(mn)-b0)/b1,(sk(mo)-a0)/a1);d=EDT(mn)
    S=np.argwhere(skeletonize(mn)).astype(float);pp=np.array(list(cKDTree(S).query_pairs(1.5)));w=np.hypot(*(S[pp[:,0]]-S[pp[:,1]]).T);G=coo_matrix((w,pp.T),shape=(len(S),)*2).tocsr();gd,pr=dijkstra(G,directed=False,return_predecessors=True);out=[]
    for s in ss:
        s=np.asarray(s,float);v=np.abs(s[-1]-s[0]);q=f((s-a0)/a1)*b1+b0;L=np.hypot(*v)
        if len(s)==2 and L<10:c=S[cKDTree(S).query(q.mean(0))[1]];out.append(np.array([c-[0,3],c+[0,3]]));continue
        if len(s)==2 and L>60 and min(v)<.12*max(v):
            r=ruled(mn,q,int(v[1]>v[0]))
            if r is not None:out.append(r);continue
        out.append(follow(q,S,gd,pr))
    return out,mn,d
def sheet(R,l,C=10,labels=False):
    ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15);its=list(R.items());im=Image.new('RGB',(C*180,-(-len(its)//C)*180),'white');dr=ImageDraw.Draw(im);k=180/560
    for i,(t,(new,q,w,m)) in enumerate(its):
        ox,oy=i%C*180,i//C*180;im.paste(Image.fromarray(np.where(m,205,255).astype('uint8')).resize((180,180)),(ox,oy));cov=Image.new('L',(560,560));cd=ImageDraw.Draw(cov)
        for s,ww in zip(q,w):
            s=np.asarray(s);n=max(2,int(np.hypot(*(s[-1]-s[0]))/6)) if len(s)==2 else len(s);z=np.linspace(s[0],s[-1],n) if len(s)==2 else s;zw=np.full(n,max(ww)) if len(s)==2 else ww
            for (a,b),r in zip(z,zw*.62):cd.ellipse((b-r,a-r,b+r,a+r),fill=255)
        un=(m&(np.asarray(cov)==0)).sum()/m.sum()
        for j,s in enumerate(q):
            col=['#c00','#06c','#080','#a0a','#d70','#088','#555','#000'][j%8];P=[(ox+x*k,oy+y*k) for y,x in s];dr.line(P,fill=col,width=2);dr.text((P[0][0]-4,P[0][1]-8),str(j+1),fill=col,font=ft)
            a,b=np.array(P[-1]),np.array(P[max(0,len(P)-3)]);v=(a-b)/(np.hypot(*(a-b))+1e-6);n=np.array([-v[1],v[0]]);dr.polygon([tuple(a+v*7),tuple(a+n*5),tuple(a-n*5)],fill=col)
        dr.text((ox+3,oy+163),str(i),fill='#999',font=ft)
        if un>.03:dr.text((ox+4,oy+4),f'{un*100:.0f}%',fill='red',font=ft)
        dr.rectangle((ox,oy,ox+179,oy+179),outline='#ddd')
    im.save(f't-{l}.png')
if __name__=='__main__':
    l=sys.argv[1];load('-tiro');R={}
    for t,o in D[l].items():new=lib.outline(l,t)[0];q,m,d=fit(o,new);R[t]=(new,q,[widths(s,d) for s in q],m)
    pickle.dump(R,open(f'T-{l}.pkl','wb'));sheet(R,l)
