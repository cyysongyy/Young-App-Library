"""Build zhuyin.js (注音 for every Chinese string in data.js). Taiwan readings.
usage: node tools/strings.js | python3 tools/build_zhuyin.py > zhuyin.js     needs: pip install pypinyin"""
import json, re, sys
from collections import Counter, defaultdict
from pypinyin import pinyin, Style, load_phrases_dict

# Taiwan (教育部) readings that differ from pypinyin's defaults
CHAR = dict(期='ㄑㄧˊ', 識='ㄕˋ', 微='ㄨㄟˊ', 危='ㄨㄟˊ', 擊='ㄐㄧˊ', 息='ㄒㄧˊ', 垃='ㄌㄜˋ', 圾='ㄙㄜˋ', 質='ㄓˊ', 突='ㄊㄨˊ',
            播='ㄅㄛˋ', 暫='ㄓㄢˋ', 惜='ㄒㄧˊ', 跌='ㄉㄧㄝˊ', 液='ㄧㄝˋ', 究='ㄐㄧㄡˋ', 帆='ㄈㄢˊ', 髮='ㄈㄚˇ', 企='ㄑㄧˋ', 亞='ㄧㄚˇ', 誰='ㄕㄟˊ', 熟='ㄕㄡˊ', 血='ㄒㄧㄝˇ', 室='ㄕˋ', 穴='ㄒㄩㄝˋ', 績='ㄐㄧ', 跡='ㄐㄧ', 著='ㄓㄜ˙', 們='ㄇㄣ˙', 得='ㄉㄜ˙', 乾='ㄍㄢ', 和='ㄏㄢˋ')
NEUTRAL_OK = set('的了嗎呢吧們著得地子個麼')
WORD = json.load(open(__file__.replace('build_zhuyin.py', 'readings.json'), encoding='utf8'))
han = re.compile(r'[\u3400-\u9fff]')

def full(c):
    r = [x for x in pinyin(c, style=Style.BOPOMOFO, heteronym=True)[0] if '˙' not in x]
    return r[0] if r else pinyin(c, style=Style.BOPOMOFO)[0][0]

def read(s):
    out = {}
    for m in re.finditer(r'[\u3400-\u9fff]+', s):
        seg = m.group()
        rs = [x[0] for x in pinyin(seg, style=Style.BOPOMOFO)]
        assert len(rs) == len(seg), seg
        for i, (c, r) in enumerate(zip(seg, rs)):
            if c in CHAR: r = CHAR[c]
            elif '˙' in r and c not in NEUTRAL_OK: r = full(c)
            out[m.start() + i] = r
    for w, r in WORD.items():
        r = r.split()
        for m in re.finditer(w, s):
            for k, x in enumerate(r): 
                if x != '-': out[m.start() + k] = x
    tone = lambda i: next((t for t in 'ˊˇˋ˙' if t in out.get(i, '')), 'ˉ') if i in out else None
    for i, c in enumerate(s):   # 一 and 不 change tone before the next character
        n = tone(i + 1)
        if c == '不': out[i] = 'ㄅㄨˊ' if n == 'ˋ' else 'ㄅㄨˋ'
        if c == '一': out[i] = 'ㄧ' if n is None or (i and s[i-1] in '第三二十期') or s[i+1:i+2] in ('、', '二', '甲') else 'ㄧˊ' if n in 'ˋ˙' else 'ㄧˋ'
    return out

strings = json.load(sys.stdin)
allr, cnt = {}, defaultdict(Counter)
for s in strings:
    allr[s] = read(s)
    for i, r in allr[s].items(): cnt[s[i]][r] += 1
d = {c: v.most_common(1)[0][0] for c, v in sorted(cnt.items())}
o = {s: {i: r for i, r in rs.items() if d[s[i]] != r} for s, rs in allr.items()}
o = {s: v for s, v in o.items() if v}
print('/* built by tools/build.sh, do not edit */\nwindow.ZHUYIN=' + json.dumps({'d': d, 'o': o}, ensure_ascii=False, separators=(',', ':')) + ';')
if '--check' in sys.argv:
    for c, v in cnt.items():
        if len(v) > 1 or len(pinyin(c, heteronym=True)[0]) > 1 and c not in '一不':
            ex = defaultdict(list)
            for s, rs in allr.items():
                for i, r in rs.items():
                    if s[i] == c: ex[r].append(s[max(0, i-2):i+3])
            print(c, {r: sorted(set(e))[:7] for r, e in ex.items()}, file=sys.stderr)
