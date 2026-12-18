from build import day
def C(q,a,b,c,why): return (q,['+ '+a,'- '+b,'- '+c],why)
def R(q,a,b,c,why): return (q,['- '+b,'+ '+a,'- '+c],why)
def P(boxes,*opts): return (boxes,list(opts))
F=P
