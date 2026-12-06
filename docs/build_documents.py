import json,re,argparse,copy
from pathlib import Path
from docx import Document
from docx.shared import Mm,Pt,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH,WD_TAB_ALIGNMENT,WD_TAB_LEADER
from docx.enum.section import WD_SECTION_START
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
BASE=Path(__file__).parent
FONT='Tinos'

def texesc(s):
    trans={'\\':r'\textbackslash{}','&':r'\&','%':r'\%','$':r'\$','#':r'\#','_':r'\_','{':r'\{','}':r'\}','~':r'\textasciitilde{}','^':r'\textasciicircum{}'}
    pat=r'(?:[A-Za-z0-9_@.-]+/)*[A-Za-z0-9_.-]+\.(?:js|cjs|html|css|py|json|pre|tex|pdf|md)'
    result=[]
    for part in re.split(r'(https?://[^\s]+|'+pat+')',s):
        if part.startswith(('http://','https://')):
            tail=''
            while part and part[-1] in '.,;)':tail=part[-1]+tail;part=part[:-1]
            result.append(r'\url{'+part+'}'+tail)
        elif re.fullmatch(pat,part):result.append(r'\mbox{\nolinkurl{'+part+'}}')
        else:result.append(''.join(trans.get(c,c) for c in part))
    return ''.join(result)

def write_tex(d):
    out=[r'\documentclass[12pt,a4paper]{article}',r'\newcommand{\ProjectName}{'+texesc(d['project'])+'}',r'\newcommand{\DocTitle}{'+texesc(d['title'])+'}',r'\newcommand{\DocCode}{'+texesc(d['code'])+'}',r'\newcommand{\DocEdition}{'+texesc(d.get('edition','3.0'))+'}',r'\newcommand{\DocPageCount}{\pageref{doc-last-page}}',r'\input{gost-common.tex}',r'\begin{document}',r'\doccover',r'\docannotation{'+texesc(d['annotation'])+'}']
    for b in d['blocks']:
        t=b['type']
        if b.get('tex_page_break_before'):out.append(r'\clearpage')
        if t=='body':out.append(texesc(b['text'])+'\n')
        elif t.startswith('heading'):out.append('\\'+{'heading1':'section','heading2':'subsection','heading3':'subsubsection'}[t]+'{'+texesc(b['text'])+'}')
        elif t in ['list','references']:
            out.append(r'\begin{enumerate}' if t=='references' else r'\begin{itemize}')
            for v in b['items']:out.append(r'\item '+texesc(v))
            out.append(r'\end{enumerate}' if t=='references' else r'\end{itemize}')
        elif t=='table':
            n=len(b['headers']);w=b.get('widths') or [1/n]*n
            cols='@{}'+' '.join('L{'+str(round(x*.94,4))+r'\textwidth}' for x in w)+'@{}'
            if b.get('caption'):out.append(r'\Needspace{6\baselineskip}\noindent Таблица '+str(b['number'])+' — '+texesc(b['caption'])+r'\par\nopagebreak[4]')
            out.append(r'\begingroup\small\begin{longtable}{'+cols+'}')
            out.extend([r'\toprule',' & '.join(r'\textbf{'+texesc(x)+'}' for x in b['headers'])+r'\\',r'\midrule',r'\endhead'])
            for row in b['rows']:out.append(' & '.join(texesc(x) for x in row)+r'\\[3pt]')
            out.extend([r'\bottomrule',r'\end{longtable}\endgroup'])
        elif t=='code':out.append(r'\begin{quote}\ttfamily\small\raggedright '+r'\\'.join(texesc(line) for line in b['text'].splitlines())+r'\end{quote}')
        elif t=='equation':out.append(r'\begin{equation}'+b['latex']+r'\end{equation}')
        elif t=='image':out.append(r'\begin{center}\textbf{'+texesc(b['caption'])+r'}\par\medskip\includegraphics[width='+str(b.get('width_fraction',.95))+r'\textwidth]{'+b['path']+r'}\par\smallskip Рисунок '+str(b.get('number',1))+r'\end{center}')
        elif t=='appendix':out.extend([r'\clearpage\begin{flushright}ПРИЛОЖЕНИЕ\end{flushright}',r'\phantomsection\section*{'+texesc(b['text'])+'}',r'\addcontentsline{toc}{section}{Приложение. '+texesc(b['text'].capitalize())+'}'])
    out.extend([r'\registration',r'\label{doc-last-page}',r'\end{document}'])
    (BASE/(d['name']+'.tex')).write_text('\n\n'.join(out),encoding='utf-8')

