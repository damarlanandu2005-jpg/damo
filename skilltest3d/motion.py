import cv2, numpy as np, sys
im = [cv2.resize(cv2.imread(f'/tmp/mo{i}.jpg'), (405, 405)) for i in range(8)]
for i in range(8): cv2.putText(im[i], str(i), (8, 26), cv2.FONT_HERSHEY_SIMPLEX, .8, (0, 0, 0), 2)
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(im[:4]), np.hstack(im[4:])]))
