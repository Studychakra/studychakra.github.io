import struct,re,sys,json
def pieces(f):
    b=open(f,'rb').read(); i=0; out=[]
    def var(i):
        n=s=0
        while True:
            c=b[i]; i+=1; n|=(c&127)<<s; s+=7
            if c<128: return n,i
    while i<len(b):
        t,i=var(i); f,w=t>>3,t&7
        if w==2:
            n,i=var(i)
            if f==1:
                j=i; e=i+n; p=None; sc=0; ty=1
                while j<e:
                    t2,j=var(j); f2,w2=t2>>3,t2&7
                    if w2==2: m,j=var(j); p=b[j:j+m].decode(); j+=m
                    elif w2==5: sc=struct.unpack('<f',b[j:j+4])[0]; j+=4
                    elif w2==0: ty,j=var(j)
                out.append((p,sc,ty))
            i+=n
        elif w==0: _,i=var(i)
        elif w==5: i+=4
        elif w==1: i+=8
    return out
if __name__=='__main__':
    P=pieces(sys.argv[1]); print(len(P),P[:5]); D=[(p[1:],s) for p,s,t in P if p.startswith('▁') and re.fullmatch('[\u0900-\u097f]+',p[1:])]; print(len(D),'Hindi pieces that start a word'); print(' '.join(f'{p}' for p,s in D[:400])); print(' '.join(p for p,s in D[6000:6150]))
    E=[p[1:] for p,s,t in P if re.fullmatch('▁[a-z]+',p)]; print(len(E),'English')
