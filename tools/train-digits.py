# Trains the small network used by the site: 784 inputs, 64 hidden, 32 hidden, 10 outputs.
import json,base64,numpy as np
rng=np.random.default_rng(7); X=[];Y=[]
for d in range(10):
    a=np.array(json.load(open(f"node_modules/mnist/src/digits/{d}.json"))["data"],dtype=np.float32).reshape(-1,784); X.append(a);Y+= [d]*len(a)
X=np.concatenate(X);Y=np.array(Y);p=rng.permutation(len(X));X,Y=X[p],Y[p]; n=len(X)-1500
Xt,Yt=X[n:],Y[n:];X,Y=X[:n],Y[:n]; print(len(X),len(Xt),X.max())
yy,xx=np.mgrid[0:28,0:28].astype(np.float32)
def aug(b):
    m=len(b); a=rng.uniform(-.26,.26,m);s=rng.uniform(.82,1.2,m);sh=rng.uniform(-.2,.2,m);tx,ty=rng.uniform(-2.5,2.5,(2,m))
    cx,cy=xx-13.5,yy-13.5; c,si=np.cos(a)/s,np.sin(a)/s
    u=c[:,None,None]*cx+(si+sh)[:,None,None]*cy+13.5+tx[:,None,None]; v=-si[:,None,None]*cx+c[:,None,None]*cy+13.5+ty[:,None,None]
    u=u.clip(0,26.99);v=v.clip(0,26.99);i,j=v.astype(int),u.astype(int);fv,fu=v-i,u-j; I=b.reshape(m,28,28);k=np.arange(m)[:,None,None]
    o=I[k,i,j]*(1-fv)*(1-fu)+I[k,i+1,j]*fv*(1-fu)+I[k,i,j+1]*(1-fv)*fu+I[k,i+1,j+1]*fv*fu
    return (o*rng.uniform(.8,1.6,m)[:,None,None]).clip(0,1).reshape(m,784).astype(np.float32)
sz=[784,64,32,10]; W=[rng.normal(0,np.sqrt(2/a),(a,b)).astype(np.float32) for a,b in zip(sz,sz[1:])];B=[np.zeros(b,np.float32) for b in sz[1:]]
P=W+B;m1=[np.zeros_like(p) for p in P];m2=[np.zeros_like(p) for p in P];t=0;E=70
def fwd(x,W=W,B=B):
    h1=np.maximum(0,x@W[0]+B[0]);h2=np.maximum(0,h1@W[1]+B[1]);z=h2@W[2]+B[2];z=z-z.max(1,keepdims=True);q=np.exp(z);return h1,h2,q/q.sum(1,keepdims=True)
for e in range(E):
    o=rng.permutation(len(X)); lr=2e-3*.5*(1+np.cos(np.pi*e/E))+2e-5
    for i in range(0,len(X),64):
        x=aug(X[o[i:i+64]]);y=Y[o[i:i+64]];h1,h2,q=fwd(x);g=q.copy();g[np.arange(len(y)),y]-=1;g/=len(y)
        g2=(g@W[2].T)*(h2>0);g1=(g2@W[1].T)*(h1>0);G=[x.T@g1+1e-5*W[0],h1.T@g2,h2.T@g,g1.sum(0),g2.sum(0),g.sum(0)];t+=1
        for k in range(6):
            m1[k]=.9*m1[k]+.1*G[k];m2[k]=.999*m2[k]+.001*G[k]**2;P[k]-=(lr*(m1[k]/(1-.9**t))/(np.sqrt(m2[k]/(1-.999**t))+1e-8)).astype(np.float32)
Q=[];out=[]
for w in W: s=float(np.abs(w).max()/127); r=np.round(w/s).clip(-127,127).astype(np.int8); Q.append(r*np.float32(s)); out.append(dict(shape=list(w.shape),scale=s,data=base64.b64encode(r.tobytes()).decode()))
acc=lambda W:float((fwd(Xt,W)[2].argmax(1)==Yt).mean()); print("float",acc(W),"int8",acc(Q))
json.dump(dict(trainedOn="8,500 digits from the MIT-licensed mnist npm package, itself a subset of MNIST" if n==8500 else f"{n} digits from the mnist npm package",testAccuracy=round(acc(Q),4),testCount=1500,layers=out,biases=[[round(float(v),5) for v in b] for b in B]),open("digits.json","w"))
# ten examples a digit by k-means, used by the generation scene
C=[]
for d in range(10):
    D=X[Y==d];c=D[rng.choice(len(D),10,False)]
    for _ in range(12):
        a=((D[:,None]-c[None])**2).sum(2).argmin(1); c=np.stack([D[a==k].mean(0) if (a==k).any() else c[k] for k in range(10)])
    C.append(c)
C=(np.array(C)*255).round().astype(np.uint8); json.dump(dict(digits=10,perDigit=10,size=28,data=base64.b64encode(C.tobytes()).decode()),open("prototypes.json","w"))
