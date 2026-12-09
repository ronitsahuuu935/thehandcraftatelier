import json,re,shutil
from pathlib import Path
from PIL import Image,ImageOps
root=Path(__file__).resolve().parents[1]
folder=root/'public/media/products'
backup=root/'.local-backups/catalog-december-2026'
backup.mkdir(exist_ok=True)
# Each group is a product; each mapping is a selectable colour and its gallery.
groups=[
('Little Brown Sheep Shirt','Shirts','🐻 A tiny woodland teddy brings a playful touch to this button-front shirt. Pair your favourite colour with denim for an easy weekend outfit. 🌿','sheep,lamb,brown,animal,button front,mandarin collar,long sleeve',{'White':'0.png 1.jpg','Dusty Rose':'2.png 3.png','Ivory':'4.png 5.png','Sage Green':'6.png 7.png','Lavender':'8.png 9.png'}),
('Olive Meadow Co-ord Set','Co-ord set','🌿 An olive-green top and matching trousers with delicate botanical details. Wear the pieces together for a relaxed, coordinated look. ✨','olive,green,botanical,matching set,trousers,womens',{'Olive Green':'10.png 11.jpeg'}),
('Little Chilli Embroidered Tee','T- shirt','🌶️ Tiny red chillies add a cheeky pop of colour to this white tee. An easy way to bring a little spice to your everyday denim. ❤️','chilli,chili,pepper,red,white,tshirt,t shirt,tee,food',{'White':'12.png 13.png 13.1.jpg'}),
('Woodland Bunny Garden Shirt','Shirts','🐰 A little bunny nestles among colourful garden details on this short-sleeve shirt. Choose a soft shade and let the embroidery do the talking. 🌼','bunny,rabbit,woodland,animal,garden,short sleeve',{'Dusty Rose':'14.png','Sage Green':'15.png','White':'16.png','Ivory':'17.png','Lavender':'18.png','Sky Blue':'20.jpg'}),
('Crimson Branch Embroidered Shirt','Shirts','🌿 Crimson branches sweep across the shoulder of this button-front shirt. A striking botanical detail for dinner plans and dressed-up everyday moments. ❤️','branch,red,crimson,botanical,shoulder,long sleeve',{'Dusty Rose':'21.png 22.png','Lavender':'23.png 24.png','Ivory':'25.png 26.png','Sage Green':'28.png 29.png','White':'30.png 31.png','Blush Pink':'32.webp 33.webp'}),
('Meadow Sprig Embroidered Shirt','Shirts','🌼 A delicate floral sprig sits at the chest of this everyday shirt. Soft colours and fine botanical details make it easy to style with your favourite trousers. 🌿','sprig,floral,flower,botanical,long sleeve,minimal',{'Ivory':'34.png 35.png','White':'36.webp 37.webp 39.webp 40.webp 42.webp','Lavender':'38.png 42.2.png','Dusty Rose':'41.png 42.1.png','Sage Green':'42.png 42.3.png'}),
('Wildflower Trail Tee','T- shirt','🌸 A trail of colourful wildflowers climbs from the hem of this white tee. A little wearable garden for brightening your everyday outfits. 🌿','wildflower,floral,flower,white,tshirt,t shirt,tee,hem',{'White':'43.jpg 43.png 43.1.jpg'}),
('Berry Blossom Kids Jumpsuit','Kids','🌸 A rich berry shade and floral details make this little jumpsuit full of charm. A playful one-piece look for family outings and special photographs. ✨','kids,child,girl,jumpsuit,berry,burgundy,floral,sleeveless',{'Berry':'44.png 45.png'}),
('Bluebell Garden Embroidered Shirt','Shirts','💙 Blue flowers and leafy stems bring a fresh garden feel to this shirt. Explore the colour options and close-up views to find your favourite combination. 🌿','bluebell,blue flower,floral,botanical,long sleeve,garden',{'Dusty Rose':'46.png 51.png 55.png 58.png','Ivory':'47.png 50.png 54.png 57.png','Lavender':'48.png 52.png 56.png 60.png','Sage Green':'49.png 53.png 59.png 61.png','White':'62.webp 63.webp','Sky Blue':'64.webp'}),
('Teddy & Bows Kids Vest','Kids','🐰 A sweet bunny and little garden motifs decorate this sage-green vest. Layer it over a simple top for a playful little outfit. 🌸','kids,child,girl,vest,waistcoat,teddy,bear,bow,sage,green,sleeveless',{'Sage Green':'65.png 66.png'}),
('Golden Buttercup Shirt','Shirts','🌼 Golden flowers wind across this short-sleeve shirt, adding a sunny touch to soft colours. Team it with simple trousers for an easy botanical look. ☀️','yellow flower,buttercup,floral,botanical,short sleeve,summer',{'Dusty Rose':'67.png 68.png','Ivory':'69.png 70.png','Sage Green':'71.png 72.png 73.png','Lavender':'74.png 75.png 76.png','White':'77.png 78.webp 79.webp 80.webp 81.webp 82.png'}),
('Lemon Sky Blossom Shirt','Shirts','💛 Sky-blue blossoms stand out against a sunny lemon-yellow shirt. A cheerful choice for weekends, holidays and days that need a little colour. 🌼','lemon,yellow,blue flower,floral,long sleeve,summer',{'Lemon Yellow':'83.png 83.1.jpg'}),
('Palm Escape Embroidered Shirt','Shirts','🌴 Tiny palm trees bring a holiday mood to this white shirt. Keep the styling simple with denim or relaxed trousers and let the tropical details shine. ☀️','palm,tree,tropical,holiday,white,unisex,long sleeve',{'White':'85.png 86.webp 87.webp 84.JPG'}),
('Emerald Daisy Kids Co-ord','Kids','🌼 Bright floral details frame the neckline and sleeves of this emerald-green outfit. A matching top and trousers create a charming look for little celebrations. 💚','kids,child,girl,green,emerald,daisy,floral,co ord,matching set',{'Emerald Green':'90.png 89.png 88.png'}),
('Everyday Grace Kurta Set','Co-ord set','✨ A long tunic and matching trousers create a simple, graceful outfit. Choose from earthy tones, rich colours and soft pastels to suit your day. 🌿','kurta,tunic,matching set,womens,long sleeve,minimal,ethnic',{'Sand':'91.png','Olive Green':'92.png','Black':'93.png','Red':'94.png','Lavender':'95.png','Mustard':'96.png','Peach':'97.png','White':'98.png'}),
('Ruby Drop Shirt & Palazzo Set','Co-ord set','❤️ Little ruby-red accents brighten a light shirt paired with brown palazzo trousers. A relaxed two-piece look with a playful finishing touch. ✨','ruby,red,white,brown,palazzo,matching set,womens',{'White & Brown':'99.webp 99.1.jpg'}),
('Peach Blossom Co-ord','Co-ord set','🌸 A peach-pink top and matching trousers with pretty floral accents. A sweet coordinated outfit for little adventures and family days. ✨','womens,peach,pink,floral,co ord,matching set',{'Peach Pink':'103.webp'}),
('Midnight Botanical Sketch Shirt','Shirts','🖤 Fine dark botanical lines sweep across this white short-sleeve shirt. An expressive floral design that pairs beautifully with simple, solid colours. 🌿','black,white,line art,botanical,floral,sketch,short sleeve',{'White':'106.webp 107.webp 108.webp 109.webp'}),
('Summer Fruit Sleeveless Shirt','Shirts','🍒 Tiny colourful fruit motifs bring a playful touch to this light sleeveless shirt. Wear it with denim or relaxed trousers for an easy sunny-day look. ☀️','fruit,cherry,summer,sleeveless,ivory,womens,food',{'Ivory':'110.webp 111.webp 112.webp'}),
('Moonlit Daisy Garland Tee','T- shirt','🌼 A delicate daisy garland frames the neckline of this black tee. A floral detail that makes a simple everyday outfit feel special. 🖤','daisy,garland,neckline,black,floral,tshirt,t shirt,tee',{'Black':'113.png 114.png 115.webp 116.png 117.webp'}),
('Wildflower Monogram Wreath Tee','Personalized','🌸 A colourful floral wreath surrounds a letter motif on this black tee. A charming botanical look with a personal touch; the photographed design shows the displayed initial. ✨','monogram,initial,letter,wreath,floral,black,tshirt,t shirt,tee',{'Black':'118.webp 119.webp 119.1.jpg'}),
('Songbird Pocket Shirt','Shirts','🐦 A little dark songbird rests on a leafy branch beside the pocket. This light short-sleeve shirt brings a quiet nature-inspired detail to everyday dressing. 🌿','bird,songbird,pocket,branch,white,short sleeve,nature',{'White':'120.webp 121.webp 124.webp'}),
('Little Songbird Peplum Co-ord','Kids','🐦 A tiny bird detail decorates a light peplum top with matching trousers. A sweet, simple two-piece outfit for little explorers. 🌿','kids,child,girl,bird,peplum,beige,co ord,matching set',{'Natural Beige':'122.webp 123.webp 123.1.jpg'}),
('Regal Lion Embroidered Shirt','Shirts','🌹 A fine outlined rose sits at the chest of this button-front shirt. Choose a soft colour for an understated floral look that works from daytime plans to dinner. ✨','lion,king,animal,line art,outline,long sleeve,statement',{'Dusty Rose':'127.png 128.png','Ivory':'129.png 130.png','Sage Green':'131.png 132.png','Lavender':'133.png 134.png','White':'135.png 136.png'})]
keep={1016:('midnight-web','🕸️ A white hand-embroidered spiderweb stands out on this black cotton tee. Bring a little mystery to everyday denim with a bold, artistic detail. 🖤','spider,web,black,white,tshirt,t shirt,tee,hand embroidered'),1022:('peach-pink-daisy','🌼 Daisy embroidery adds a cheerful touch to this matching top and trousers. Choose your favourite pastel shade for an easy coordinated look. ✨','daisy,floral,pastel,peach,pink,co ord,matching set'),1023:('forget-me-not','💙 Forget-me-not florals bring a delicate garden touch to this white handmade tee. Pair it with denim for an easy outfit full of little details. 🌿','forget me not,floral,flower,white,tshirt,t shirt,tee'),1024:('artistic-muse','🎨 A minimalist face, embroidered in black, pink and orange, turns this white cotton tee into wearable art. An expressive everyday piece for your creative side. ✨','face,art,line art,white,pink,orange,tshirt,t shirt,tee'),1033:('abstract-line-art','✨ White and gold abstract waves bring movement to this colourful shirt-and-palazzo look. A creative outfit for brunch, travel and relaxed days out. 🎨','abstract,line art,wave,palazzo,co ord,matching set'),1034:('daisy-dream','🌼 Five delicate daisies bloom on this beige cotton co-ord. A pleated top and matching palazzo trousers create a soft, garden-inspired outfit. 🌿','daisy,dream,beige,floral,pleated,palazzo,co ord,matching set'),1036:('cherry-peplum','🍒 Cherry details bring a playful touch to this peplum co-ord. Choose your favourite colour and wear the matching pieces together for an easy, charming outfit. ✨','cherry,peplum,fruit,co ord,matching set,womens')}
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
plan=[]; catalog=[]
for index,(name,cat,desc,tags,variants) in enumerate(groups):
 gallery=[]
 for color,files in variants.items():
  for n,filename in enumerate(files.split(),1):
   target=f'{slug(name)}-{slug(color)}-{n:02}.webp'
   plan.append((folder/filename,folder/target))
   gallery.append({'source':'/media/products/'+target,'color':color,'contain':True})
 catalog.append(dict(id=2001+index,name=name,category=cat,price=0,stock_quantity=0,sizes=['S','M','L','XL'] if cat!='Kids' else ['2–3 years','4–5 years','6–7 years'],tag=', '.join(['New','handmade','embroidery']+tags.split(',')+list(variants)),description=desc,imageSource=gallery[0]['source'],gallery=gallery))
