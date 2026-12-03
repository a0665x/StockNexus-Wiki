"""Extract a PDF into bookmark sections and traceable original-text passages.

Poppler supplies reading order and bookmarks. Semantic grouping is a separate,
validated operation that can only combine consecutive passages within a section.
"""
from collections import Counter
import hashlib
import re
import shutil
import subprocess
from pathlib import Path
import xml.etree.ElementTree as ET


def identity(*parts):
    return hashlib.sha256('\n'.join(map(str, parts)).encode()).hexdigest()[:24]


def xml_output(command):
    try:
        result = subprocess.run(command, capture_output=True, timeout=120, check=True)
    except FileNotFoundError as exc:
        raise RuntimeError('PDF extraction requires poppler-utils (pdftotext and pdftohtml).') from exc
    except subprocess.TimeoutExpired as exc:
        raise ValueError('PDF extraction timed out. Try a smaller document.') from exc
    except subprocess.CalledProcessError as exc:
        raise ValueError('PDF could not be read. Check encryption or file integrity.') from exc
    # Broken PDF character maps can emit XML control bytes. Preserve a visible marker.
    cleaned = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '\ufffd', result.stdout.decode('utf-8', errors='replace'))
    try:
        return ET.fromstring(cleaned)
    except ET.ParseError as exc:
        raise ValueError('PDF text extraction returned invalid XML.') from exc


def normalized(text):
    return ''.join(c for c in text.casefold() if c.isalnum())


def bookmarks(element, parent, document_id, output):
    previous = parent
    for child in element:
        if child.tag == 'outline':
            bookmarks(child, previous, document_id, output)
        elif child.tag == 'item':
            title = ''.join(child.itertext()).strip()
            if not title:
                continue
            ident = identity(document_id, parent, title, len([r for r in output if r['title'] == title]))
            row = dict(id=ident, kind='section', title=title, parent_id=parent,
                       locator={'page':int(child.get('page','1')), 'heading':title[:500]}, evidence=False)
            output.append(row)
            previous = ident


def visual_headings(xml, document_id):
    """Use font hierarchy when a PDF has no outline, retaining page locators."""
    sizes = {f.get('id'):int(f.get('size')) for f in xml.findall('.//fontspec')}
    weights = Counter()
    for node in xml.findall('.//text'):
        weights[sizes.get(node.get('font'),0)] += len(''.join(node.itertext()))
    body_size = weights.most_common(1)[0][0] if weights else 12
    headings, stack = [], []
    for page in xml.findall('page'):
        candidates = []
        for node in page.findall('text'):
            text = ''.join(node.itertext()).strip()
            size = sizes.get(node.get('font'),0)
            top = int(node.get('top','0'))
            if size < body_size*1.2 or not 4 <= len(text) <= 180 or text.isnumeric():
                continue
            if candidates and candidates[-1]['size']==size and top-candidates[-1]['bottom']<size:
                candidates[-1]['title'] += ' '+text
                candidates[-1]['bottom'] = top+int(node.get('height','0'))
            else:
                candidates.append(dict(title=text,size=size,bottom=top+int(node.get('height','0'))))
        for candidate in candidates:
            while stack and stack[-1][0] <= candidate['size']:
                stack.pop()
            parent = stack[-1][1] if stack else document_id
            ident = identity(document_id,parent,candidate['title'],len(headings))
            headings.append(dict(id=ident,kind='section',title=candidate['title'],parent_id=parent,evidence=False,
                                 locator=dict(page=int(page.get('number')),heading=candidate['title'][:500])))
            stack.append((candidate['size'],ident))
    return headings


def merge_passages(rows, title=None, topics=None, instruments=None):
    if not rows or len({r['parent_id'] for r in rows}) != 1:
        raise ValueError('Merge passages within the same section.')
    result = dict(rows[0])
    text, spans = '', []
    for row in rows:
        if text:
            text += '\n\n'
        offset = len(text)
        spans.extend({**s, 'start':s['start']+offset, 'end':s['end']+offset} for s in row['locator']['spans'])
        text += row['text']
    if len(text) > 120000:
        raise ValueError('Merged passage exceeds the text limit.')
    result.update(text=text, title=title or rows[0]['title'],
                  locator={**rows[0]['locator'], 'page_end':rows[-1]['locator'].get('page_end',rows[-1]['locator']['page']), 'spans':spans})
    result['topics'] = topics if topics is not None else sorted({v for r in rows for v in r.get('topics',[])})
    if instruments is not None:
        result['instruments'] = instruments
    elif any('instruments' in r for r in rows):
        result['instruments'] = sorted({v for r in rows for v in r.get('instruments',[])})
    return result


def semantic_groups(rows, groups):
    """Reject missing, reordered, overlapping or invented model coverage."""
    if not isinstance(groups,list) or not groups:
        raise ValueError('Semantic grouping returned no passages.')
    result, start = [], 0
    for group in groups:
        if not isinstance(group,dict):
            raise ValueError('Semantic groups must be objects.')
        end = group.get('end')
        if type(end) is not int or not start <= end < len(rows):
            raise ValueError('Semantic grouping must cover each passage in order.')
        title = group.get('title')
        if not isinstance(title,str) or not title.strip() or len(title) > 2000:
            raise ValueError('Semantic grouping requires a title.')
        result.append(merge_passages(rows[start:end+1],title,group.get('topics',[]),group.get('instruments',[])))
        result[-1]['extraction'] = 'model-grouped-original-text'
        start = end+1
    if start != len(rows):
        raise ValueError('Semantic grouping omitted source passages.')
    return result