def write_pre(d):
    out=['документ(ГОСТ-19-106-78)','','--','','лист-утверждения()','поле-1 - Национальный исследовательский ядерный университет «МИФИ»','поле-3-п - '+d['project'],'поле-3-д - '+d['title'],'поле-4 - '+d['code']+'-ЛУ','поле-5 - Листов 1','поле-6 - Разработал Борис Шкляр','поле-7 - 2026','--','','титульный-лист()','лу - '+d['code']+'-ЛУ','поле-3-п - '+d['project'],'поле-3-д - '+d['title'],'поле-4 - '+d['code'],'поле-7 - 2026','--','','аннотация()','',d['annotation'],'','--','','содержание()','']
    for b in d['blocks']:
        t=b['type']
        if t=='body':out.extend([b['text'],''])
        elif t.startswith('heading'):out.extend(['+'*int(t[-1])+' '+b['text'],''])
        elif t in ['list','references']:out.extend([(') ' if t=='references' else '- ')+v for v in b['items']]+[''])
        elif t=='table':
            n=len(b['headers']);w=b.get('widths') or [1/n]*n
            out.extend(['таблица(таблица-'+str(b['number'])+') '+b.get('caption',''),'|+','||'.join(('|%' if i==0 else '%')+str(round(w[i]*100))+',>. '+v for i,v in enumerate(b['headers'])),'|-'])
            for row in b['rows']:out.extend(['|'+v for v in row]+['|-'])
            out.extend(['--',''])
        elif t=='code':out.extend(['листинг(shell)',b['text'],'--',''])
        elif t=='equation':out.extend(['формула(вес-внимания) '+b['latex'],''])
        elif t=='image':out.extend(['рисунок('+Path(b['path']).stem+', png, 17) '+b['caption'],''])
        elif t=='appendix':out.extend(['приложение() '+b['text'],''])
    out.extend(['лист-регистрации-изменений()',''])
    (BASE/(d['name']+'.pre')).write_text('\n'.join(out),encoding='utf-8')

def setfont(style,size=12,bold=None):
    style.font.name=FONT;style.font.size=Pt(size);style.font.color.rgb=RGBColor(0,0,0)
    if bold is not None:style.font.bold=bold
    rpr=style.element.get_or_add_rPr();rf=rpr.find(qn('w:rFonts'))
    if rf is None:rf=OxmlElement('w:rFonts');rpr.insert(0,rf)
    for a in ('asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme'):rf.attrib.pop(qn('w:'+a),None)
    for a in ('ascii','hAnsi','eastAsia','cs'):rf.set(qn('w:'+a),FONT)

def page(s):
    s.page_width=Mm(210);s.page_height=Mm(297)
    s.left_margin=Mm(20);s.right_margin=Mm(10);s.top_margin=Mm(25);s.bottom_margin=Mm(15);s.header_distance=Mm(6);s.footer_distance=Mm(8)

def para(doc,text='',style=None,align=None,before=0,after=0,size=None,bold=False):
    p=doc.add_paragraph(style=style);p.paragraph_format.space_before=Pt(before);p.paragraph_format.space_after=Pt(after)
    if align is not None:p.alignment=align;p.paragraph_format.first_line_indent=Mm(0)
    r=p.add_run(text)
    if size:r.font.size=Pt(size)
    if bold:r.bold=True
    return p

def field(p,instr):
    for typ,txt in [('begin',None),(None,instr),('separate',None),(None,'1'),('end',None)]:
        r=OxmlElement('w:r')
        if typ:x=OxmlElement('w:fldChar');x.set(qn('w:fldCharType'),typ)
        elif txt==instr:x=OxmlElement('w:instrText');x.set(qn('xml:space'),'preserve');x.text=' '+instr+' '
        else:x=OxmlElement('w:t');x.text=txt
        r.append(x);p._p.append(r)

