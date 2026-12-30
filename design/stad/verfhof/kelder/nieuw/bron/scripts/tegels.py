from kit import *
v=rustig(key(rgb(G+'vloer.jpg')),5,.8);vt=tegel(v,340);np.save('laag/vloer.npy',vt);bewaar(vt,'laag/vloer.png')
p=rustig(key(rgb(G+'plafond2.jpg')),4,.6)[:,:1905];pt=tegel(p,45);kk=pt[8:150,:,:3].mean(0);pt[:200,:,:3]*=(1+(kk.mean(0)/nd.gaussian_filter1d(kk,60,axis=0,mode='wrap')-1)*np.clip((200-np.arange(200))/60,0,1)[:,None,None]);pt[:8]=pt[8:9];np.save('laag/plafond.npy',pt);bewaar(pt,'laag/plafond.png')
print(vt.shape,pt.shape)
for n,t in(('v',vt),('p',pt)):
    D=np.full((944,t.shape[1]*2,4),[60,60,90,255],np.float32);leg(D,rij(t,t.shape[1]*2,t.shape[1]//2),0,0);bewaar(schaal(D,.6)[...,:3],'out/t_%s.jpg'%n)
v2=vt;w=rustig(key(rgb(G+'wand2.jpg')),3,.5);w[880:]=0;bewaar(w,'laag/wand.png');np.save('laag/wand.npy',w)
D=np.full((944,2080,4),[60,60,90,255],np.float32);leg(D,w,0,0);bewaar(D[...,:3],'out/t_w.jpg')
