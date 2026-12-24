"""Kokoaa kokeiluversion yhdeksi sivuksi: python3 kokeilu/virtaava/build.py
Pikseligrafiikka (hahmot, autot, puomi, maisema) otetaan suoraan pelin index.html:stä, joten tyyli pysyy samana."""
from pathlib import Path
D=Path(__file__).parent;src=(D/'../../index.html').read_text()
def cut(a,b):
    i=src.index(a);return src[i:src.index(b,i)]
gfx='\n'.join([
 cut('const pxH=c=>','/* maapallon mantereet: 144'),
 cut('const PXUK=[','let THM=null;'),
 cut('function pxBgKey(){','/* ---- laatan pinnat: 0 eriste'),
 cut('/* ---- piirtoapurit pääkankaalle','/* ---- ruutukohtaiset merkit'),
 cut('/* ---- hahmojen tila animaatioita','/* betonilätäkkö levittäjän'),
 cut('/* betonilätäkkö levittäjän','/* ---- apulaiset ---- */'),
 cut('const pxTruckXY=','function pxBoomTarget(){'),
 cut('function pxBoom(g){','/* ---- tehosteet pikseleinä ---- */')])
html=(D/'sivu.html').read_text().replace('/*GFX*/',gfx).replace('/*DEMO*/',(D/'demo.js').read_text())
(D/'../virtaava.html').write_text(html);print(len(html))
