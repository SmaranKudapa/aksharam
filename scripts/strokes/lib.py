import uharfbuzz as hb,numpy as np,networkx as nx,math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from skimage.morphology import skeletonize
from skimage.draw import polygon
F={}
for l in('te','sa'):
    t=TTFont(l+'.ttf');F[l]=(t,t.getGlyphSet(),hb.Font(hb.Face(hb.Blob.from_file_path(l+'.ttf'))),t.getGlyphOrder())
def outline(lang,text):
    t,gs,hf,go=F[lang];b=hb.Buffer();b.add_str(text);b.guess_segment_properties();hb.shape(hf,b);x=0;y=0;polys=[]
    class Flat:
        pass
    import pathops
    path=pathops.Path();pen=path.getPen()
    for g,p in zip(b.glyph_infos,b.glyph_positions):
        from fontTools.pens.recordingPen import DecomposingRecordingPen as R
        r=R(gs);gs[go[g.codepoint]].draw(r);r.replay(TransformPen(pen,(1,0,0,1,x+p.x_offset,y+p.y_offset)));x+=p.x_advance
    path.simplify(fix_winding=True)
    from fontTools.pens.basePen import BasePen
    class Pn(BasePen):
        def _moveTo(s,p):s.c=[p]
        def _lineTo(s,p):s.c.append(p)
        def _curveToOne(s,a,b,c):
            p=s.c[-1]
            for i in range(1,11):
                u=i/10;s.c.append(tuple((1-u)**3*p[k]+3*(1-u)**2*u*a[k]+3*(1-u)*u*u*b[k]+u**3*c[k] for k in(0,1)))
        def _closePath(s):polys.append(s.c)
        _endPath=_closePath
    path.draw(Pn(None))
    a=np.array([q for c in polys for q in c]);x0,y0=a.min(0);x1,y1=a.max(0);S=480/max(x1-x0,y1-y0)
    ox=(560-(x1-x0)*S)/2;oy=(560-(y1-y0)*S)/2
    return [np.array([((px-x0)*S+ox,(y1-py)*S+oy) for px,py in c]) for c in polys],S
def raster(polys):
    # nonzero winding
    w=np.zeros((560,560),int)
    for c in polys:
        a=np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1]);rr,cc=polygon(c[:,1],c[:,0],w.shape);w[rr,cc]+=1 if a>0 else -1
    return w!=0
N8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def graph(m,prune):
    """skeleton as a graph: nodes = ends and junctions, edges = pixel paths"""
    sk=skeletonize(m);P={(int(y),int(x)) for y,x in zip(*np.nonzero(sk))}
    nb=lambda p:[(p[0]+a,p[1]+b) for a,b in N8 if (p[0]+a,p[1]+b) in P]
    J={p for p in P if len(nb(p))>=3};seen=set();cl=[]
    for p in J:
        if p in seen:continue
        st=[p];c=[]
        while st:
            q=st.pop()
            if q in seen:continue
            seen.add(q);c.append(q);st+=[r for r in nb(q) if r in J]
        cl.append(c)
    G=nx.MultiGraph();own={}
    for i,c in enumerate(cl):
        G.add_node(i,p=tuple(np.mean(c,0)));[own.__setitem__(q,i) for q in c]
    k=len(cl)
    for p in P:
        if p not in J and len(nb(p))==1:G.add_node(k,p=p);own[p]=k;k+=1
    done=set()
    for s,i in list(own.items()):
        for q in nb(s):
            if q in own:
                if own[q]!=i and not G.has_edge(i,own[q]):G.add_edge(i,own[q],pts=[s,q])
                continue
            if q in done:continue
            path=[s,q];done.add(q);prev=s;cur=q
            while True:
                n=[r for r in nb(cur) if r!=prev and r not in path[-3:]]
                e=[r for r in n if r in own]
                if e:path.append(e[0]);break
                n=[r for r in n if r not in done]
                if not n:break
                prev,cur=cur,n[0];done.add(cur);path.append(cur)
            j=own.get(path[-1])
            if j is None:continue
            G.add_edge(i,j,pts=path)
    left=P-done-set(own)
    # closed loops without any node
    while left:
        s=next(iter(left));path=[s];left.discard(s);cur=s
        while True:
            n=[r for r in nb(cur) if r in left]
            if not n:break
            cur=n[0];left.discard(cur);path.append(cur)
        if len(path)>20:G.add_node(k,p=s);G.add_edge(k,k,pts=path+[s]);k+=1
    ln=lambda pts:sum(math.dist(a,b) for a,b in zip(pts,pts[1:]))
    ch=True
    while ch:
        ch=False
        for u,v,key,d in list(G.edges(keys=True,data=True)):
            for a,b in((u,v),(v,u)):
                if u!=v and G.degree(a)==1 and G.degree(b)>=3 and ln(d['pts'])<prune:G.remove_node(a);ch=True;break
            if ch:break
        # merge degree-2 nodes
        for n in list(G):
            if G.degree(n)==2 and not G.has_edge(n,n):
                (a,_,k1,d1),(b,_,k2,d2)=[(v,u,k,d) for u,v,k,d in G.edges(n,keys=True,data=True)]
                p1=d1['pts'] if math.dist(d1['pts'][-1],G.nodes[n]['p'])<math.dist(d1['pts'][0],G.nodes[n]['p']) else d1['pts'][::-1]
                p2=d2['pts'] if math.dist(d2['pts'][0],G.nodes[n]['p'])<math.dist(d2['pts'][-1],G.nodes[n]['p']) else d2['pts'][::-1]
                if a==b and len(p1)==len(p2) and p1==p2[::-1]:continue
                G.remove_node(n);G.add_edge(a,b,pts=p1+p2);ch=True;break
    return nx.convert_node_labels_to_integers(G,ordering='sorted')
