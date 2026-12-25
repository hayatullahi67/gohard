from PIL import Image

SRC = r'C:/Users/USER/Downloads/gohardlogo.jpeg'
OUT = r'C:/Users/USER/Desktop/gohard/assets/logo.png'

im = Image.open(SRC).convert('RGB')
g = im.convert('L')
print('source size:', im.size, 'extrema:', g.getextrema())

# Find the bright wordmark area (ignore the black background)
mask = g.point(lambda p: 255 if p > 40 else 0)
bbox = mask.getbbox()
print('content bbox:', bbox)

pad = 12
left = max(0, bbox[0] - pad)
top = max(0, bbox[1] - pad)
right = min(im.width, bbox[2] + pad)
bottom = min(im.height, bbox[3] + pad)

crop = im.crop((left, top, right, bottom)).convert('L')

# White logo with luminance used as alpha -> black background becomes transparent
alpha = crop.point(lambda p: min(255, int(p * 1.08)))
rgba = Image.new('RGBA', crop.size, (255, 255, 255, 0))
rgba.putalpha(alpha)
rgba.save(OUT, optimize=True)
print('wrote', OUT, rgba.size)