def set_num(doc):
    nums=doc.part.numbering_part.element
    aid=max([int(x.get(qn('w:abstractNumId'))) for x in nums.findall(qn('w:abstractNum'))]+[0])+1
    nid=max([int(x.get(qn('w:numId'))) for x in nums.findall(qn('w:num'))]+[0])+1
    abstract=OxmlElement('w:abstractNum');abstract.set(qn('w:abstractNumId'),str(aid))
    ml=OxmlElement('w:multiLevelType');ml.set(qn('w:val'),'multilevel');abstract.append(ml)
    for i in range(3):
        lv=OxmlElement('w:lvl');lv.set(qn('w:ilvl'),str(i))
        for tag,val in [('start','1'),('numFmt','decimal'),('pStyle',f'Heading{i+1}'),('lvlText','.'.join('%'+str(j+1) for j in range(i+1))+'.'),('lvlJc','left'),('suff','space')]:
            e=OxmlElement('w:'+tag);e.set(qn('w:val'),val);lv.append(e)
        abstract.append(lv)
        pp=doc.styles[f'Heading {i+1}'].element.get_or_add_pPr();pr=OxmlElement('w:numPr')
        for tag,val in [('ilvl',i),('numId',nid)]:e=OxmlElement('w:'+tag);e.set(qn('w:val'),str(val));pr.append(e)
        pp.append(pr)
    nums.append(abstract);num=OxmlElement('w:num');num.set(qn('w:numId'),str(nid));ref=OxmlElement('w:abstractNumId');ref.set(qn('w:val'),str(aid));num.append(ref);nums.append(num)

def tabledoc(doc,headers,rows,widths=None):
    n=len(headers);widths=widths or [1/n]*n
    tb=doc.add_table(rows=1,cols=n);tb.style='Table Grid';tb.autofit=False;tb.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,w in enumerate(widths):tb.columns[i].width=Mm(w*180)
    for i,t in enumerate(headers):tb.rows[0].cells[i].text=t
    for row in rows:
        cells=tb.add_row().cells
        for i,t in enumerate(row):cells[i].text=t
    hr=OxmlElement('w:tblHeader');tb.rows[0]._tr.get_or_add_trPr().append(hr)
    for ri,row in enumerate(tb.rows):
        cs=OxmlElement('w:cantSplit');row._tr.get_or_add_trPr().append(cs)
        for i,cell in enumerate(row.cells):
            cell.width=Mm(widths[i]*180);cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            for pp in cell.paragraphs:
                pf=pp.paragraph_format;pf.first_line_indent=Mm(0);pf.space_before=Pt(3);pf.space_after=Pt(3);pf.line_spacing=1.1;pf.keep_with_next=ri==0
                for rr in pp.runs:rr.font.name=FONT;rr.font.size=Pt(10.5);rr.bold=ri==0
    return tb

def bookmark(p,name,idn):
    s=OxmlElement('w:bookmarkStart');s.set(qn('w:id'),str(idn));s.set(qn('w:name'),name)
    e=OxmlElement('w:bookmarkEnd');e.set(qn('w:id'),str(idn));p._p.insert(0,s);p._p.append(e)

def toc_entries(d):
    seq=[0,0,0];entries=[]
    for idx,b in enumerate(d['blocks']):
        if b['type'].startswith('heading'):
            lvl=int(b['type'][-1]);seq[lvl-1]+=1
            for j in range(lvl,3):seq[j]=0
            entries.append(dict(title=b['text'],number='.'.join(map(str,seq[:lvl]))+'.',level=lvl,bookmark=f'sec_{idx}',idx=idx))
        elif b['type']=='appendix':entries.append(dict(title='Приложение. '+b['text'].capitalize(),number='',level=1,bookmark=f'sec_{idx}',idx=idx))
    entries.append(dict(title='Лист регистрации изменений',number='',level=1,bookmark='registration',idx=9999));return entries

