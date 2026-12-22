"""Keep the Campus wardrobe atlas pixel-identical across releases."""
from math import pi
import numpy as np
from avatar_mesh import ATLAS_W, ATLAS_H

PAINT_X, TILE = 1040, 256
TORSO, SLEEVE, TROUSERS, HAIR = 0, 1, 2, 4


def ink_atlas(image):
    pixels=np.empty(ATLAS_W*ATLAS_H*4,dtype=np.float32)
    image.pixels.foreach_get(pixels)
    atlas=pixels.reshape(ATLAS_H,ATLAS_W,4)
    donor=atlas[518:1030,518:1030,:3]
    v,u=np.mgrid[0:TILE,0:TILE].astype(np.float32)
    u=(u-4)/248; v=(v-4)/248

    def smooth(a,b,x):
        t=np.clip((x-a)/(b-a),0,1)
        return t*t*(3-2*t)

    def brush(a,b,x):
        return np.exp(-((x-a)/b)**2)

    def rgb(hex_color):
        return np.array([(hex_color>>s&255)/255 for s in (16,8,0)])

    def paint(tile,base,light):
        dest=atlas[tile*TILE:(tile+1)*TILE,PAINT_X:,:3]
        dest[:]=np.clip(rgb(base)*light[:,:,None],0,1)
        return dest

    def wash(dest,color,amount):
        amount=np.asarray(amount)[...,None]
        dest[:]=dest*(1-amount)+rgb(color)*amount

    # Original vest/sleeve value wash, with a new palette and brushwork on top.
    # The donor atlas remains separate, so none of these colors affect the girl.
    def value(s,t):
        h,w=donor.shape[:2]
        return donor[np.clip((t*h).astype(int),0,h-1),np.clip((s*w).astype(int),0,w-1),:3].mean(axis=2)

    back=u>=.5
    x=np.where(back, (u-.75)*4,(u-.25)*4)
    soft=.95+.085*brush(x-.10,.64,0)+.032*brush(v,.34,.74)-.075*brush(v,.15,.02)
    soft+=.10*(value(.37+.19*np.abs(x),.466+.138*v)-.46)
    soft-=.071*brush(v-.070*x,.028,.17)*brush(x,.30,.73)
    soft-=.084*brush(v+.17*x,.052,.63)*brush(x,.19,-.83)
    soft-=.056*brush(v-.20*x,.036,.49)*brush(x,.23,.81)
    top=paint(TORSO,0xe87c24,soft)
    wash(top,0xb95432,.32*brush(v,.016,.032))
    wash(top,0xffa057,.23*brush(v,.013,.059))
    wave=2*pi*u
    arm=paint(SLEEVE,0xe87c24,.98+.035*np.cos(wave)-.031*brush(v,.25,.30)*(1-np.cos(wave))
              +.045*(value(.48+.06*np.cos(wave),.30+.12*v)-.48))
    wash(arm,0x353443,1-smooth(.033,.047,v))
    wash(arm,0xbc5a3b,.47*brush(v,.023,.070))

    # Painted trouser panels, cut folds and broken topstitch. The neutral value
    # image modulates the existing pants swatch, so jeans and chinos recolor together.
    front=brush(u,.25,.50)
    crease=brush(u-.033*np.sin(v*8),.042,.49)
    folds=1.041+.113*crease-.12*brush(u,.13,.885)-.111*brush(u,.10,.105)
    folds+=.08*(value(.31+.085*front,.47+.104*v)-.44)
    for y,slope,length,depth in ((.12,.21,.23,.17),(.20,-.25,.19,.077),(.49,-.31,.16,.16),
                                 (.53,.30,.22,.11),(.58,-.44,.18,.087),(.80,-.38,.13,.10),(.90,.51,.20,.15)):
        distance=v-y-slope*(u-.50)
        mask=brush(u,length,.53)
        folds+=mask*(.047*brush(distance,.028,.026)-depth*.66*brush(distance,.030,0))
    folds-=.135*brush(v,.019,.033)
    folds+=.053*brush(v,.014,.065)
    folds-=.092*(brush(u,.007,.25)+brush(u,.007,.75))
    pants=paint(TROUSERS,0x343942,folds)
    jeans_thread=brush(u,.0047,.262)*(.73+.27*np.cos(230*v))
    wash(pants,0x585964,.30*jeans_thread)
    pocket=(u>.53)&(u<.77)&(v>.82)
    wash(pants,0x181a23,.35*pocket*brush(v-.53*(u-.61),.016,.90))

    # Ochre underpainting from the donor, with broad feathered highlights
    # and paired tapered brush strokes. UVs follow the sculpted direction
    # of the locks, so all dyes retain the same painted light and shadow.
    donor_hair=atlas[518:1030,2:514,:3]
    ochre=donor_hair[np.clip((111+256*v).astype(int),0,511),
                     np.clip((168+57*np.cos(wave)).astype(int),0,511)].mean(axis=2)
    # A broad warm wash follows each lock and a broken ribbon of gloss
    # runs across the upper third, as on the long hair texture.
    hair_value=.76+.30*smooth(.02,.66,v)+.17*(ochre-.73)
    hair_value+=.055*np.cos(7*wave+.45)-.04*np.cos(3*wave)
    painted_hair=paint(HAIR,0x684638,hair_value)
    band=.49+.036*np.cos(3*wave)+.021*np.sin(7*wave)
    wash(painted_hair,0xbb8055,.24*brush(v,.24,band))
    for at in (.05,.18,.31,.44,.56,.69,.81,.94):
        d=(u-at+.5)%1-.5
        shine=brush(d,.028,0)*brush(v,.037,band)
        glint=brush(d,.009,.031)*brush(v,.031,band-.014)
        wash(painted_hair,0xe6b279,.33*shine+.28*glint)
    image.pixels.foreach_set(pixels); image.pack()
