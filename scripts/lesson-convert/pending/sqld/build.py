import io,re,json
from lessonlib import read,write,blocks,add_data
BUDGET=1100
def exhibit(b): return b.startswith('|') or b.startswith('```')
def partition(bs,budget):
    vis,more,n,full=[],[],0,False
    for b in bs:
        if full and b.startswith('> ⚠'): vis.append(b); continue
        if not full and vis and n+len(b)>budget and not (exhibit(b) and exhibit(vis[-1])): 
            full=True
            while len(vis)>1 and (vis[-1].startswith('###') or vis[-1].endswith(':') or vis[-1].endswith('다음과 같다.')): more.append(vis.pop())
        if full: more.append(b)
        else: vis.append(b); n+=len(b)
    return vis,more
def day(path,lead,demos={},checks={},flows={},picks={},budgets={}):
    f='content/aws-certs/sqld/%s.md'%path
    src,crlf=read(f); assert not src.startswith('<!-- layout'),'done'
    body,quiz=src.split('\n## 📝 연습 문제',1)
    parts=re.split(r'(?m)^(?=## )',body)
    head=blocks(parts[0].strip('\n'))
    h1,intro=head[0],head[1:]
    out=['<!-- layout: steps -->',h1,lead]+intro
    kept=[]
    for i,p in enumerate(parts[1:]):
        title,rest=p.split('\n',1); title=title[3:]
        bs=[b for b in blocks(rest.strip()) if b!='---' and not b.startswith('![')]
        kept+=bs
        if title.startswith('📖'): vis,more=[],bs; title='용어 정리'; vis=['헷갈리는 말은 펼쳐서 다시 확인하세요.']
        else: vis,more=partition(bs,budgets.get(i,99999 if title.startswith('📌') else BUDGET))
        out.append('## %d. %s'%(i+1,title.replace('📌 핵심 정리','오늘의 요점')))
        out+=vis
        if i in demos: out.append('```demo\n%s-sqld\n```'%demos[i])
        if i in checks:
            q,ch,why=checks[i]
            out.append('```check\nq: %s\n%s\nwhy: %s\n```'%(q,'\n'.join(ch),why))
            assert sum(c.startswith('+ ') for c in ch)==1
        if more: out.append('<!-- more -->\n'+'\n\n'.join(more)+'\n<!-- /more -->')
    res='\n\n'.join(out)+'\n\n## 📝 연습 문제'+quiz
    for b in kept: assert b in res,(path,b[:40])
    write(f,res,crlf)
    used={v for v in demos.values()}
    assert used==set(flows)|set(picks),(path,used)
    def boxes(x): return [dict(zip(('name','sub'),(s.split(':',1)+[''])[:2])) for s in x]
    fl=''.join('  %s: %s,\n'%(json.dumps(k+'-sqld'),json.dumps({'nodes':boxes(n),'steps':[{'active':a,'text':t} for a,t in s]},ensure_ascii=False)) for k,(n,s) in flows.items())
    pk=''.join('  %s: %s,\n'%(json.dumps(k+'-sqld'),json.dumps({'boxes':boxes(n),'options':[{'label':l,'on':o,'note':t} for l,o,t in s]},ensure_ascii=False)) for k,(n,s) in picks.items())
    for n,s in list(flows.values()): assert all(i<len(n) for a,_ in s for i in a),path
    for n,s in list(picks.values()): assert all(i<len(n) for _,a,_ in s for i in a),path
    add_data('sqld',fl,pk)
    print('ok',path)