rows=json.loads((backup/'database-before.json').read_text(encoding='utf-8'))
for row in rows:
 if row['id'] not in keep:continue
 stem,desc,tags=keep[row['id']]; gallery=[]
 for i,item in enumerate(row['gallery']):
  src=next((backup/'preserved').glob(f"{row['id']}-{i}.*"))
  target=f"{stem}-{slug(item.get('color') or 'original')}-{i+1:02}.webp"
  plan.append((src,folder/target));gallery.append({**{k:v for k,v in item.items() if k not in ['src','poster']},'source':'/media/products/'+target})
 catalog.append({**{k:row[k] for k in ['id','name','category','price','stock_quantity','sizes']},'description':desc,'tag':', '.join(['handmade','embroidery']+tags.split(',')),'imageSource':gallery[0]['source'],'gallery':gallery})
# Validate complete assignment before touching originals. Older accessories are retired.
assigned={src.name for src,dest in plan if src.parent==folder}
originals=list(folder.iterdir())
assert {p.name for p in originals if p.stem.replace('.','',1).isdigit()}==assigned
shutil.copytree(folder,backup/'original-product-images',dirs_exist_ok=True)
shutil.copy2(root/'src/data/products.json',backup/'local-products-before.json')
for src,dest in plan:
 with Image.open(src) as im:
  im=ImageOps.exif_transpose(im);im.thumbnail((2000,2400))
  im.save(dest,'WEBP',quality=88,method=6)
 with Image.open(dest) as check: check.load();assert check.format=='WEBP'
for src in originals:
 assert src.resolve().parent==folder.resolve()
 src.unlink()
(root/'src/data/products.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(root/'src/data/catalog-image-map.json').write_text(json.dumps([{'original':str(s.relative_to(root)).replace('\\','/'),'webp':'/media/products/'+d.name} for s,d in plan],indent=2)+'\n',encoding='utf-8')
print(f'Prepared {len(catalog)} products and {len(plan)} WebP photos; originals backed up.')
