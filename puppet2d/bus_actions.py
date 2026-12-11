# a few of the new actions, written into the test copy of the bus video only
p = 'out/bus/main.js'; s = open(p).read()
s = s.replace("shape, line, INK, TAU, clamp, lerp, span, ease} from '../../puppet.js'", "shape, line, INK, TAU, clamp, lerp, span, ease, act} from '../../puppet.js'")
old = "    aunty(t, AX, AZ, rest({yaw: 0.35, hB: [-0.3, 0.6], hA: n === 4 ?"
i = s.index(old); j = s.index("\n", i)
s = s[:i] + "    aunty(t, AX, AZ, act(n === 4 ? 'facepalm' : sn > 0.5 ? 'shrug' : 'idle', t, {yaw: 0.35, hB: [-0.3, 0.6], over: (c, h) => bag(c, h.B)}));" + s[j:]
open(p, 'w').write(s)
