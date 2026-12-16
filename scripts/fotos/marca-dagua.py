# Marca d'água da GG nas fotos dos imóveis (mesmo desenho de src/lib/foto.ts). Uso: python3 marca-dagua.py entrada.jpg saida.jpg [...]
import sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
import os
LOGO=Image.open(os.path.join(os.path.dirname(__file__), '../../public/marca/logo-clara.png')).convert('RGBA')
def marcar(im):
    im=im.convert('RGB'); W,H=im.size
    lw=max(60,round(min(W,H*1.33)*0.20)); lh=round(LOGO.height*lw/LOGO.width)
    lg=LOGO.resize((lw,lh),Image.LANCZOS)
    a=lg.split()[3]
    sombra=Image.new('RGBA',lg.size,(0,0,0,0)); sombra.putalpha(a.point(lambda v:int(v*0.45)).filter(ImageFilter.GaussianBlur(max(1,lw//60))))
    lg.putalpha(a.point(lambda v:int(v*0.72)))
    m=round(min(W,H)*0.035); x,y=W-lw-m,H-lh-m
    base=im.convert('RGBA')
    # texto bem clarinho no meio da foto (difícil de cortar)
    tam=max(14,round(W*0.045)); f=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',tam)
    t='ggimoveislitoral.com'; camada=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(camada)
    bx=d.textbbox((0,0),t,font=f); tx=(W-(bx[2]-bx[0]))//2; ty=(H-(bx[3]-bx[1]))//2
    d.text((tx+max(1,tam//18),ty+max(1,tam//18)),t,font=f,fill=(0,0,0,40)); d.text((tx,ty),t,font=f,fill=(255,255,255,80))
    base.alpha_composite(camada)
    base.alpha_composite(sombra,(x+max(1,lw//150),y+max(1,lw//150))); base.alpha_composite(lg,(x,y))
    return base.convert('RGB')
if __name__=='__main__':
    for a,b in zip(sys.argv[1::2],sys.argv[2::2]): marcar(Image.open(a)).save(b,quality=86,progressive=True)
