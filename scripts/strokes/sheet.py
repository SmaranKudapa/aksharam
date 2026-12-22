import sys
from lib import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
def sheet(lang,items,out,cols=8):
    r=math.ceil(len(items)/cols);fig,ax=plt.subplots(r,cols,figsize=(cols*2.5,r*2.6));ax=np.array(ax).ravel();[a.axis('off') for a in ax]
    for i,t in enumerate(items):
        pl,S=outline(lang,t);m=raster(pl);G=graph(m,26);a=ax[i];a.imshow(~m,cmap='gray',vmin=-1.2,vmax=1);
        for u,v,d in G.edges(data=True):p=np.array(d['pts']);a.plot(p[:,1],p[:,0],lw=1)
        for n,d in G.nodes(data=True):a.text(d['p'][1],d['p'][0],str(n),fontsize=9,color='red',weight='bold',ha='center',va='center',bbox=dict(boxstyle='circle,pad=.08',fc='w',ec='none',alpha=.75))
        a.set_title(str(i),fontsize=8)
    plt.tight_layout(pad=.2);plt.savefig(out,dpi=72)
TE=list('అఆఇఈఉఊఋఎఏఐఒఓఔకఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరలవశషసహళ')
if __name__=='__main__':sheet('te',TE[:24],'t1.png');sheet('te',TE[24:],'t2.png')
