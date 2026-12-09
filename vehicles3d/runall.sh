#!/bin/bash
cd /home/claude/damo/vehicles3d
for f in views_trc*.json; do node render.mjs $f tr >> /tmp/render_$f.log 2>&1; done
echo ALLDONE > /tmp/render_done.txt
