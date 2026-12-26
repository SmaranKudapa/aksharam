# Carry the hand-routed pen paths from one font to another: warp the old skeleton onto the new one
# (coherent point drift), then settle each path onto the middle of the new strokes.
import pickle,json,sys,numpy as np
from scipy.ndimage import distance_transform_edt as EDT
from scipy.spatial import cKDTree
from skimage.morphology import skeletonize
from PIL import Image,ImageDraw,ImageFont
import lib,uharfbuzz as hb
from fontTools.ttLib import TTFont
D=pickle.load(open('D2.pkl','rb'))
def load(suf):
    for l in('te','sa'):
        t=TTFont(l+suf+'.ttf');lib.F[l]=(t,t.getGlyphSet(),hb.Font(hb.Face(hb.Blob.from_file_path(l+suf+'.ttf'))),t.getGlyphOrder())
def sk(m,n=420):
    p=np.argwhere(skeletonize(m)).astype(float);r=np.random.default_rng(1);return p[r.permutation(len(p))[:n]]
def norm(polys):
    a=np.concatenate(polys)[:,::-1];return a.min(0),np.maximum(a.max(0)-a.min(0),1)
def cpd(X,Y,beta=.22,lam=2.,w=.05,it=70): # moves Y onto X, returns the warp
    G=np.exp(-((Y[:,None]-Y[None])**2).sum(2)/(2*beta**2));W=np.zeros_like(Y);T=Y.copy();s2=((X[:,None]-Y[None])**2).sum(2).mean()/2
    for _ in range(it):
        d=((X[:,None]-T[None])**2).sum(2);P=np.exp(-d/(2*s2));P/=P.sum(1,keepdims=True)+(2*np.pi*s2)*w/(1-w)*len(Y)/len(X)+1e-12
        P1=P.sum(0);W=np.linalg.solve(P1[:,None]*G+lam*s2*np.eye(len(Y)),P.T@X-P1[:,None]*Y);T=Y+G@W
        s2=max(1e-5,(P*((X[:,None]-T[None])**2).sum(2)).sum()/(P.sum()*2))
    return lambda q:q+np.exp(-((q[:,None]-Y[None])**2).sum(2)/(2*beta**2))@W
def smooth(q,k=1):
    for _ in range(k):
        r=q.copy();r[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4;q=r
    return q
def resample(q,step=9):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=max(2,int(s[-1]/step)+1);t=np.linspace(0,s[-1],n);return np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])]
def refit(old,new):
    (pl,ss)=old;mo=lib.raster(pl);mn=lib.raster(new);a0,a1=norm(pl);b0,b1=norm(new)
    Y=(sk(mo)-a0)/a1;X=(sk(mn)-b0)/b1;f=cpd(X,Y);S=np.argwhere(skeletonize(mn)).astype(float);kt=cKDTree(S);d=EDT(mn);out=[];miss=[]
    for s in ss:
        q=f((np.asarray(s,float)-a0)/a1)*b1+b0
        if len(s)>2 or np.hypot(*(q[-1]-q[0]))>20:
            q=resample(q,8);straight=len(s)==2
            for _ in range(12):
                g,i=kt.query(q);pull=np.where(g[:,None]<26,S[i]-q,0);q=smooth(q+pull*.5,2)
            if straight: # a ruled line stays ruled
                c=q.mean(0);v=np.linalg.svd(q-c)[2][0];v=v if (q[-1]-q[0])@v>0 else -v;t=(q-c)@v;q=np.array([c+v*t.min(),c+v*t.max()])
            if len(q)>2: # run each end on to the tip of the ink
                pass
            q=resample(q,9)
        out.append(q)
    return out,mn,d
def widths(q,d):
    ij=np.clip(np.round(q).astype(int),2,557);w=np.array([2*d[y-2:y+3,x-2:x+3].max() for y,x in ij]);w=np.maximum(w,8)
    p=np.pad(w,3,'edge');return np.max([p[i:i+len(w)] for i in range(7)],0)
if __name__=='__main__':
    load('-tiro');R={'te':{},'sa':{}}
    for l in D:
        for t,o in D[l].items():
            new=lib.outline(l,t)[0];q,m,d=refit(o,new);R[l][t]=(new,q,[widths(s,d) for s in q],m)
    pickle.dump(R,open('T.pkl','wb'))
    ft=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
    for l in R:
        its=list(R[l].items());C=10;im=Image.new('RGB',(C*180,-(-len(its)//C)*180),'white');dr=ImageDraw.Draw(im);k=180/560
        for i,(t,(new,q,w,m)) in enumerate(its):
            ox,oy=i%C*180,i//C*180;im.paste(Image.fromarray(np.where(m,205,255).astype('uint8')).resize((180,180)),(ox,oy))
            cov=Image.new('L',(560,560));cd=ImageDraw.Draw(cov)
            for s,ww in zip(q,w):
                for (a,b),r in zip(s,ww*.62):cd.ellipse((b-r,a-r,b+r,a+r),fill=255)
                P=[tuple(map(float,(y,x))) for x,y in s];cd.line(P,fill=255,width=int(np.median(ww)*1.2))
            un=(m&(np.asarray(cov)==0)).sum()/m.sum()
            for j,s in enumerate(q):
                col=['#c00','#06c','#080','#a0a','#d70','#088'][j%6];P=[(ox+x*k,oy+y*k) for y,x in s];dr.line(P,fill=col,width=2);dr.text((P[0][0]-4,P[0][1]-8),str(j+1),fill=col,font=ft)
                a,b=np.array(P[-1]),np.array(P[max(0,len(P)-3)]);v=(a-b)/(np.hypot(*(a-b))+1e-6);n=np.array([-v[1],v[0]]);dr.polygon([tuple(a+v*7),tuple(a+n*5),tuple(a-n*5)],fill=col)
            if un>.02:dr.text((ox+4,oy+4),f'{un*100:.0f}%',fill='red',font=ft)
            dr.rectangle((ox,oy,ox+179,oy+179),outline='#ddd')
        im.save(f't-{l}.png')
