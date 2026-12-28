"""Rank-4 LoRA on the output projection of frozen SmolLM2-135M-Instruct."""
import sys, json, os, base64, io, struct
from pathlib import Path

os.environ["OPENBLAS_NUM_THREADS"]="3"
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/"ai/vendor"))
import numpy as np
from tokenizers import Tokenizer

folder=Path(os.environ.get("CHITTI_MODELS",root/"work/smol"))
tokenizer=Tokenizer.from_file(str(folder/"tokenizer.json"))
file=folder/"model.safetensors"
with file.open("rb") as f:
    length=struct.unpack("<Q",f.read(8))[0]
    meta=json.loads(f.read(length))
    if file.stat().st_size!=8+length+max(v["data_offsets"][1] for k,v in meta.items() if k!="__metadata__"):
        raise ValueError("Incomplete weights")
weights={}
def weight(key):
    name="model."+key+".weight"
    if name not in weights:
        info=meta[name]
        assert info["dtype"]=="BF16"
        bits=np.memmap(file,mode="r",dtype="<u2",offset=8+length+info["data_offsets"][0],shape=tuple(info["shape"]))
        weights[name]=(bits.astype(np.uint32)<<16).view(np.float32)
    return weights[name]

def norm(x,key):
    return x*weight(key)/np.sqrt(np.mean(x*x,axis=-1,keepdims=True)+1e-5)

def softmax(x):
    probs=np.exp(x-x.max(axis=-1,keepdims=True))
    return probs/probs.sum(axis=-1,keepdims=True)

def hidden(ids,cache):
    # SmolLM2 uses 9 attention heads, 3 KV heads and split-half rotary embeddings.
    x=weight("embed_tokens")[ids]
    n=len(ids)
    start=cache.get("offset",0)
    pos=np.arange(start,start+n)[:,None,None]
    angles=(pos*100000**(-np.arange(0,64,2)/64)).astype("f")
    cos,sin=np.cos(angles),np.sin(angles)
    mask=np.triu(np.full((n,n+start),-np.inf,dtype="f"),1+start)
    def rotate(a):
        l,r=np.split(a,2,axis=-1)
        return np.concatenate([l*cos-r*sin,r*cos+l*sin],axis=-1)
    for i in range(30):
        k0=f"layers.{i}."
        z=norm(x,k0+"input_layernorm")
        def project(name):
            return (z@weight(k0+"self_attn."+name+"_proj").T).reshape(n,-1,64)
        q=rotate(project("q"))
        k,v=rotate(project("k")),project("v")
        if i in cache:
            oldk,oldv=cache[i]
            k=np.concatenate([oldk,k])
            v=np.concatenate([oldv,v])
        cache[i]=(k,v)
        att=softmax(q.transpose(1,0,2)@np.repeat(k,3,axis=1).transpose(1,2,0)/8+mask)
        context=(att@np.repeat(v,3,axis=1).transpose(1,0,2)).transpose(1,0,2).reshape(n,-1)
        x=x+context@weight(k0+"self_attn.o_proj").T
        z=norm(x,k0+"post_attention_layernorm")
        gate=z@weight(k0+"mlp.gate_proj").T
        x=x+((gate/(1+np.exp(-np.clip(gate,-80,80))))*(z@weight(k0+"mlp.up_proj").T))@weight(k0+"mlp.down_proj").T
    cache["offset"]=start+n
    return norm(x,"norm")

def prompt(q):
    return tokenizer.encode("<|im_start|>system\nGive a short answer.<|im_end|>\n<|im_start|>user\n"+q+"<|im_end|>\n<|im_start|>assistant\n").ids[:192]

def train(pairs):
    features,targets=[],[]
    for q,a in pairs:
        prefix=prompt(q)
        tokens=tokenizer.encode(a).ids[:32]+[2]
        features.append(hidden(prefix+tokens[:-1],{})[len(prefix)-1:])
        targets.extend(tokens)
    x=np.concatenate(features)
    y=np.array(targets)
    idx=np.arange(len(y))
    logits=x@weight("embed_tokens").T
    # Restrict adapter output rows to target vocabulary. Loss uses the full vocabulary.
    vocab=np.unique(y)
    A=np.random.default_rng(42).normal(0,.01,(576,4)).astype("f")
    B=np.zeros((4,len(vocab)),dtype="f")
    states=[[np.zeros_like(t),np.zeros_like(t)] for t in [A,B]]
    for step in range(41):
        out=logits.copy()
        out[:,vocab]+=x@A@B
        probs=softmax(out)
        loss=float(-np.log(probs[idx,y]+1e-30).mean())
        if step==0:initial=loss
        if step==40:break
        probs[idx,y]-=1
        grad=x.T@probs[:,vocab]/len(y)
        for t,g,(m,v) in zip([A,B],[grad@B.T,A.T@grad],states):
            m[:]=.9*m+.1*g
            v[:]=.999*v+.001*g*g
            t-=.008*m/(np.sqrt(v)+1e-8)
    buf=io.BytesIO()
    np.savez(buf,A=A,B=B,vocab=vocab)
    return dict(before=round(initial,5),after=round(loss,5),count=len(pairs),adapter=base64.b64encode(buf.getvalue()).decode())

def predict(question,data):
    with np.load(io.BytesIO(base64.b64decode(data)),allow_pickle=False) as pack:
        A,B,vocab=pack["A"],pack["B"],pack["vocab"]
    cache={}
    x=hidden(prompt(question),cache)[-1]
    result=[]
    for _ in range(48):
        out=weight("embed_tokens")@x
        out[vocab]+=x@A@B
        token=int(out.argmax())
        if token in [0,1,2]:break
        result.append(token)
        x=hidden([token],cache)[-1]
    return {"answer":tokenizer.decode(result) or "(end of response)"}

data=json.load(sys.stdin)
print(json.dumps(train(data["pairs"]) if "pairs" in data else predict(data["question"],data["adapter"])))
