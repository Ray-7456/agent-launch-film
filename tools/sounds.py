"""Build short non-tonal transitions. Authoring only: numpy + scipy."""
from pathlib import Path
import wave
import numpy as np
from scipy.signal import butter, sosfilt

R = 48000
rng = np.random.default_rng(423)
root = Path(__file__).resolve().parents[1] / "assets/sound"
root.mkdir(exist_ok=True)


def build(name, seconds, layers):
    t = np.arange(round(R*seconds))/R
    out = np.zeros((len(t), 2))
    for start, attack, decay, low, high, level, pan in layers:
        for i in range(2):
            u = np.maximum(0, t-start-i*.001)
            env = (1-np.exp(-u/attack))*np.exp(-u/decay)
            y = sosfilt(butter(3, [low,high], fs=R, btype='band', output='sos'),
                        rng.normal(size=len(t)))
            out[:,i] += y/np.std(y)*env*level*(1+pan*(2*i-1))
    out *= np.minimum(1,(seconds-t[:,None])/.08)
    with wave.open(str(root/(name+'.wav')),'wb') as w:
        w.setparams((2,2,R,0,'NONE','NONE'))
        w.writeframes((out*22700/np.abs(out).max()).astype('<i2').tobytes())


build("turn",.69,[(.005,.033,.086,560,2800,.42,-.38),(.06,.054,.1,120,910,1,.16),
                 (.153,.006,.046,1600,5700,.2,.49),(.208,.011,.053,310,1120,.36,.45)])
build("air",1.25,[(.013,.35,.30,160,970,.72,-.25),(.18,.085,.16,610,2700,.33,.4),
                 (.23,.11,.18,62,360,1,0),(.32,.18,.14,2100,5500,.12,.27)])
build("land",.93,[(.001,.002,.11,51,95,1,0),(.002,.001,.04,150,690,.72,0),
                 (.003,.001,.013,820,4100,.21,-.13),(.023,.015,.14,86,239,.25,.36)])
build("brush",.47,[(.01,.006,.047,480,2700,.65,-.36),(.037,.013,.048,2700,7600,.08,.18),
                   (.099,.006,.037,860,5400,.25,.35),(.155,.014,.044,250,1100,.46,.2)])