def extract_pdf(path, filename):
    if not shutil.which('pdftotext') or not shutil.which('pdftohtml'):
        raise RuntimeError('Install poppler-utils to enable PDF import.')
    document_id = identity('pdf', filename)
    xml = xml_output(['pdftotext','-bbox-layout',str(path),'-'])
    for element in xml.iter():
        element.tag = element.tag.rsplit('}',1)[-1]
    pages = xml.findall('.//page')
    if not pages:
        raise ValueError('PDF has no readable pages.')
    outline_xml = xml_output(['pdftohtml','-xml','-i','-hidden','-stdout',str(path)])
    sections = []
    outline = outline_xml.find('outline')
    if outline is not None:
        bookmarks(outline,document_id,document_id,sections)
    if not sections:
        sections = visual_headings(outline_xml,document_id)
    title = xml.findtext('.//title') or Path(filename).stem
    author = next((m.get('content') for m in xml.findall('.//meta') if m.get('name') == 'Author'), None)
    document = dict(id=document_id,kind='document',title=title.strip() or filename,path=filename,
                    original_sha256=hashlib.sha256(Path(path).read_bytes()).hexdigest(),
                    evidence=False,extraction='pdf-bookmarks-and-paragraphs')
    if author:
        document['author'] = author
    # Detect repeating marginal headers, while retaining all non-repeated content.
    page_blocks, margins = [], Counter()
    warnings = []
    visual_pages = outline_xml.findall('page')
    for number,page in enumerate(pages,1):
        blocks = []
        for index,block in enumerate(page.findall('.//block'),1):
            lines = [' '.join(''.join(w.itertext()) for w in line.findall('word')) for line in block.findall('line')]
            text = '\n'.join(lines).strip()
            if not text:
                continue
            height = float(page.get('height'))
            marginal = float(block.get('yMax')) < height*.09 or float(block.get('yMin')) > height*.94
            key = re.sub(r'\d+','',normalized(text))
            if marginal:
                margins[key] += 1
            blocks.append(dict(page=number,block=index,text=text,marginal=marginal,key=key))
        page_blocks.append(blocks)
    section_index = {s['id']:s for s in sections}
    current = document_id
    passages, counts = [], Counter()
    for number,blocks in enumerate(page_blocks,1):
        starts = [s for s in sections if s['locator']['page'] == number]
        if starts:
            current = starts[0]['id']
        # Match bookmark titles to blocks, including same-page nested headings.
        matches = {}
        for section in starts:
            label = normalized(section['title'])
            for index,block in enumerate(blocks):
                candidate = normalized(block['text'])
                if candidate and (candidate == label or (len(candidate)>20 and (label.endswith(candidate) or candidate.endswith(label)))):
                    matches[index] = section['id']
                    break
        if starts and not matches:
            current = starts[-1]['id']
        for index,block in enumerate(blocks):
            if block['marginal'] and (margins[block['key']] >= max(3,len(pages)//3) or block['text'].strip().isdigit()):
                continue
            if index in matches:
                current = matches[index]
                continue
            text = block['text']
            if len(text)>120000:
                raise ValueError(f'Page {number} has an oversized text block. Extract it into smaller sections.')
            counts[(current,normalized(text[:160]))] += 1
            ident = identity(current, normalized(text[:160]), counts[(current,normalized(text[:160]))])
            heading = section_index.get(current,document)['title']
            # Retain layout line breaks, numbers, table labels and footnotes verbatim.
            row = dict(id=ident,kind='passage',parent_id=current,title=' '.join(text.split())[:110],text=text,
                       locator=dict(page=number,page_end=number,heading=heading[:500],
                                    spans=[dict(page=number,block=block['block'],start=0,end=len(text))]),
                       extraction='pdf-paragraph',evidence=True)
            passages.append(row)
        raw = '\n'.join(b['text'] for b in blocks)
        visual_text = ''.join(visual_pages[number-1].itertext()) if number<=len(visual_pages) else ''
        if len(raw.strip()) < 40:
            warnings.append(dict(page=number,reason='文字不足，請核對原頁影像或提供 OCR 文字。'))
        elif '\ufffd' in raw+visual_text or len(re.findall(r'[\x7f-\x9f]',raw+visual_text)) > 2:
            warnings.append(dict(page=number,reason='部分字型編碼異常，請核對圖表、數字與註腳。'))
    if not passages:
        raise ValueError('PDF contains no extractable text. Run OCR before import.')
    records = [document,*sections,*passages]
    for row in records:
        row['original_sha256'] = document['original_sha256']
    for section in sections:
        descendants = {section['id']}
        for child in sections:
            if child.get('parent_id') in descendants:
                descendants.add(child['id'])
        ends = [p['locator']['page_end'] for p in passages if p['parent_id'] in descendants]
        section['locator']['page_end'] = max(ends,default=section['locator']['page'])
    document['members'] = [r['id'] for r in records[1:]]
    return dict(records=records,pages=len(pages),sections=len(sections),passages=len(passages),warnings=warnings,
                method='章節書籤與原文段落',document_id=document_id)
