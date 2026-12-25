# Gambar bab

Setiap `tX-bNN.py` membina satu adegan 3D dan merendernya dengan Blender (Cycles). Gambar siap berada di `gambar/bab/`.

```bash
cd tools/gambar
pip install bpy==5.2.6 pillow      # perlu Python 3.13
node tekstur.cjs                   # sekali sahaja, perlu Playwright; membuat tekstur bendera dan kertas
python t4-b01.py 0.4 12            # draf kecil: skala, sampel
mkdir -p akhir && python t4-b01.py 1 40 akhir   # saiz penuh 936×1200
python -c "from PIL import Image; Image.open('akhir/t4-b01.png').convert('RGB').save('../../gambar/bab/t4-b01.webp', quality=84, method=6)"
```

`bendera.svg` datang daripada pakej npm `svg-country-flags`. Semua gambar ialah gambaran; butirannya tidak dijamin sama dengan bangunan atau benda sebenar.
