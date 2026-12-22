"""강의 마크다운을 개념별 단계 양식으로 옮기는 도우미."""
import io
import re


def read(p):
    raw = io.open(p, encoding='utf-8', newline='').read()
    return raw.replace('\r\n', '\n'), '\r\n' in raw


def write(p, s, crlf):
    io.open(p, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)


def edit(p, pairs):
    s, c = read(p)
    for a, b in pairs:
        assert s.count(a) == 1, (p, a)
        s = s.replace(a, b)
    write(p, s, c)


def blocks(t):
    """빈 줄로 문단을 나누되 코드 울타리 안은 나누지 않는다."""
    out, cur, fence = [], [], False
    for line in t.split('\n'):
        if line.startswith('```'):
            fence = not fence
        if line == '' and not fence:
            if cur:
                out.append('\n'.join(cur))
                cur = []
        else:
            cur.append(line)
    if cur:
        out.append('\n'.join(cur))
    return out


class Lesson:
    def __init__(self, path, quiz_mark):
        self.path = path
        src, self.crlf = read(path)
        assert not src.startswith('<!-- layout'), 'already converted'
        body, quiz = src.split('\n---\n\n## ' + quiz_mark, 1)
        self.quiz = '## ' + quiz_mark + quiz
        parts = re.split(r'(?m)^(?=## )', body)
        self.h1, *self.intro = parts[0].strip('\n').split('\n\n')
        self.sec = {x.split('\n', 1)[0][3:]: x.split('\n', 1)[1].strip() for x in parts[1:]}
        self.used = set()
        self.out = ''

    def split(self, name, *keep):
        """keep 접두어로 시작하는 문단은 본문, 나머지는 더 보기. 그림과 글자 그림은 뺀다."""
        self.used.add(name)
        bs = blocks(self.sec[name])
        vis = []
        for k in keep:
            hit = [b for b in bs if b.startswith(k)]
            assert hit, (name, k)
            vis.append(hit[0])
            bs.remove(hit[0])
        rest = [b for b in bs if not (b.startswith('![') or re.match(r'```\n\s*[\[+|┌]', b) or b == '---')]
        return vis, rest

    def step(self, title, vis, rest, demo=None, check=None):
        t = '## ' + title + '\n\n' + '\n\n'.join(vis) + '\n\n'
        if demo:
            t += '```demo\n' + demo + '\n```\n\n'
        if check:
            q, choices, why = check
            t += '```check\nq: ' + q + '\n' + '\n'.join(choices) + '\nwhy: ' + why + '\n```\n\n'
        if rest:
            t += '<!-- more -->\n' + '\n\n'.join(rest) + '\n<!-- /more -->\n\n'
        self.out += t

    def save(self, lead):
        assert self.used == set(self.sec), set(self.sec) - self.used
        write(self.path, '<!-- layout: steps -->\n' + self.h1 + '\n\n' + lead + '\n\n' + self.out + self.quiz, self.crlf)


def cut(L, name, marker):
    """한 절을 marker 로 시작하는 문단에서 둘로 쪼갠다. 새 이름은 name+'/1', name+'/2'."""
    bs = blocks(L.sec[name])
    i = next(k for k, b in enumerate(bs) if b.startswith(marker))
    L.sec[name + '/1'] = '\n\n'.join(bs[:i])
    L.sec[name + '/2'] = '\n\n'.join(bs[i:])
    del L.sec[name]


def add_data(cert, flows='', picks=''):
    """src/lib/lessonDemoSets/<cert>.ts 의 FLOWS, PICKS 끝에 항목을 덧붙인다."""
    p = 'src/lib/lessonDemoSets/' + cert + '.ts'
    s, c = read(p)
    if flows:
        m = '};\n\nexport const PICKS'
        assert s.count(m) == 1
        s = s.replace(m, flows + m)
    if picks:
        assert s.endswith('};\n')
        s = s[:-len('};\n')] + picks + '};\n'
    write(p, s, c)
