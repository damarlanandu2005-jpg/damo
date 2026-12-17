# contact sheet of test/*.jpg:  python3 survey.py [cols]
import glob, sys
import cv2, numpy as np
fs = sorted(glob.glob('test/*.jpg')); cols = int(sys.argv[1]) if len(sys.argv) > 1 else 6
cells = []
for f in fs:
    im = cv2.resize(cv2.imread(f), (270, 480), interpolation=cv2.INTER_AREA)
    cv2.putText(im, '%.1fs' % (int(f[-8:-4]) / 24), (8, 24), 0, 0.7, (0, 0, 0), 4); cv2.putText(im, '%.1fs' % (int(f[-8:-4]) / 24), (8, 24), 0, 0.7, (255, 255, 255), 1)
    cells.append(im)
while len(cells) % cols: cells.append(np.zeros_like(cells[0]))
cv2.imwrite('survey.jpg', np.vstack([np.hstack(cells[i:i + cols]) for i in range(0, len(cells), cols)]))
