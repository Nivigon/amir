def vloer(D):                                   # klei met platte stenen, naar achteren kleiner
    FT=Y(5.905)-365*SV;v0=int(round((YV-.02-5.905)*S+365*SV));t=rij(vl,W,500).copy();t[:v0]=0;leg(D,t,0,FT)
    k=np.exp(-((yy[...,0]-YV)/.10)**2)*(yy[...,0]>=YV-.02);D[...,:3]*=(1-.5*k)[...,None]
