from route import *;import route,pickle
from te1 import A,B;from te2 import T,S1,S2;from sheet import TE;from s3 import TS,SA
S2['अः']=S2.get('अः') or [[(916,430),(948,470)]]
# कि matches the cell layout of the original contact sheets
D={'te':{},'sa':{}}
D['te'].update(build('te',A,TE[:24],'q1.png'));D['te'].update(build('te',B,TE[24:],'q2.png'));D['te'].update(build('te',T,TS,'q3.png'))
D['sa'].update(build('sa',S1,SA[:24],'q4.png'));D['sa'].update(build('sa',S2,SA[24:],'q5.png'))
pickle.dump(D,open('D.pkl','wb'))
