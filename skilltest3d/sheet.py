# join /tmp/sv0..7.jpg (from sheet.mjs) into one sheet:  python3 sheet.py out.jpg
import cv2, numpy as np, sys
n = ['front', '3/4', 'side', 'back', '3/4 back', 'top', 'face', 'face side']
im = [cv2.resize(cv2.imread(f'/tmp/sv{i}.jpg'), (405, 540)) for i in range(8)]
for i, t in enumerate(n): cv2.putText(im[i], t, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, .7, (0, 0, 0), 2)
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(im[:4]), np.hstack(im[4:])]))
