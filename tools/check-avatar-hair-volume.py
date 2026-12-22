#!/usr/bin/env python3
"""Compare scalp-offset silhouettes in Blender mesh coordinates and editor pixels."""
import argparse
import csv
import json
from collections import defaultdict
from itertools import combinations
from math import atan2, cos, degrees, hypot, radians, sin
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ANGLES = (90, 135, 180, 225, 270)
THICKNESS = .0225
TOLERANCE = .015


def normal(u):
    a = radians(u)
    return cos(a), -sin(a)


def normals(angle):
    if angle == 90:
        return range(91, 192, 2)
    if angle == 135:
        return range(48, 187, 2)
    if angle == 225:
        return range(-6, 133, 2)
    if angle == 270:
        return range(-11, 90, 2)
    return range(-6, 187, 2)


def hull(points):
    def chain(sequence):
        side = []
        for p in sequence:
            while len(side) > 1:
                a, b = side[-2:]
                if (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) > 0:
                    break
                side.pop()
            side.append(p)
        return side[:-1]

    vector = sorted(set(points))
    return chain(vector) + chain(reversed(vector))


def scalp_volume(skin, hair, angle, scale, center, *, peak_shift=None, raster=False):
    a, b = hull(skin), hull(hair)
    if len(a) < 3 or len(b) < 3:
        raise ValueError('Hair or scalp mask has no detectable outline')
    head_h = max(p[1] for p in a)-min(p[1] for p in a)
    head_w = max(p[0] for p in a)-min(p[0] for p in a)
    thick = []
    angles = normals(angle)
    for theta in angles:
        u, v = normal(theta)
        scalp_tip = max(x*u+y*v for x,y in a)
        hair_tip = max(x*u+y*v for x,y in b)
        thick.append((hair_tip-scalp_tip)*scale)
    error = max(abs(t-THICKNESS) for t in thick)
    bilateral = 0.
    if angle == 180:
        bilateral = max(abs(thick[angles.index(theta)]-thick[angles.index(180-theta)])
                        for theta in range(0,92,2))
    lowest, highest = min(p[1] for p in b), max(p[1] for p in b)
    edge = 0
    if raster:
        left = {y:x for x,y in hair[::2]}
        right = {y:x for x,y in hair[1::2]}
    for p,q in zip(b,b[1:]+b[:1]):
        dx,dy=q[0]-p[0],q[1]-p[1]
        outward=degrees(atan2(dx,dy))%360
        outward=outward-360 if outward>300 else outward
        if angles.start-1 <= outward <= angles.stop+1 and (p[1]+q[1])*.5 < lowest+.83*(highest-lowest):
            length=hypot(dx,dy)
            if raster and dy:
                # A hull chord can bridge an inward-curved patch. Count
                # only contiguous silhouette pixels on the line, allowing
                # the half-diagonal of a raster pixel plus antialiasing.
                border=right if dy>0 else left
                start=None
                for y in range(min(p[1],q[1]),max(p[1],q[1])+1):
                    x=border.get(y)
                    distance=abs((x-p[0])*dy-(y-p[1])*dx)/length if x is not None else float('inf')
                    if distance>2**.5:
                        start=None
                    else:
                        if start is None:
                            start=y
                        edge=max(edge,(y-start)*length/abs(dy))
            else:
                edge=max(edge,length)
    if peak_shift is None:
        top=[x for x,y in hair if y<lowest+max(1.01,.010*head_h)]
        peak_shift=abs((min(top)+max(top))*.5-center[0])/head_w
    return dict(min_cm=round(min(thick)*100,3),max_cm=round(max(thick)*100,3),
                offset_error_cm=round(error*100,3),straight_pct=round(edge/head_h*100,2),
                crown_pct=round(peak_shift*100,2),bilateral_error_cm=round(bilateral*100,3),
                outcome=error<=TOLERANCE and edge<=.20*head_h and peak_shift<=.15 and bilateral<=TOLERANCE)


def projected(points, angle):
    a = radians(angle)
    return [(x*cos(a)-y*sin(a),-z) for x,y,z in points]


def exempt(x,y,z,style):
    return (y<-.104 and z>1.08) or (style=='spiky' and y<-.020 and z>1.221)


def mesh_records(run):
    manifest=run/'blender-hair-volumes.json'
    if not manifest.exists():
        return
    source=json.loads(manifest.read_text())
    xs,ys,zs=zip(*source['scalp'])
    depth=max(ys)-min(ys)
    center=source['center']
    for name,obj in source['hair'].items():
        variant,style=name.split('_',1)
        vertices=obj['points'] if source.get('shellOnly') else [p for p in obj['points'] if not exempt(*p,style)]
        zmax=max(p[2] for p in vertices)
        peak=[p[1] for p in vertices if p[2]>=zmax-.003]
        shift=abs((min(peak)+max(peak))*.5-center[1])/depth
        off=max(map(abs,obj['rotation']))
        for angle in ANGLES:
            stats=scalp_volume(projected(source['scalp'],angle),projected(vertices,angle),angle,1,
                               projected([center],angle)[0],peak_shift=shift)
            passed=stats.pop('outcome') and obj['wrong']==0 and off<1e-6
            yield dict(run=run.name,renderer='blender',body=variant,style=style,angle=angle,**stats,
                       non_head_weights=obj['wrong'],rotation_error=round(off,6),passed=passed)


