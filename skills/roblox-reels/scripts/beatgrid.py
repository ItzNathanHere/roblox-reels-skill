# Beat grid: one labelled frame per beat (or step) of a dance clip, to keyframe a move from.
# usage: python beatgrid.py clip.mp4 <bpm> <first-downbeat-s> <beats> <step>   -> clip_beats.jpg (needs opencv)
import sys, json, cv2, numpy as np
k, bpm, fb, nb, step = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
cap=cv2.VideoCapture(k if k.endswith('.mp4') else f'{k}.mp4'); tiles=[]
b=0.0
while b < nb:
    t=fb+b*60/bpm; cap.set(cv2.CAP_PROP_POS_MSEC,t*1000); ok,fr=cap.read()
    if not ok: break
    fr=cv2.resize(fr,(216,384)); cv2.rectangle(fr,(0,0),(120,26),(0,0,0),-1)
    cv2.putText(fr,f"b{b:g} {t:.2f}s",(3,19),cv2.FONT_HERSHEY_SIMPLEX,0.55,(255,255,255),1)
    tiles.append(fr); b+=step
cols=8; rows=(len(tiles)+cols-1)//cols
while len(tiles)<rows*cols: tiles.append(np.zeros_like(tiles[0]))
g=np.vstack([np.hstack(tiles[r*cols:(r+1)*cols]) for r in range(rows)])
cv2.imwrite((k[:-4] if k.endswith('.mp4') else k)+'_beats.jpg',g,[cv2.IMWRITE_JPEG_QUALITY,85]); print(len(tiles))
