#!/usr/bin/env python3
"""Distil public/stylometric/data.js (1.5 MB, all 20 tests) into the slim
src/data/bom.json the /book-of-mormon page imports. Run from the repo root."""
import json, random, statistics as st, os

random.seed(7)
s = open('public/stylometric/data.js').read()
s = s[s.index('{'):].rstrip().rstrip(';')
d = json.loads(s)
tp, h = d['ten_points'], d['historical']
out = {}
out['verdict_all'] = dict(zip(d['authorship']['labels'], d['authorship']['values']))
out['verdict_candidates'] = dict(zip(tp['point_1_verdict']['labels'], tp['point_1_verdict']['values']))

pca = []
for series in d['pca']:
    n = len(series['x']); idx = list(range(n))
    if series['category'] == 'control_corpora' and n > 60:
        idx = sorted(random.sample(idx, 60))
    pca.append({'name': series['name'], 'cat': series['category'],
                'pts': [[round(series['x'][i], 2), round(series['y'][i], 2)] for i in idx]})
out['pca'] = pca
out['kjv_overlap_pct'] = round(h['kjv_overlap'], 1)
out['anachronisms'] = dict(zip(tp['point_4_anachronisms']['labels'], tp['point_4_anachronisms']['values']))
out['phonetics'] = {k: (round(v, 1) if isinstance(v, float) else v) for k, v in tp['point_6_phonetics'].items()}
out['richness'] = {'trend': [round(x, 4) for x in tp['point_5_richness']['trend']], 'average': round(tp['point_5_richness']['average'], 4)}

def smooth(a, w=15):
    return [round(sum(a[max(0, i - w):i + w + 1]) / len(a[max(0, i - w):i + w + 1]), 2) for i in range(len(a))]
def ds(a, m=260):
    step = max(1, len(a) // m); return a[::step]
def stats(a):
    return {'mean': round(st.mean(a), 2), 'sd': round(st.pstdev(a), 2)}

bt, kt, nt = tp['point_7_drift']['bom_trend'], tp['point_7_drift']['kjv_trend'], h['drift']['nov_trend']
out['drift'] = {'bom': ds(smooth(bt)), 'kjv': ds(smooth(kt)), 'novels': ds(smooth(nt)),
                'stats': {'bom': stats(bt), 'kjv': stats(kt), 'novels': stats(nt),
                          'late_war': stats(h['drift']['late_war_trend']), 'voh': stats(h['drift']['voh_trend'])}}
out['syntax'] = {k: {'len': round(v['avg_length'], 1), 'var': round(v['avg_variance'])} for k, v in tp['point_10_syntax'].items()}
out['delta'] = sorted([{'name': k, 'delta': round(v['delta'], 3), 'cat': v['category'], 'n': v['n_chunks']}
                       for k, v in tp['point_12_delta'].items() if v['n_chunks'] >= 5], key=lambda r: r['delta'])
out['hapax'] = sorted([{'name': k, 'v': round(v, 3)} for k, v in tp['point_18_hapax'].items()], key=lambda r: r['v'])
out['ngram3'] = sorted([{'label': p['author'], 'cat': p['category'], 'sub': p.get('subcategory'),
                         'pct': round(p['similarity_pct'], 1), 'words': p['word_count']}
                        for p in tp['point_8b_corpus_3gram']['points'] if p['category'] != 'book_of_mormon'],
                       key=lambda r: -r['pct'])[:16]
lw = tp['point_8_late_war']['metrics']
out['late_war'] = {'ngram_overlap_pct': round(lw['ngram_overlap_pct'], 1), 'cosine': round(lw['cosine_similarity'], 2)}
out['consistency'] = {k: tp['point_11_consistency'][k] for k in ['avg_p_value', 'significant_features', 'total_features', 'conclusion']}
out['passive'] = {k: round(v * 1000, 1) for k, v in tp['point_13_passive'].items()}
out['meta'] = {'generated_at': d['meta']['generated_at'], 'bom_chunks': d['meta']['authorship_rows']}

os.makedirs('src/data', exist_ok=True)
json.dump(out, open('src/data/bom.json', 'w'), separators=(',', ':'))
print('wrote src/data/bom.json', os.path.getsize('src/data/bom.json'), 'bytes')