def editor_record(run, record):
    image=Image.open(run/record['path']).convert('RGB')
    w,h=image.size
    def px(p): return p[0]*w,p[1]*h
    skin=list(map(px,record['points']))
    center,lower=map(px,(record['center'],record['lower']))
    scale=(.804+(1.251-1.015)*.8-.897)/hypot(center[0]-lower[0],center[1]-lower[1])
    if record.get('shell'):
        shell=Image.new('L',(w,h))
        draw=ImageDraw.Draw(shell)
        for face in record['shell']:
            draw.polygon(list(map(px,face)),fill=255)
        outline=[]
        box=shell.getbbox()
        for y in range(box[1],box[3]):
            row=shell.crop((0,y,w,y+1)).getbbox()
            if row:
                outline.extend(((row[0],y),(row[2]-1,y)))
        stats=scalp_volume(skin,outline,record['angle'],scale,center,raster=True)
        off=record['basis']
        passed=stats.pop('outcome') and record['wrong']==0 and off<1e-5
        return dict(run=run.name,renderer='editor',body=record['body'],style=record['style'],angle=record['angle'],
                    **stats,non_head_weights=record['wrong'],rotation_error=round(off,6),passed=passed)
    xs,ys=zip(*skin)
    exempted=Image.new('L',(w,h)); draw=ImageDraw.Draw(exempted)
    for triangle in record['exemptions']:
        draw.polygon(list(map(px,triangle)),fill=255)
    mask=exempted.load(); pixels=image.load()
    margin=round(.115/scale)
    hair=[]
    for y in range(max(0,int(min(ys))-margin),min(h,int(max(ys)) + round(.026/scale))):
        row=[]
        for x in range(max(0,int(min(xs))-margin),min(w,int(max(xs))+margin)):
            r,g,b=pixels[x,y]
            # Only exclude front-strand material in front of the measured
            # core, not foreground mask pixels sitting over its silhouette.
            if r<120 and b-r>34 and g-r>23 and not (mask[x,y] and y<min(ys) - .012/scale):
                row.append(x)
        if row:
            hair.extend(((row[0],y),(row[-1],y)))
    stats=scalp_volume(skin,hair,record['angle'],scale,center,raster=True)
    off=record['basis']
    passed=stats.pop('outcome') and record['wrong']==0 and off<1e-5
    return dict(run=run.name,renderer='editor',body=record['body'],style=record['style'],angle=record['angle'],
                **stats,non_head_weights=record['wrong'],rotation_error=round(off,6),passed=passed)


def style_iou(run, records):
    masks=defaultdict(dict)
    for record in records:
        angle=record['angle']
        if angle not in (0,90,180):
            continue
        image=Image.open(run/record['path']).convert('RGB')
        w,h=image.size
        xs,ys=zip(*record['points'])
        margin=.15*w
        xmin=max(0,int(w*min(xs)-margin)); xmax=min(w,int(w*max(xs)+margin))
        ymin=max(0,int(h*min(ys)-margin)); ymax=min(h,int(h*max(ys)+margin*.8))
        pixels=image.load()
        mask=set()
        for y in range(ymin,ymax):
            for x in range(xmin,xmax):
                r,g,b=pixels[x,y]
                if b-r>11 and g-r>7 and b>r*1.16:
                    mask.add(y*w+x)
        if not mask:
            raise ValueError(f'Missing dyed hair in {record["path"]}')
        masks[record['body'],angle][record['style']]=mask
    for body in ('femme',):
        cuts=sorted(masks[body,0])
        if len(cuts)!=10:
            raise ValueError(f'Missing frontal style captures for {body}')
        for a,b in combinations(cuts,2):
            scores={}
            for angle in (0,90,180):
                first=masks[body,angle][a]; second=masks[body,angle][b]
                both=len(first & second)
                scores[angle]=both/(len(first)+len(second)-both)
            yield dict(run=run.name,body=body,style_1=a,style_2=b,
                       **{f'iou_{k}':round(v,4) for k,v in scores.items()},
                       min_iou=round(min(scores.values()),4),passed=min(scores.values())<.90)
 
 
