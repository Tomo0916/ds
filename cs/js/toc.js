/* toc.js — 講座の並びと技術紹介の一覧。
 * w: 読みこむ js/w/<名前>.js。uses: その記事で使っている基礎の単元。ext: 既存教材へのリンク（文言は ui.json の ext） */
window.CS_TOC = {
  V: 12,
  LANGS: ['ja'],
  PARTS: [
    { id: 'data', ext: ['ai06'] },
    { id: 'hw' },
    { id: 'os' },
    { id: 'algo', ext: ['sort'] },
    { id: 'lang' },
    { id: 'net', ext: ['network', 'sql'] },
    { id: 'limit' }
  ],
  UNITS: [
    { id: 'bits', part: 'data', w: ['bits'] },
    { id: 'negative', part: 'data', w: ['negative'] },
    { id: 'float', part: 'data', w: ['float'] },
    { id: 'text', part: 'data', w: ['text'] },
    { id: 'compress', part: 'data', w: ['compress'] },
    { id: 'errors', part: 'data', w: ['errors'] },
    { id: 'gates', part: 'hw', w: ['logic', 'gates'] },
    { id: 'adder', part: 'hw', w: ['logic', 'adder'] },
    { id: 'latch', part: 'hw', w: ['logic', 'latch'] },
    { id: 'cpu', part: 'hw', w: ['cpu'] },
    { id: 'cache', part: 'hw', w: ['cache'] },
    { id: 'process', part: 'os', w: ['process'] },
    { id: 'vmem', part: 'os', w: ['vmem'] },
    { id: 'concurrency', part: 'os', w: ['concurrency'] },
    { id: 'files', part: 'os', w: ['files'] },
    { id: 'bigo', part: 'algo', w: ['bigo'] },
    { id: 'list', part: 'algo', w: ['list'] },
    { id: 'hash', part: 'algo', w: ['hash'] },
    { id: 'tree', part: 'algo', w: ['tree'] },
    { id: 'recursion', part: 'algo', w: ['recursion'] },
    { id: 'graph', part: 'algo', w: ['graph'] },
    { id: 'dp', part: 'algo', w: ['dp'] },
    { id: 'compile', part: 'lang', w: ['compile'] },
    { id: 'automata', part: 'lang', w: ['automata'] },
    { id: 'testing', part: 'lang', w: ['testing'] },
    { id: 'index', part: 'net', w: ['index'] },
    { id: 'transaction', part: 'net', w: ['transaction'] },
    { id: 'replication', part: 'net', w: ['replication'] }
  ],
  TECH_GROUPS: ['chip', 'dev', 'web', 'media', 'num', 'ai'],
  TECH: [
    { id: 'gpu', g: 'chip', w: ['gpu'], uses: ['cpu', 'cache', 'float'] },
    { id: 'ssd', g: 'chip', w: ['ssd'], uses: ['latch', 'cache', 'errors'] },
    { id: 'docker', g: 'dev', w: ['docker'], uses: ['process', 'files', 'vmem'] },
    { id: 'git', g: 'dev', w: ['sha1', 'git'], uses: ['files', 'compress'] },
    { id: 'search', g: 'web', w: ['search'], uses: ['hash', 'graph', 'bigo'] },
    { id: 'jpeg', g: 'media', w: ['jpeg'], uses: ['compress', 'bits'] },
    { id: 'qr', g: 'media', w: ['qr'], uses: ['errors', 'text', 'bits'] },
    { id: 'y2038', g: 'num', w: ['y2038'], uses: ['negative', 'bits'] },
    { id: 'gps', g: 'media', w: ['gps'], uses: ['latch', 'gates', 'bits'] },
    { id: 'token', g: 'ai', w: ['token'], uses: ['text', 'compress', 'bigo'] },
    { id: 'quantize', g: 'ai', w: ['quantize'], uses: ['float', 'bits'] }
  ]
};
