import cv2,numpy as np,sys,glob
def fix(p,out):
    im=cv2.imread(p);x0,y0,x1,y1=745,85,805,135
    roi=im[y0:y1,x0:x1].astype(int);b,g,r=roi[...,0],roi[...,1],roi[...,2]
    m=((r>40)&(r-b>18)&(g>b)&(r>=g)).astype(np.uint8)
    if m.sum()<30: cv2.imwrite(out,im);return 0
    ys,xs=np.nonzero(m);mk=np.zeros(im.shape[:2],np.uint8)
    mk[y0+ys.min()-4:y0+ys.max()+5,x0+xs.min()-4:x0+xs.max()+5]=255
    im=cv2.inpaint(im,mk,5,cv2.INPAINT_TELEA);cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,92]);return 1
if __name__=='__main__':
    n=0
    for s in sys.argv[1:]:
        for p in sorted(glob.glob(f'seq_orig/{s}/*.jpg')): n+=fix(p,p.replace('seq_orig','seq'))
    print('fixed',n)