def write_docx(d,page_map=None,total_pages=None):
    doc=Document();page(doc.sections[0]);styles=doc.styles
    for s in ['Normal','Title','Heading 1','Heading 2','Heading 3','Header','Footer','List Bullet','List Number','Caption']:setfont(styles[s],12)
    pf=styles['Normal'].paragraph_format;pf.first_line_indent=Mm(12.5);pf.space_after=Pt(0);pf.line_spacing=1.25;pf.widow_control=True
    for i in range(1,4):
        st=styles[f'Heading {i}'];st.font.bold=True;st.font.italic=False;pf=st.paragraph_format
        pf.first_line_indent=Mm(0 if i==1 else 12.5);pf.left_indent=Mm(0);pf.space_before=Pt(48 if i<3 else 36);pf.space_after=Pt(36 if i<3 else 24);pf.keep_with_next=True;pf.keep_together=True;pf.alignment=WD_ALIGN_PARAGRAPH.CENTER if i==1 else WD_ALIGN_PARAGRAPH.LEFT;st.font.all_caps=i==1
    set_num(doc);center=WD_ALIGN_PARAGRAPH.CENTER;right=WD_ALIGN_PARAGRAPH.RIGHT
    para(doc,'Национальный исследовательский ядерный университет «МИФИ»',align=center)
    t=doc.add_table(rows=1,cols=2);t.autofit=False
    for i,label in enumerate(['СОГЛАСОВАНО','УТВЕРЖДАЮ']):
        cell=t.cell(0,i);cell.text=label+'\n\n____________________________\nдолжность\n\n\n\n____________________________\nподпись, инициалы, фамилия\n\n«____» _________________2026 г.'
        for pp in cell.paragraphs:pp.paragraph_format.first_line_indent=Mm(0);pp.paragraph_format.space_before=Pt(12)
    para(doc,d['project'].upper(),align=center,before=72,size=18,bold=True);para(doc,d['title'],align=center,before=20,size=14)
    para(doc,'ЛИСТ УТВЕРЖДЕНИЯ',align=center,before=20);para(doc,d['code']+'-ЛУ',align=center,before=16);para(doc,'Листов 1',align=center,before=10)
    para(doc,'Разработал\n\n\n\n____________________________\nБорис Шкляр\nподпись\n\n«____» _________________2026 г.',align=right,before=48);para(doc,'2026',align=center,before=36)
    s=doc.add_section(WD_SECTION_START.NEW_PAGE);page(s);s.header.is_linked_to_previous=False;s.footer.is_linked_to_previous=False
    para(doc,'Национальный исследовательский ядерный университет «МИФИ»',align=center);para(doc,'Большое домашнее задание по дисциплине\n«Генеративный искусственный интеллект: модели и методы»',align=center,before=16)
    para(doc,'Лист утверждения\n'+d['code']+'-ЛУ',before=36);para(doc,d['project'].upper(),align=center,before=92,size=18,bold=True);para(doc,d['title'],align=center,before=20,size=14);para(doc,d['code'],align=center,before=20)
    para(doc,'Листов '+str(total_pages or 12),align=center,before=14);para(doc,'Версия '+d.get('edition','3.0'),align=center,before=24);para(doc,'Разработчик: Борис Шкляр',before=84);para(doc,'Москва\n2026',align=center,before=54)
    s=doc.add_section(WD_SECTION_START.NEW_PAGE);page(s);s.header.is_linked_to_previous=False;s.footer.is_linked_to_previous=False;pn=OxmlElement('w:pgNumType');pn.set(qn('w:start'),'2');s._sectPr.append(pn)
    hp=s.header.paragraphs[0];hp.alignment=center;hp.paragraph_format.first_line_indent=Mm(0);hp.paragraph_format.line_spacing=1;field(hp,'PAGE');hp.add_run('\n'+d['code'])
    para(doc,'АННОТАЦИЯ',align=center,after=36,bold=True);para(doc,d['annotation']);doc.add_page_break();para(doc,'СОДЕРЖАНИЕ',align=center,after=36,bold=True)
    entries=toc_entries(d)
    for e in entries:
        pp=para(doc,(e['number']+' ' if e['number'] else '')+e['title']+'\t'+str((page_map or {}).get(e['bookmark'],'')))
        pf=pp.paragraph_format;pf.first_line_indent=Mm(0);pf.left_indent=Mm(6*(e['level']-1));pf.space_after=Pt(3);pf.line_spacing=1;pf.tab_stops.add_tab_stop(Mm(178),WD_TAB_ALIGNMENT.RIGHT,WD_TAB_LEADER.DOTS)
    doc.add_page_break()
    for idx,b in enumerate(d['blocks']):
        typ=b['type']
        if typ=='body':para(doc,b['text'])
        elif typ.startswith('heading'):pp=doc.add_paragraph(b['text'],style=f'Heading {typ[-1]}');bookmark(pp,f'sec_{idx}',idx+1)
        elif typ in ['list','references']:
            for i,v in enumerate(b['items']):
                pp=para(doc,v if typ=='list' else str(i+1)+'. '+v,style='List Bullet' if typ=='list' else 'Normal');pf=pp.paragraph_format;pf.first_line_indent=Mm(0);pf.left_indent=Mm(8);pf.space_after=Pt(3 if typ=='references' else 6)
                if typ=='references':pf.line_spacing=1.1
        elif typ=='table':
            if b.get('caption'):pp=para(doc,'Таблица '+str(b['number'])+' — '+b['caption'],before=12,after=6);pp.paragraph_format.first_line_indent=Mm(0);pp.paragraph_format.keep_with_next=True
            tabledoc(doc,b['headers'],b['rows'],b.get('widths'));para(doc,'',after=6)
        elif typ=='code':
            pp=para(doc,b['text']);pp.paragraph_format.first_line_indent=Mm(0);pp.paragraph_format.left_indent=Mm(10)
            for rr in pp.runs:rr.font.name='DejaVu Sans Mono';rr.font.size=Pt(10)
        elif typ=='equation':para(doc,b['text'],align=center,before=12,after=12)
        elif typ=='image':
            para(doc,b['caption'],align=center,before=12,after=10,bold=True);pp=para(doc,align=center);pp.add_run().add_picture(str(BASE/b['path']),width=Mm(180*b.get('width_fraction',.95)));para(doc,'Рисунок '+str(b.get('number',1)),align=center,after=12)
        elif typ=='appendix':
            pp=para(doc,'ПРИЛОЖЕНИЕ',align=right);pp.paragraph_format.page_break_before=True;pp=para(doc,b['text'],align=center,before=36,after=36,bold=True);bookmark(pp,f'sec_{idx}',idx+1)
    pp=para(doc,'ЛИСТ РЕГИСТРАЦИИ ИЗМЕНЕНИЙ',align=center,after=36,bold=True);pp.paragraph_format.page_break_before=True;bookmark(pp,'registration',9999)
    widths=[.045,.085,.085,.07,.095,.095,.095,.19,.075,.065];tb=doc.add_table(rows=10,cols=10);tb.style='Table Grid';tb.autofit=False;tb.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,w in enumerate(widths):tb.columns[i].width=Mm(w*180)
    for row in tb.rows:
        for i,cell in enumerate(row.cells):
            cell.width=Mm(widths[i]*180);mar=OxmlElement('w:tcMar')
            for side in ['left','right']:el=OxmlElement('w:'+side);el.set(qn('w:w'),'35');el.set(qn('w:type'),'dxa');mar.append(el)
            cell._tc.get_or_add_tcPr().append(mar)
    tb.cell(0,1).merge(tb.cell(0,4)).text='Номера листов (страниц)'
    labels={0:'Изм.',5:'Всего\nлистов\nв доку-\nменте',6:'Номер\nдоку-\nмента',7:'Входящий номер и дата',8:'Подпись',9:'Дата'}
    for i,label in labels.items():tb.cell(0,i).merge(tb.cell(1,i)).text=label
    for i,label in enumerate(['изме-\nненных','заме-\nненных','новых','аннули-\nрован-\nных'],1):tb.cell(1,i).text=label
    for ri,row in enumerate(tb.rows):
        if ri>1:row.height=Mm(12)
        for i,cell in enumerate(row.cells):
            if ri>1:cell.width=Mm(widths[i]*180)
            cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            for pp in cell.paragraphs:
                pp.alignment=center;pf=pp.paragraph_format;pf.first_line_indent=Mm(0);pf.line_spacing=1;pf.space_before=Pt(3);pf.space_after=Pt(3)
                for rr in pp.runs:rr.font.size=Pt(8);rr.font.name=FONT
    doc.core_properties.author='Борис Шкляр';doc.core_properties.title=d['project']+'. '+d['title'];doc.core_properties.language='ru-RU';doc.save(BASE/(d['name']+'.docx'));return entries

