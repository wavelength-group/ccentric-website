# B&W headshot with extra plain headroom (extends the top row of the background upward)
import sys
from PIL import Image, ImageOps, ImageFilter
src,out=sys.argv[1],sys.argv[2]; ext=int(sys.argv[3]) if len(sys.argv)>3 else 30  # default: minimal headroom
im=Image.open(src).convert('RGB'); W,H=im.size
row=im.crop((0,0,W,6)).resize((W,1)).filter(ImageFilter.GaussianBlur(20)).resize((W,ext+40))
can=Image.new('RGB',(W,H+ext)); can.paste(row,(0,0)); 
top=im.crop((0,0,W,40)); mask=Image.linear_gradient('L').resize((W,40))  # fade in original over 40px
can.paste(im,(0,ext)); can.paste(Image.composite(top,row.crop((0,ext,W,ext+40)),mask),(0,ext))
g=ImageOps.autocontrast(ImageOps.grayscale(can),cutoff=0.3)
side=min(g.size); x0=(g.width-side)//2
g.crop((x0,0,x0+side,side)).resize((1000,1000),Image.LANCZOS).save(out); print('ok',g.size)
