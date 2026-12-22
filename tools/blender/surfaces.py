"""Pack a softer, grey grade of Poly Haven's Gravel Stones (CC0, Amal Kumar)."""
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlretrieve
import numpy as np
from meshkit import bpy, mat, mesh


def gravel():
    source='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/gravel_stones/gravel_stones_'
    m=mat('Grey gravel · Poly Haven CC0','aaaaa2',.85)
    nodes=m.node_tree.nodes; link=m.node_tree.links.new
    shader=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
    images={}
    with TemporaryDirectory(prefix='campus-gravel-') as work:
        for name in ('diff','nor_gl','rough'):
            filename=f'{name}_1k.jpg'; path=Path(work)/filename
            urlretrieve(source+filename,path)
            image=bpy.data.images.load(str(path)); image.name=f'gravel_stones_{name}'
            image.scale(512,512)
            if name=='diff':
                pixels=np.empty(512*512*4,np.float32)
                image.pixels.foreach_get(pixels)
                rgba=pixels.reshape(-1,4)
                # Preserve the shadows between pebbles and balance the warm source toward grey.
                grey=rgba[:,:3]@np.asarray([.25,.62,.13], dtype=np.float32)
                rgba[:,0]=.17+grey*.77; rgba[:,1]=.18+grey*.77; rgba[:,2]=.18+grey*.74
                image.pixels.foreach_set(pixels); image.update()
            else: image.colorspace_settings.name='Non-Color'
            image.pack()
            node=nodes.new('ShaderNodeTexImage'); node.image=image; images[name]=node.outputs['Color']
    link(images['diff'], shader.inputs['Base Color'])
    separate=nodes.new('ShaderNodeSeparateColor'); link(images['rough'],separate.inputs[0]); link(separate.outputs[1],shader.inputs['Roughness'])
    normal=nodes.new('ShaderNodeNormalMap'); normal.inputs['Strength'].default_value=.73
    link(images['nor_gl'],normal.inputs['Color']); link(normal.outputs['Normal'],shader.inputs['Normal'])
    ob=mesh('Square grey gravel bed',[(-3.225,-3.09,0),(3.225,-3.09,0),(3.225,2.91,0),(-3.225,2.91,0)],[(0,1,2,3)],m)
    uvs=ob.data.uv_layers.new()
    for loop in ob.data.loops:
        x,y,_=ob.data.vertices[loop.vertex_index].co; uvs.data[loop.index].uv=(x/1.42,y/1.42)
