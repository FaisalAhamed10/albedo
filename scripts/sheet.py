"""contact sheet: python sheet.py DIR OUT prefix[,prefix] cols cellw"""
import sys,glob,os
from PIL import Image
d,o,pre,cols,cw=sys.argv[1],sys.argv[2],sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5])
fs=[f for p in pre for f in sorted(glob.glob(f'{d}/{p}*'))]
ims=[Image.open(f).convert('RGB') for f in fs]
ims=[i.resize((cw,int(i.height*cw/i.width))) for i in ims]
h=max(i.height for i in ims);r=-(-len(ims)//cols)
s=Image.new('RGB',(cols*cw,r*h))
for k,i in enumerate(ims): s.paste(i,((k%cols)*cw,(k//cols)*h))
s.save(o,quality=88)