def photo_boards(folder,runs,manifests):
    folder.mkdir(parents=True,exist_ok=True)
    font_path='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    font=ImageFont.truetype(font_path,15)
    cell=170; label=130; row_h=190
    angles=(0,*ANGLES) if all(any(r['angle']==0 for r in m) for m in manifests) else ANGLES
    for body in ('femme',):
        panels=defaultdict(list)
        for run,manifest in zip(runs,manifests):
            for record in manifest:
                if record['body']==body and record['angle'] in angles:
                    panels[(record['style'],run)].append(record)
        if not panels:
            continue
        sheet=Image.new('RGB',(label+len(angles)*cell,36+len(panels)*row_h),'#292f37')
        draw=ImageDraw.Draw(sheet)
        for i,angle in enumerate(angles):
            draw.text((label+(i+.5)*cell,18),f'{angle}°',font=font,anchor='mm',fill='#fff0dc')
        order=sorted(panels,key=lambda key:(key[0],runs.index(key[1])))
        for row,(style,run) in enumerate(order):
            y=36+row*row_h
            draw.text((7,y+33),style,font=font,fill='#ffeddb')
            draw.text((7,y+56),'Trước' if len(runs)>1 and run==runs[0] else 'Sau',font=font,fill='#f3bc79')
            for col,record in enumerate(sorted(panels[style,run],key=lambda r:r['angle'])):
                photo=Image.open(run/record['photo']).convert('RGB')
                cx=photo.width*.50; cy=photo.height*.256
                spot=photo.crop((round(cx-104),round(cy-104),round(cx+104),round(cy+104)))
                sheet.paste(spot.resize((cell,cell),Image.Resampling.LANCZOS),(label+col*cell,y))
        sheet.save(folder/f'avatar-hair-volume-{body}.png',compress_level=4)


def main():
    cli=argparse.ArgumentParser()
    cli.add_argument('runs',type=Path,nargs='+')
    cli.add_argument('--csv',type=Path)
    cli.add_argument('--photos',type=Path)
    cli.add_argument('--iou',type=Path)
    cli.add_argument('--assert-pass',action='store_true')
    args=cli.parse_args()
    rows=[]; manifests=[]
    for run in args.runs:
        path=run/'editor-hair-volumes.json'
        records=json.loads(path.read_text())['results'] if path.exists() else []
        manifests.append(records)
        rows.extend(mesh_records(run))
        rows.extend(editor_record(run,record) for record in records if record['angle'] in ANGLES)
    if not rows:
        cli.error('No silhouette capture data')
    if args.csv:
        with args.csv.open('w',newline='') as file:
            writer=csv.DictWriter(file,fieldnames=list(rows[0]))
            writer.writeheader(); writer.writerows(rows)
    if args.photos:
        photo_boards(args.photos,args.runs,manifests)
    if args.iou:
        pairs=[p for run,m in zip(args.runs,manifests) for p in style_iou(run,m)]
        styles=sorted({p['style_1'] for p in pairs}|{p['style_2'] for p in pairs})
        with args.iou.open('w',newline='') as file:
            writer=csv.writer(file)
            writer.writerow(('run','body','angle','style',*styles))
            for run in args.runs:
                for body in ('femme',):
                    selected=[p for p in pairs if p['run']==run.name and p['body']==body]
                    for angle,key in ((0,'iou_0'),(90,'iou_90'),(180,'iou_180'),('min','min_iou')):
                        values={(p['style_1'],p['style_2']):p[key] for p in selected}
                        for a in styles:
                            compared=[1 if a==b else values[tuple(sorted((a,b)))] for b in styles]
                            writer.writerow((run.name,body,angle,a,*compared))
        final_pairs=[p for p in pairs if p['run']==args.runs[-1].name]
        failed=[p for p in final_pairs if not p['passed']]
        print(f'Distinct hair silhouettes: {len(final_pairs)-len(failed)}/{len(final_pairs)}'
              f' (worst minimum IoU {max(p["min_iou"] for p in final_pairs):.4f})')
        for p in failed:
            print(f"  {p['body']:5} {p['style_1']:12} {p['style_2']:12} IoU ≥ {p['min_iou']:.3f}")
        if args.assert_pass and failed:
            raise SystemExit(1)
    groups=defaultdict(list)
    for row in rows:
        groups[row['run'],row['renderer']].append(row)
    for name,tested in groups.items():
        print(*name,sum(row['passed'] for row in tested),'/',len(tested))
        worst={}
        for row in tested:
            key=row['style']
            if key not in worst:
                worst[key]=[0.,0.,0.,0]
            for i,field in enumerate(('offset_error_cm','straight_pct','crown_pct','non_head_weights')):
                worst[key][i]=max(worst[key][i],row[field])
        for key,values in worst.items():
            print(f'  {key:12}',*values)
    if args.assert_pass:
        final=args.runs[-1].name
        for renderer in ('blender','editor'):
            audited=groups[final,renderer]
            keys={(r['style'],r['body'],r['angle']) for r in audited}
            # Blender exports loose and tucked. Only the female wardrobe has editor hair controls.
            expected=100 if renderer=='blender' else 50
            if len(audited)!=expected or len(keys)!=expected:
                cli.error(f'Missing or duplicate {renderer} silhouettes in {final}')
            if not all(r['passed'] for r in audited):
                raise SystemExit(1)


if __name__=='__main__':
    main()
