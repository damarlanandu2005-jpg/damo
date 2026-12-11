#!/bin/sh
# The bus video (../bus3d, unchanged) with character set 2: copy it to out/bus and swap the one character import.
#   sh bustest.sh frames 6,49 0.5      (same arguments as bus3d/render.mjs)
set -e
cd "$(dirname "$0")"; mkdir -p out/bus
cp ../bus3d/main.js ../bus3d/world.js ../bus3d/script.js ../bus3d/render.mjs out/bus/
sed -i "s#from './stick.js'#from '../../puppet.js'#" out/bus/main.js
python3 bus_actions.py
cd out/bus; node render.mjs "$@"
