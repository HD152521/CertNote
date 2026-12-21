"""강의 한 날을 단계 양식으로 바꾸는 일반 변환기. 데모·확인 문제는 호출하는 쪽이 절 번호(1부터)로 넘긴다."""
import json
import re

from lessonlib import add_data, blocks, read, write

QUIZ_RE = re.compile(r'^## (📝|🧠 (?!알아두면)|연습 문제)')
VISIBLE_SOFT = 600   # 이 길이를 넘기면 더 담지 않는다
VISIBLE_HARD = 1000  # 다음 문단을 더하면 이 길이를 넘는 경우에도 담지 않는다


def fence_safe(lines):
    """코드 블록 안의 '## ' 줄 앞에 공백을 하나 둔다. 반환: (줄 목록, 코드 밖 여부 목록)"""
    out, outside, fence = [], [], False
    for ln in lines:
        if ln.startswith('```'):
            fence = not fence
            out.append(ln)
            outside.append(False)
            continue
        if fence and ln.startswith('## '):
            ln = ' ' + ln
        out.append(ln)
        outside.append(not fence)
    return out, outside


def is_junk(b):
    return b.startswith('![') or b == '---'


def pick_visible(bs):
    vis, total = [bs[0]], len(bs[0])
    j = 1
    while j < len(bs):
        b = bs[j]
        need_pair = vis[-1].startswith('###')
        if not need_pair and (total >= VISIBLE_SOFT or total + len(b) > VISIBLE_HARD):
            break
        vis.append(b)
        total += len(b)
        j += 1
    while vis and vis[-1].startswith('###') and j < len(bs):  # 소제목으로 끝나지 않게
        vis.append(bs[j])
        j += 1
    return vis, bs[j:]


def load(path):
    src, crlf = read(path)
    assert not src.startswith('<!-- layout'), 'already converted'
    lines, outside = fence_safe(src.split('\n'))
    qi = next(i for i, ln in enumerate(lines) if outside[i] and QUIZ_RE.match(ln))
    cut_at = qi
    while cut_at > 0 and lines[cut_at - 1] in ('', '---'):
        cut_at -= 1
    body = lines[:cut_at]
    body_out = outside[:cut_at]
    quiz = '\n'.join(lines[cut_at:])
    heads = [i for i, ln in enumerate(body) if body_out[i] and ln.startswith('## ')]
    head_text = '\n'.join(body[:heads[0]]).strip('\n')
    secs = []
    for k, h in enumerate(heads):
        end = heads[k + 1] if k + 1 < len(heads) else len(body)
        secs.append((body[h][3:].strip(), '\n'.join(body[h + 1:end]).strip('\n')))
    return head_text, secs, quiz, crlf


def convert(path, demos=None, checks=None, flows=None, picks=None, cert='dop-c02'):
    """demos: {절번호: 데모 키}, checks: {절번호: (질문, [선택지], 해설)}"""
    demos, checks = demos or {}, checks or {}
    head, secs, quiz, crlf = load(path)
    h1, *intro = [x for x in blocks(head) if not is_junk(x)]
    lead_parts, extra = [], []
    for b in intro:
        (lead_parts if sum(len(x) for x in lead_parts) < 300 else extra).append(b)
    lead = '\n\n'.join(lead_parts)
    out = ''
    for i, (title, text) in enumerate(secs, 1):
        bs = [b for b in blocks(text) if not is_junk(b)]
        if i == 1 and extra:
            bs_pre = extra
        else:
            bs_pre = []
        if not bs:
            vis, rest = [], []
        else:
            vis, rest = pick_visible(bs)
        rest = bs_pre + rest if vis else rest
        if not vis and bs_pre:
            vis, rest = [bs_pre[0]], bs_pre[1:]
        t = '## ' + title + '\n\n' + '\n\n'.join(vis) + ('\n\n' if vis else '')
        if i in demos:
            t += '```demo\n' + demos[i] + '\n```\n\n'
        if i in checks:
            q, choices, why = checks[i]
            t += '```check\nq: ' + q + '\n' + '\n'.join(choices) + '\nwhy: ' + why + '\n```\n\n'
        if rest:
            t += '<!-- more -->\n' + '\n\n'.join(rest) + '\n<!-- /more -->\n\n'
        out += t
    result = '<!-- layout: steps -->\n' + h1 + '\n\n' + lead + '\n\n' + out + quiz.rstrip('\n') + '\n'
    write(path, result, crlf)
    if flows or picks:
        add_data(cert, flows=_ts(flows), picks=_ts(picks))
    return len(secs)


def _ts(d):
    if not d:
        return ''
    return ''.join('  ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ',\n' for k, v in d.items())
