import cv2, numpy as np, sys
names = sys.argv[2:]; im = [cv2.resize(cv2.imread(f'/tmp/ex{i}.jpg'), (405, 540)) for i in range(6)]
for i, n in enumerate(names): cv2.putText(im[i], n, (8, 26), cv2.FONT_HERSHEY_SIMPLEX, .8, (0, 0, 0), 2)
cv2.imwrite(sys.argv[1], np.vstack([np.hstack(im[:3]), np.hstack(im[3:])]))