def write_google_doc_payload(d,page_map=None,total_pages=None):
    def p(text,typ='body',**extra):return dict(type=typ,text=text,**extra)
    uni='Национальный исследовательский ядерный университет «МИФИ»';sig='____________________________\nподпись, инициалы, фамилия\n«____» _________________ 2026 г.'
    heads={e['idx']:e for e in toc_entries(d)};main=[]
    for idx,block in enumerate(d['blocks']):
        b=copy.deepcopy(block)
        if idx in heads and b['type'].startswith('heading'):b['number']=heads[idx]['number'];b['text']=b['number']+' '+b['text']
        if b['type']=='appendix':b['page_break_before']=True
        main.append(b)
    payload={'schema_version':'1.0','document_title':d['project']+'. '+d['title'],'document_code':d['code'],'author':'Борис Шкляр','edition':d.get('edition','3.0'),'page_style':{'size':'A4','margins_mm':{'left':20,'right':10,'top':25,'bottom':15},'font':'Tinos','font_size_pt':12,'line_spacing':1.25,'first_line_indent_mm':12.5},'header':{'alignment':'center','fields':['page_number','document_code'],'omit_on':['approval','title'],'first_visible_document_page':2},'pagination_note':'Лист утверждения не входит в нумерацию. Титульный лист считается первым. Номера оглавления относятся к DOCX; при переносе в Google Docs содержание следует обновить.','sections':[
    {'kind':'approval','page_break_before':False,'blocks':[p(uni,alignment='center'),{'type':'table','headers':[],'rows':[['СОГЛАСОВАНО\n____________________________\nдолжность\n'+sig,'УТВЕРЖДАЮ\n____________________________\nдолжность\n'+sig]]},p(d['project'].upper(),'title',alignment='center'),p(d['title'],alignment='center'),p('ЛИСТ УТВЕРЖДЕНИЯ',alignment='center'),p(d['code']+'-ЛУ',alignment='center'),p('Листов 1',alignment='center'),p('Разработал\n____________________________\nБорис Шкляр\nподпись\n«____» _________________ 2026 г.',alignment='right'),p('2026',alignment='center')]},
    {'kind':'title','page_break_before':True,'blocks':[p(uni,alignment='center'),p('Большое домашнее задание по дисциплине\n«Генеративный искусственный интеллект: модели и методы»',alignment='center'),p('Лист утверждения\n'+d['code']+'-ЛУ'),p(d['project'].upper(),'title',alignment='center'),p(d['title'],alignment='center'),p(d['code'],alignment='center'),p('Листов '+str(total_pages or 12),alignment='center'),p('Версия '+d.get('edition','3.0'),alignment='center'),p('Разработчик: Борис Шкляр'),p('Москва\n2026',alignment='center')]},
    {'kind':'annotation','page_break_before':True,'blocks':[p('АННОТАЦИЯ','heading1',unnumbered=True),p(d['annotation'])]},
    {'kind':'contents','page_break_before':True,'blocks':[p('СОДЕРЖАНИЕ','heading1',unnumbered=True),{'type':'toc','entries':[dict(text=(e['number']+' ' if e['number'] else '')+e['title'],level=e['level'],reference_page=(page_map or {}).get(e['bookmark'])) for e in toc_entries(d)]}]},
    {'kind':'main','page_break_before':True,'blocks':main},
    {'kind':'registration','page_break_before':True,'blocks':[p('ЛИСТ РЕГИСТРАЦИИ ИЗМЕНЕНИЙ','heading1',unnumbered=True),{'type':'table','headers':['Изм.','Номера листов: измененных','замененных','новых','аннулированных','Всего листов в документе','Номер документа','Входящий номер и дата','Подпись','Дата'],'rows':[['']*10 for _ in range(8)]}]}]}
    (BASE/(d['name']+'_google_docs.json')).write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding='utf-8')

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--which',choices=['tz','pz','both'],default='both');ap.add_argument('--page-maps');args=ap.parse_args();maps=json.loads(Path(args.page_maps).read_text()) if args.page_maps else {}
    for name in ['tz','pz']:
        if args.which not in [name,'both']:continue
        d=json.loads((BASE/('echo_attention_'+name+'_content.json')).read_text());write_tex(d);write_pre(d);m=maps.get(name,{});entries=write_docx(d,m.get('pages'),m.get('total'));write_google_doc_payload(d,m.get('pages'),m.get('total'));(BASE/(d['name']+'_headings.json')).write_text(json.dumps(entries,ensure_ascii=False,indent=2),encoding='utf-8');print(d['name'],len(d['blocks']),'blocks')
