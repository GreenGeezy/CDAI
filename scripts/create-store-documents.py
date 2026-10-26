from pathlib import Path
import json
from docx import Document
from docx.shared import Inches,Pt,RGBColor
root=Path(__file__).resolve().parents[1]
out=root/'output'/'submission'
out.mkdir(parents=True,exist_ok=True)
fields=json.loads((root/'scripts'/'store-copy.json').read_text(encoding='utf-8'))
for field,maximum in [('Name',30),('Subtitle',30),('Keywords',100),('Promotional Text',170),('Description',4000),('App Review Notes',4000)]:
    assert len(fields[field])<=maximum,(field,len(fields[field]))
doc=Document()
sec=doc.sections[0];sec.top_margin=sec.bottom_margin=Inches(.7);sec.left_margin=sec.right_margin=Inches(.8)
for style in ['Normal','Title','Heading 1','Heading 2']:
    doc.styles[style].font.name='Calibri';doc.styles[style].font.color.rgb=RGBColor(0,0,0)
doc.styles['Normal'].font.size=Pt(11);doc.styles['Normal'].paragraph_format.space_after=Pt(7)
doc.add_heading('InfuseKit App Store Copy',0)
for name,value in fields.items():
    if name=='Description':doc.add_page_break()
    if name=='App Review Notes':doc.add_page_break()
    doc.add_heading(name,1)
    for para in value.split('\n\n'):doc.add_paragraph(para)
doc.save(out/'InfuseKit-App-Store-Copy.docx')
(out/'InfuseKit-App-Store-Copy.txt').write_text('\n\n'.join(name+'\n'+value for name,value in fields.items()),encoding='utf-8')
print('Created copy documents. Field lengths:',{k:len(fields[k]) for k in ['Name','Subtitle','Keywords','Promotional Text','Description','App Review Notes']})
