import React from "react";
import {
  AbsoluteFill,
  registerRoot,
  Composition,
  Img,
  staticFile,
  useCurrentFrame,
  Audio,
} from "remotion";
import {
  ArrowUp,
  ArrowRight,
  ArrowUpRight,
  Plus,
  Check,
  ShoppingBag,
  Menu,
  Smartphone,
  CalendarCheck,
} from "lucide-react";
import {
  at as a,
  whole as all,
  ctr as center,
  row,
  lerp as m,
  ramp as p,
  glide as g,
  settle as o,
  pose as move,
  fadeUp as up,
  tap,
  trim,
  Typing,
  Pointer,
  Finger,
} from "./motion";
import beats from "./events.json";
import resources from "./resources.json";
const { clicks: C } = beats;
const ink = "#21201e",
  milk = "#f7f5f0",
  orange = "#eb501c",
  ruby = "#550910",
  ivory = "#ffe9c7",
  hot = "#ffc4ac",
  gray = "#736f69",
  sans = 'Arial,"Noto Sans SC","Microsoft YaHei",sans-serif',
  serif = '"Noto Serif SC",SimSun,serif',
  elegant = '"Baskerville Old Face","Times New Roman",serif',
  script = '"Edwardian Script ITC","French Script MT",cursive',
  mono = "Consolas,monospace";
const shadow =
  "0 30px 72px -30px #2b20102b,0 4px 9px -2px #231c0e0a,0 0 0 1.4px #1d160b17";
const pic = (src, style = {}) => (
  <Img
    src={staticFile(src + ".png")}
    style={{ ...all, objectFit: "cover", ...style }}
  />
);
function Mark({ s = 58, t = 3, dark = false, turn = 0 }) {
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 18 18"
      style={{ overflow: "visible", flexShrink: 0, ...move(0, 0, 1, turn) }}
    >
      {[1, 0.88, 0.5, 0.2].map((k, i) => (
        <rect
          key={i}
          width="8"
          height="8"
          x={10 * (i % 2)}
          y={10 * Math.floor(i / 2)}
          rx="2.1"
          opacity={k * p(t, i * 0.06, 0.2)}
          fill={i === 0 ? orange : dark ? "#fff" : ink}
          style={{
            transformOrigin: "9px 9px",
            ...move(
              0,
              -(1 - o(t, i * 0.06, 0.6)) * 10,
              0.6 + 0.4 * o(t, i * 0.06, 0.6),
            ),
          }}
        />
      ))}
    </svg>
  );
}
const cherries = (n, color = "currentColor") => (
  <svg
    width={n}
    height={n}
    viewBox="0 0 108 108"
    fill="none"
    stroke={color}
    strokeWidth="3.5"
    strokeLinecap="round"
  >
    <path d="M27 65Q60 48 59 10Q56 32 78 59M58 19Q70 3 98 13Q87 30 58 19Z" />
    <path
      fill={color}
      d="M27 61C2 47 -2 90 24 96Q43 101 47 79Q53 58 27 61M76 55C54 46 46 74 66 87Q88 101 99 75Q104 53 76 55"
    />
    <path stroke={ruby} d="M16 69q-5 5-1 11M66 63q-5 4-3 10" />
  </svg>
);
function Shop({ t, en }) {
  const L = (zh, us) => (en ? us : zh);
  const re = g(t, 24.05, 1.51),
    shrink = g(t, 27.05, 1.39),
    closer = g(t, 28.4, 1.24),
    sheet = o(t, C.order, 0.63),
    slot = t >= C.slot,
    confirm = g(t, C.book, 0.59),
    done = o(t, C.book + 0.24, 0.59);
  const dark = 1 - shrink;
  const outsideX = m(0, 416, shrink);
  const phoneW = 555,
    phoneH = 997;
  const top = m(0, 42, shrink),
    radius = 70 * shrink;
  const unit = 1 + 0.21 * closer - 0.21 * g(t, 33.97, 0.92);
  const photoW = m(1920, 927, re),
    type = L("黑森林樱桃蛋糕", "Black Forest Gâteau");
  const price = "¥ 268";
  const btnText = L("预订这款蛋糕", "Reserve this cake");
  const btn = (mobile = false) => (
    <div
      style={{
        ...row,
        width: mobile ? 284 : 450,
        height: mobile ? 81 : 96,
        background: ivory,
        color: ruby,
        justifyContent: "space-between",
        padding: mobile ? "0 27px" : "0 39px",
        borderRadius: 80,
        fontSize: mobile ? (en ? 24 : 29) : 33,
        fontWeight: 550,
        ...move(0, 0, mobile ? tap(t, C.order) : 1),
      }}
    >
      {mobile ? L("立即预订", "Pre-order") : btnText}
      <ArrowUpRight size={mobile ? 31 : 39} strokeWidth={1.5} />
    </div>
  );
  const cover = (
    <div style={{ ...all, overflow: "hidden", background: ruby, color: ivory }}>
      <div
        style={{
          ...a(82, 59, 830, 82),
          ...row,
          gap: 28,
          ...up(t, 24.73, 0.85, -50),
        }}
      >
        {cherries(70)}
        <span style={{ font: "53px " + elegant, letterSpacing: -2 }}>
          Cerise
        </span>
        <span style={{ flex: 1 }} />
        {[L("本季限定", "Seasonal"), L("门店", "Boutiques")].map((x) => (
          <span key={x} style={{ fontSize: 25, marginRight: 20 }}>
            {x}
          </span>
        ))}
        <ShoppingBag size={35} strokeWidth={1.4} />
      </div>
      <div
        style={{
          ...a(85, 175, 828, 1.5),
          background: ivory + "59",
          transformOrigin: "left",
          ...move(0, 0, 1),
          transform: "scaleX(" + o(t, 24.8, 1.13) + ")",
        }}
      />
      <div
        style={{
          ...a(82, 239),
          fontSize: 23,
          fontFamily: mono,
          letterSpacing: 4,
          ...up(t, 24.89),
        }}
      >
        Nº 01　 /　 SÉRIE DE SAISON
      </div>
      <div
        style={{
          ...a(65, 286),
          font: "228px " + elegant,
          lineHeight: 0.88,
          letterSpacing: -11,
          ...up(t, 24.85, 0.94, 87),
        }}
      >
        Forêt
      </div>
      <div
        style={{
          ...a(205, 426),
          font: "312px " + script,
          lineHeight: 0.96,
          letterSpacing: -5,
          ...up(t, 25.02, 0.9, 87),
        }}
      >
        Noire
      </div>
      <div
        style={{
          ...a(88, 749),
          fontWeight: 500,
          fontSize: en ? 43 : 45,
          fontFamily: en ? elegant : serif,
          letterSpacing: en ? -0.4 : 5,
          ...up(t, 25.21),
        }}
      >
        {type}
      </div>
      <div
        style={{ ...a(88, 839), fontSize: 26, opacity: 0.83, ...up(t, 25.31) }}
      >
        {L(
          "黑巧克力甘纳许　·　鲜樱桃　·　可可海绵",
          "Dark chocolate ganache, fresh cherries, cocoa sponge",
        )}
      </div>
      <div
        style={{
          ...a(88, 918, 815),
          ...row,
          justifyContent: "space-between",
          ...up(t, 25.42),
        }}
      >
        <span style={{ font: "51px " + elegant }}>
          {price}{" "}
          <span style={{ font: "24px " + sans, marginLeft: 12 }}>
            /　{L("6 英寸", "6 in")}
          </span>
        </span>
        {btn()}
      </div>
      <div style={{ ...a(1920 - photoW, 0, photoW, 1080), overflow: "hidden" }}>
        {pic("noir", {
          transform:
            "scale(" +
            (1 + 0.52 * (1 - o(t, 24, 2.4)) + 0.037 * p(t, 25.5, 3)) +
            ")",
          objectPosition: "50% 54%",
        })}
      </div>
    </div>
  );
  const screen = (
    <div
      style={{
        ...all,
        borderRadius: 62,
        overflow: "hidden",
        color: ivory,
        background: ruby,
      }}
    >
      <div
        style={{
          ...a(31, 16, 470, 94),
          ...row,
          justifyContent: "space-between",
        }}
      >
        <div style={{ ...row, gap: 11 }}>
          {cherries(41)}
          <span style={{ font: "38px " + elegant, letterSpacing: -2 }}>
            Cerise
          </span>
        </div>
        <Menu size={32} strokeWidth={1.5} />
      </div>
      <div style={{ ...a(0, 107, 535, 476), overflow: "hidden" }}>
        {pic("noir", { objectPosition: "50% 56%" })}
      </div>
      <div
        style={{ ...a(28, 593), font: "92px " + elegant, letterSpacing: -4 }}
      >
        Forêt{" "}
        <span style={{ font: "124px " + script, letterSpacing: -3 }}>
          Noire
        </span>
      </div>
      <div
        style={{
          ...a(34, 752),
          fontSize: 29,
          fontFamily: en ? elegant : serif,
        }}
      >
        {type}
      </div>
      <div style={{ ...a(33, 820, 465, 1), background: ivory + "55" }} />
      <div
        style={{ ...a(32, 846, 470), ...row, justifyContent: "space-between" }}
      >
        <span style={{ font: "44px " + elegant }}>{price}</span>
        {btn(true)}
      </div>
      <div style={{ ...all, background: "#150406", opacity: sheet * 0.53 }} />
      <div
        style={{
          ...a(0, 371, 535, 606),
          background: "#fff7e9",
          borderRadius: "44px 44px 0 0",
          color: ruby,
          ...move(0, (1 - sheet) * 640 + confirm * 700),
        }}
      >
        <div
          style={{
            ...a(232, 17, 71, 6),
            borderRadius: 12,
            background: "#cdbfb3",
          }}
        />
        <div
          style={{
            ...a(36, 58),
            fontSize: 39,
            fontWeight: 600,
            letterSpacing: -1.3,
          }}
        >
          {L("几点来取？", "Pick a time")}
        </div>
        <div style={{ ...a(38, 152), fontSize: 25, ...row, gap: 15 }}>
          <CalendarCheck size={30} strokeWidth={1.6} />
          {L("明天　·　梧桐路店", "Tomorrow  ·  Wutong Rd")}
        </div>
        {["12:00", "15:00", "17:00"].map((q, i) => (
          <div
            key={i}
            style={{
              ...a(36 + i * 159, 234, 144, 85),
              ...center,
              fontSize: 29,
              border: "1.7px solid " + ruby + "52",
              borderRadius: 18,
              background: slot && i === 1 ? ruby : "transparent",
              color: slot && i === 1 ? ivory : ruby,
              ...move(0, 0, i === 1 ? tap(t, C.slot) : 1),
            }}
          >
            {q}
          </div>
        ))}
        <div
          style={{
            ...a(38, 373, 460),
            ...row,
            justifyContent: "space-between",
            font: "32px " + elegant,
          }}
        >
          Forêt Noire × 1<span>{price}</span>
        </div>
        <div
          style={{
            ...a(35, 463, 465, 85),
            ...center,
            borderRadius: 75,
            fontSize: 29,
            fontWeight: 530,
            background: ruby,
            color: ivory,
            opacity: slot ? 1 : 0.36,
            ...move(0, 0, tap(t, C.book)),
          }}
        >
          {L("确认预订", "Confirm reservation")}
        </div>
      </div>
      <div
        style={{
          ...a(41, 185, 452, 594),
          ...center,
          flexDirection: "column",
          background: "#fff7e9",
          color: ruby,
          borderRadius: 29,
          opacity: done,
          ...move(0, 57 * (1 - done), 0.88 + 0.12 * done, -4 * (1 - done)),
        }}
      >
        <div
          style={{
            ...center,
            background: ruby,
            color: ivory,
            width: 86,
            height: 86,
            borderRadius: 50,
          }}
        >
          <svg width="55" height="55" viewBox="0 0 55 55">
            <path
              d="M10 28L23 41L46 14"
              stroke={ivory}
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
              {...trim(t, 34.45, 0.47)}
            />
          </svg>
        </div>
        <div style={{ fontSize: 38, fontWeight: 600, marginTop: 27 }}>
          {L("预订成功", "Reserved")}
        </div>
        <div style={{ font: "37px " + elegant, marginTop: 54 }}>
          Forêt Noire × 1
        </div>
        <div
          style={{
            width: "80%",
            borderTop: "2px dashed #55091045",
            margin: "31px 0",
          }}
        />
        <div style={{ fontSize: 22 }}>
          {L("明天　·　梧桐路店", "Tomorrow  ·  Wutong Rd")}
        </div>
        <div style={{ font: "84px " + elegant, marginTop: 10 }}>15:00</div>
      </div>
      <div
        style={{
          ...a(195, 954, 145, 6),
          borderRadius: 20,
          background: sheet && !confirm ? ruby : ivory,
        }}
      />
      <Finger
        t={t}
        hits={[
          [C.order, 390, 889],
          [C.slot, 270, 645],
          [C.book, 253, 876],
        ]}
        color="#dd795c"
      />
    </div>
  );
  const showPhone = shrink > 0.001;
  const fade = g(t, 35.44, 0.59);
  return (
    <div style={{ ...all, overflow: "hidden", background: ruby }}>
      <div
        style={{
          ...all,
          opacity: 1 - fade,
          transformOrigin: "center",
          ...move(-shrink * 385, 0, 1 - 0.19 * shrink),
        }}
      >
        {cover}
      </div>
      {showPhone && (
        <div
          style={{
            ...all,
            background: "linear-gradient(105deg,#360508,#650e13 58%,#8f1b21)",
            opacity: p(t, 27.46, 0.83),
          }}
        >
          <div
            style={{ ...a(0, 0, 940, 1080), overflow: "hidden", opacity: 0.98 }}
          >
            {pic("noir", {
              objectPosition: "50% 35%",
              transform: "scale(" + (1.08 + 0.3 * g(t, 27.31, 7.83)) + ")",
            })}
          </div>
          <div
            style={{
              ...a(0, 0, 940, 1080),
              background: "linear-gradient(165deg,#4b020c16,#330307db)",
              opacity: g(t, 28.07, 1.47),
            }}
          />
          <div
            style={{
              ...a(0, 0, 900, 1080),
              ...center,
              flexDirection: "column",
              color: ivory,
              opacity: g(t, 28.22, 1.12),
            }}
          >
            <div
              style={{
                ...row,
                gap: 12,
                letterSpacing: 6,
                fontSize: 22,
                fontFamily: mono,
              }}
            >
              {cherries(44)} MAISON CERISE
            </div>
            <div
              style={{
                height: 270,
                width: 780,
                ...center,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  font: "203px " + script,
                  opacity: 1 - g(t, 31.96, 0.43),
                  ...move(0, -55 * g(t, 31.96, 0.43)),
                }}
              >
                Demain
              </div>
              <div
                style={{
                  position: "absolute",
                  font: "222px " + elegant,
                  letterSpacing: -12,
                  ...up(t, 32.08, 0.6),
                }}
              >
                15:00
              </div>
              <svg width="590" height="67" style={{ ...a(107, 220) }}>
                <path
                  d="M18 48Q304 -4 555 31"
                  stroke={ivory}
                  strokeWidth="5"
                  fill="none"
                  strokeLinecap="round"
                  {...trim(t, 32.44, 0.81)}
                />
              </svg>
            </div>
            <div
              style={{
                fontSize: 39,
                fontFamily: en ? elegant : serif,
                letterSpacing: en ? 0.5 : 6,
              }}
            >
              {L("明日取货", "Pick up tomorrow")}
            </div>
          </div>
          <div style={{ ...a(940, 0, 980, 1080), ...center, opacity: 0.075 }}>
            {cherries(840)}
          </div>
        </div>
      )}
      {showPhone && (
        <div
          style={{
            ...a(1140, 42, phoneW, phoneH),
            borderRadius: 74,
            border: "10px solid #191514",
            boxShadow:
              "0 0 0 3px #c7ac97,0 0 0 5px #27120d,0 40px 100px #17030180",
            overflow: "hidden",
            ...move(
              860 * (1 - shrink) - 205 * closer,
              (-130 * (unit - 1)) / 0.21,
              unit,
              6 * (1 - shrink),
            ),
          }}
        >
          {screen}
        </div>
      )}
      {fade > 0 && (
        <div
          style={{
            ...all,
            background: milk,
            clipPath: "circle(" + fade * 1450 + "px at 1210px 537px)",
          }}
        />
      )}
    </div>
  );
}
function End({ t, en }) {
  const v = t - 35.96;
  return (
    <div
      style={{ ...all, background: milk, ...center, flexDirection: "column" }}
    >
      <div style={{ ...row, gap: 33, ...up(v, 0, 0.61, 27) }}>
        <Mark t={v} s={88} />
        <div
          style={{
            fontWeight: 650,
            fontSize: en ? 87 : 94,
            letterSpacing: en ? -4 : -4,
          }}
        >
          {en ? "Frontend Design Lab" : "前端设计实验室"}
        </div>
      </div>
      <div
        style={{
          marginTop: 44,
          fontFamily: en ? elegant : serif,
          fontSize: en ? 72 : 60,
          fontWeight: en ? 400 : 530,
          letterSpacing: en ? -1 : 1,
          ...up(v, 0.44, 0.55, 27),
        }}
      >
        {en ? "Your words. Your way." : "用你的话，做你想要的页面。"}
      </div>
      <div
        style={{
          ...row,
          gap: 24,
          marginTop: 112,
          fontSize: 36,
          ...up(v, 0.9, 0.63, 22),
        }}
      >
        <span style={{ color: "#bb3c10", fontWeight: 600 }}>
          {en ? "Open-source skill" : "开源 Skill"}
        </span>
        <span style={{ color: "#aea599" }}>/</span>
        github.com/Ray-7456/frontend-design-lab{" "}
        <ArrowUpRight size={39} strokeWidth={1.7} />
      </div>
    </div>
  );
}
function Film({ en }) {
  const t = useCurrentFrame() / beats.fps;
  return (
    <AbsoluteFill
      style={{
        background: milk,
        color: ink,
        fontFamily: sans,
        overflow: "hidden",
        lineHeight: 1.25,
      }}
    >
      <Audio src={staticFile("master.wav")} />
      {t < 24 ? (
        <Story en={en} t={t} />
      ) : t < 36 ? (
        <Shop t={t} en={en} />
      ) : (
        <End t={t} en={en} />
      )}
    </AbsoluteFill>
  );
}
function Root() {
  return (
    <>
      {["ZH", "EN"].map((k) => (
        <Composition
          key={k}
          id={"Lab-" + k}
          fps={beats.fps}
          durationInFrames={beats.fps * beats.seconds}
          width={1920}
          height={1080}
          component={Film}
          defaultProps={{ en: k === "EN" }}
        />
      ))}
    </>
  );
}
registerRoot(Root);

// The same covers appear at three scales: a hard-cut opening, a choice, and the pinned reference.
function Poster({ i, t = 4 }) {
  const s = 1 + 0.055 * (1 - o(t, 0, 1.2));
  const crest = (
    <div
      style={{
        ...a(31, 28, 368),
        ...row,
        justifyContent: "space-between",
        fontSize: 18,
        fontFamily: mono,
        letterSpacing: 0.7,
      }}
    >
      <span>MAISON CERISE</span>
      <Menu size={24} strokeWidth={1.45} />
    </div>
  );
  return (
    <div
      style={{
        ...a(0, 0, 430, 480),
        overflow: "hidden",
        color: [ruby, ivory, "#aa1232"][i],
        background: ["#f5e4cd", ruby, "#f8a2b8"][i],
      }}
    >
      {i === 0 ? (
        <>
          {pic("fraise", {
            ...a(19, 163, 392, 268),
            borderRadius: "210px 210px 3px 3px",
            transform: "scale(" + s + ")",
          })}
          <div
            style={{
              ...a(0, 76, 430),
              textAlign: "center",
              font: "81px " + elegant,
              letterSpacing: -4,
            }}
          >
            La Fraise
          </div>
          <div
            style={{
              ...a(0, 445, 430),
              textAlign: "center",
              font: "italic 18px Georgia",
            }}
          >
            Pâtisserie de saison
          </div>
        </>
      ) : i === 1 ? (
        <>
          {pic("noir", {
            transform: "scale(" + s + ")",
            objectPosition: "50% 42%",
          })}
          <div
            style={{
              ...all,
              background:
                "linear-gradient(#41000392,transparent 48%,transparent 80%,#44000062)",
            }}
          />
          <div
            style={{ ...a(40, 58), font: "84px " + elegant, letterSpacing: -4 }}
          >
            Forêt
          </div>
          <div
            style={{
              ...a(176, 60),
              font: "121px " + script,
              letterSpacing: -2,
            }}
          >
            Noire
          </div>
          <div
            style={{
              ...a(28, 429, 374),
              ...row,
              justifyContent: "space-between",
              fontSize: 20,
            }}
          >
            01　/　03
            <ArrowRight size={32} strokeWidth={1.2} />
          </div>
        </>
      ) : (
        <>
          {pic("pink", {
            objectPosition: "50% 43%",
            transform: "scale(" + s + ")",
          })}
          <div
            style={{
              ...a(9, 67, 410),
              textAlign: "center",
              font: "italic bold 76px Georgia",
              lineHeight: 0.84,
              letterSpacing: -6,
              transform: "rotate(-7deg)",
            }}
          >
            Cherry!
          </div>
          <div style={{ ...a(24, 366), ...move(0, 0, 1, -17) }}>
            <svg width="96" height="96" viewBox="0 0 100 100">
              {Array.from({ length: 14 }, (_, i) => (
                <ellipse
                  key={i}
                  cx={50}
                  cy={50}
                  rx={20}
                  ry={49}
                  fill="#bc1438"
                  transform={"rotate(" + i * 13 + " 50 50)"}
                />
              ))}
              <text
                x={50}
                y={60}
                textAnchor="middle"
                fontSize="26"
                fontFamily="Georgia"
                fontStyle="italic"
                fill="white"
              >
                Yum!
              </text>
            </svg>
          </div>
        </>
      )}
      {crest}
    </div>
  );
}
function Hook({ en, t }) {
  const L = (cn, us) => (en ? us : cn);
  const k = t < 1 ? -1 : t < 2 ? 0 : t < 2.5 ? 2 : 1;
  if (k < 0)
    return (
      <div style={{ ...all, ...center, background: milk }}>
        <div
          style={{
            position: "relative",
            fontFamily: en ? elegant : serif,
            fontSize: en ? 211 : 192,
            letterSpacing: -9,
            fontWeight: en ? 400 : 630,
            ...move(0, 0, 0.96 + 0.04 * o(t, 0, 0.95)),
          }}
        >
          {L("高级一点", "Make it fancy")}
          <span
            style={{
              display: "inline-block",
              height: "1.04em",
              verticalAlign: "-.13em",
              background: orange,
              width: 8,
              marginLeft: 19,
              opacity: t > 0.58 && t < 0.82 ? 0 : 1,
            }}
          />
          <svg
            viewBox="0 0 900 90"
            preserveAspectRatio="none"
            style={{ ...a(0, "95%", "100%", 68), overflow: "visible" }}
          >
            <path
              d="M8 55Q314 9 885 38Q591 31 465 67"
              fill="none"
              stroke={orange}
              strokeWidth="10"
              strokeLinecap="round"
              {...trim(t, 0.22, 0.91)}
            />
          </svg>
        </div>
      </div>
    );
  const q = t - [1, 2.5, 2][k],
    back = ["#faebd9", ruby, "#faa1b9"][k],
    color = ["#631d0e", ivory, "#b50b33"][k];
  return (
    <div style={{ ...all, background: back, color }}>
      <div style={{ ...a(1000, 0, 920, 1080), overflow: "hidden" }}>
        {pic(["fraise", "noir", "pink"][k], {
          transform: "scale(" + (1.065 - 0.065 * o(q, 0, 0.92)) + ")",
        })}
      </div>
      <div
        style={{
          ...a(0, 0, 1000, 1080),
          ...center,
          flexDirection: "column",
          fontSize: 23,
          letterSpacing: 5,
          fontFamily: mono,
        }}
      >
        <div style={{ ...a(0, 93, 1000), ...center, gap: 14 }}>
          {cherries(41)} MAISON CERISE
        </div>
        <div
          style={{
            ...a(0, 215, 1000, 625),
            ...center,
            font: en
              ? [
                  "152px " + elegant,
                  "236px " + script,
                  "italic bold 156px Georgia",
                ][k]
              : ["600 255px " + serif, "255px STXingkai", "900 269px " + sans][
                  k
                ],
            letterSpacing: en ? -6 : -13,
            lineHeight: en ? 0.93 : 1.04,
            textAlign: "center",
            ...move(0, 0, 1 + 0.035 * o(q, 0, 0.9), k === 2 ? -7 : 0),
          }}
        >
          {en ? (
            <>
              Make it
              <br />
              fancy
            </>
          ) : (
            <>
              高级
              <br />
              一点
            </>
          )}
        </div>
        <div style={{ ...a(0, 956, 1000), textAlign: "center" }}>
          {["LA FRAISE", "FORÊT NOIRE", "CHERRY!"][k]}
        </div>
      </div>
    </div>
  );
}
function Head({ en, t, sub = true }) {
  return (
    <div
      style={{
        ...row,
        gap: 20,
        fontSize: 37,
        letterSpacing: -1,
        fontWeight: 600,
      }}
    >
      <Mark s={46} t={t} />
      {en ? "Frontend Design Lab" : "前端设计实验室"}
      {sub && (
        <span
          style={{
            fontSize: 30,
            fontWeight: 500,
            color: "#b73a10",
            marginLeft: 8,
            letterSpacing: -0.4,
          }}
        >
          Build Me
        </span>
      )}
    </div>
  );
}
function Chat({ en, t }) {
  const L = (zh, us) => (en ? us : zh);
  const send = g(t, 5.97, 0.79),
    lift = g(t, 7.41, 0.94),
    pick = g(t, 11.9, 0.84),
    post = g(t, 15.0, 0.65);
  const slide = g(t, 17.7, 0.68);
  const W = m(1440, en ? 895 : 809, send),
    H = m(270, 110, send);
  const phr = L("帮我做个蛋糕店网站，", "Build a cake shop site. ");
  const final = L("高级一点。", "Make it fancy.");
  const hint = L(
    "手机上能直接预订吗？",
    "Can people pre-order on their phones?",
  );
  const stage =
    1 +
    0.04 * g(t, 3, 2.76) -
    0.04 * send +
    0.026 * g(t, 8.47, 2.81) -
    0.026 * pick;
  const wide = en ? 40 : 53;
  return (
    <div
      style={{
        ...all,
        background: milk,
        opacity: 1 - slide,
        ...move(0, -80 * slide, stage - 0.03 * slide),
      }}
    >
      <div
        style={{
          ...a(m(240, 1684 - W, send), m(405, 177, send) - 309 * lift, W, H),
          borderRadius: m(48, 55, send),
          boxShadow: send < 0.86 ? shadow : "none",
          background: send < 0.86 ? "white" : "#eae7df",
          opacity: 1 - pick,
          ...move(0, 0, 0.92 + 0.08 * o(t, 3, 0.73)),
        }}
      >
        <div
          style={{
            ...a(m(55, 41, send), m(52, 27, send)),
            ...row,
            whiteSpace: "nowrap",
            fontSize: m(en ? 59 : 68, en ? 46 : 49, send),
            fontWeight: 520,
            letterSpacing: en ? -2.2 : -1.5,
          }}
        >
          <span style={{ ...up(t, 3.27, 0.57, 18) }}>{phr}</span>
          <span
            style={{
              position: "relative",
              marginLeft: en ? 16 : 0,
              background: t < 4.53 && t > 3.7 ? "#ffe1ce" : "transparent",
              borderRadius: 10,
            }}
          >
            {t < 4.55 ? (
              L("高级一点", "Make it fancy")
            ) : (
              <Typing
                text={final}
                t={t}
                beats={beats.typing.slice(0, 5)}
                stop={5.91}
              />
            )}
          </span>
        </div>
        <div
          style={{
            ...a(54, 156, 1332, 80),
            ...row,
            gap: 30,
            opacity: 1 - p(t, 5.89, 0.21),
          }}
        >
          <Plus size={47} color={gray} strokeWidth={1.5} />
          <div
            style={{
              ...row,
              fontSize: 30,
              gap: 14,
              color: "#4d4944",
              letterSpacing: -0.45,
            }}
          >
            <Mark s={32} />
            frontend-design-lab
          </div>
          <div style={{ flex: 1 }} />
          <div
            style={{
              ...center,
              width: 88,
              height: 88,
              borderRadius: 65,
              color: "white",
              background: t > C.send ? orange : ink,
              ...move(0, 0, tap(t, C.send)),
            }}
          >
            <ArrowUp size={49} />
          </div>
        </div>
      </div>
      <div
        style={{
          ...a(232, 398 - 289 * lift, 1460),
          ...up(t, 6.37, 0.64),
          opacity: p(t, 6.37, 0.42) * (1 - pick),
        }}
      >
        <Head t={t - 6.37} en={en} />
        <div
          style={{
            fontSize: en ? 66 : 68,
            lineHeight: 1.33,
            fontWeight: 570,
            letterSpacing: en ? -2.65 : -2.7,
            marginTop: 47,
            ...up(t, 6.65, 0.69),
          }}
        >
          {L("你说的", "What does ")}
          <span
            style={{
              fontFamily: en ? elegant : serif,
              color: "#bb3a0d",
              fontWeight: en ? 400 : 650,
            }}
          >
            {L("「高级」", "“fancy”")}
          </span>
          {L("，更像哪一种？", " look like to you?")}
        </div>
      </div>
      {[0, 1, 2].map((i) => {
        const on = i === 1,
          k = on ? pick : 0,
          chosen = on && t >= C.design;
        const hover = on ? o(t, 10.59, 0.35) * (1 - pick) : 0;
        const label = [
          L("温柔自然", "Soft & natural"),
          L("浓郁复古", "Rich & classic"),
          L("俏皮大胆", "Playful & bold"),
        ][i];
        return (
          <div
            key={i}
            style={{
              ...a(m(233 + 505 * i, 172, k), m(355, 190, k), 444, 574),
              opacity: on
                ? p(t, 7.81 + 0.15 * i, 0.38)
                : p(t, 7.81 + i * 0.15, 0.38) * (1 - pick),
              transformOrigin: "0 0",
              ...move(
                -4 * hover,
                (1 - o(t, 7.81 + i * 0.15, 0.74)) * 103 +
                  (on ? 0 : 110 * pick) -
                  13 * hover,
                (1 + 0.024 * hover + 0.24 * k) * (on ? tap(t, C.design) : 1),
              ),
            }}
          >
            <div
              style={{
                ...a(0, 0, 444, 494),
                background: "white",
                boxShadow: shadow,
                borderRadius: 27,
                border:
                  "4px solid " +
                  (chosen ? orange : hover > 0.5 ? ink : "transparent"),
              }}
            >
              <div
                style={{
                  ...a(3, 3, 430, 480),
                  overflow: "hidden",
                  borderRadius: 21,
                }}
              >
                <Poster i={i} t={t - 7.84 - i * 0.15} />
              </div>
            </div>
            <div
              style={{
                ...a(6, 516, 435, 52),
                ...row,
                fontSize: 33,
                fontWeight: 520,
                gap: 17,
              }}
            >
              <div
                style={{
                  ...center,
                  width: 37,
                  height: 37,
                  borderRadius: 44,
                  background: chosen ? orange : "transparent",
                  border: chosen ? "none" : "2px solid #afa99f",
                }}
              >
                {chosen && <Check color="white" size={26} />}
              </div>
              {label}
            </div>
          </div>
        );
      })}
      <div
        style={{
          ...a(811, 363 - 100 * post, 1002, 235),
          background: post > 0.8 ? "#ebe8e2" : "white",
          borderRadius: 43,
          boxShadow: shadow,
          opacity: pick,
          ...move(100 * (1 - pick), 0),
        }}
      >
        <div
          style={{
            ...a(48, 41, 920),
            fontSize: wide,
            letterSpacing: en ? -1.65 : -1.2,
            fontWeight: 500,
          }}
        >
          <Typing
            text={hint}
            t={t}
            beats={beats.typing.slice(5)}
            stop={14.95}
          />
        </div>
        <div
          style={{
            ...a(44, 130, 916, 73),
            ...row,
            justifyContent: "space-between",
            opacity: 1 - post,
          }}
        >
          <Plus size={41} color={gray} />
          <div
            style={{
              ...center,
              width: 76,
              height: 76,
              borderRadius: 99,
              background: t > C.ask ? orange : ink,
              color: "white",
              ...move(0, 0, tap(t, C.ask)),
            }}
          >
            <ArrowUp size={45} />
          </div>
        </div>
        <div
          style={{
            ...a(47, 133),
            ...row,
            gap: 15,
            color: "#59534d",
            fontSize: 29,
            ...up(t, 15.11, 0.37, 9),
          }}
        >
          <Smartphone size={34} />
          {L("手机端", "Mobile")}
        </div>
      </div>
      <div style={{ ...a(824, 565), ...up(t, 15.34, 0.52) }}>
        <Head en={en} t={t - 15.34} sub={false} />
        <div
          style={{
            fontSize: en ? 55 : 58,
            letterSpacing: -2,
            fontWeight: 540,
            lineHeight: 1.46,
            marginTop: 39,
            ...up(t, 15.51, 0.59),
          }}
        >
          {L("可以。把预订按钮", "Yes. I’ll put the button")}
          <br />
          {L("放在", "right ")}
          <span
            style={{ position: "relative", fontWeight: 650, color: "#b73a10" }}
          >
            {L("拇指够得到的地方。", "within thumb’s reach.")}
            <svg
              style={{ ...a(0, "90%", "100%", 35) }}
              viewBox="0 0 620 35"
              preserveAspectRatio="none"
            >
              <path
                d="M5 26Q235 -4 609 13"
                stroke={orange}
                fill="none"
                strokeWidth={6}
                strokeLinecap="round"
                {...trim(t, 16.12, 0.93)}
              />
            </svg>
          </span>
        </div>
      </div>
      <div style={{ ...all, opacity: 1 - p(t, 15.1, 0.43) }}>
        <Pointer
          t={t}
          via={[
            [4.94, 1840, 1160],
            [5.75, 1589, 607],
            [5.98, 1589, 607],
            [6.86, 1414, 829],
            [8, 1414, 829],
            [8.98, 1498, 775],
            [9.79, 1395, 668],
            [11.28, 1075, 736],
            [11.84, 1075, 736],
            [12.78, 1476, 813],
            [13.76, 1476, 813],
            [14.76, 1734, 532],
            [14.95, 1734, 532],
            [15.75, 1870, 840],
          ]}
          clicks={[C.send, C.design, C.ask]}
        />
      </div>
    </div>
  );
}

const picks = ["Cuvii《字体排版》", "Lucide", "Motion (Framer Motion)"].map(
  (x) => resources.find((q) => q[0] === x),
);
function Route({ t, en }) {
  const L = (cn, us) => (en ? us : cn);
  const v = t - 17.71,
    q = g(t, 19.05, 0.63),
    r = g(t, 20.3, 0.6),
    z = g(t, 21.72, 0.67),
    hit = o(t, C.confirm, 0.38);
  const dur = [18.2, 19.35, 20.66];
  const terms = [
    L("衬线标题", "Serif type"),
    L("预订图标", "Booking icon"),
    L("底部弹层", "Bottom sheet"),
  ];
  const keyframes = [q, r, z];
  return (
    <div
      style={{
        ...all,
        background: milk,
        opacity: p(v, 0, 0.43),
        ...move(0, 70 * (1 - o(v, 0, 0.59)), 1 + 0.035 * hit),
      }}
    >
      <div
        style={{
          ...a(0, 0, 1920, 1080),
          overflow: "hidden",
          opacity: (1 - z) * 0.64,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((j) => (
          <div
            key={j}
            style={{
              ...a(-1180, 20 + j * 168),
              ...row,
              gap: 24,
              whiteSpace: "nowrap",
              ...move((j % 2 ? 1 : -1) * (64 * v + 122 * (q + r)), 0, 1, -5),
            }}
          >
            {Array.from({ length: 17 }, (_, i) => (
              <span
                key={i}
                style={{
                  fontSize: 37,
                  fontWeight: 520,
                  background: "#eeeae4",
                  borderRadius: 19,
                  padding: "20px 29px",
                  color: "#d5cfc6",
                }}
              >
                {resources[(j * 17 + i + 89) % resources.length][0]}
              </span>
            ))}
          </div>
        ))}
        <div
          style={{
            ...all,
            background:
              "radial-gradient(ellipse 72% 90% at 50% 50%,#f7f5f0 49%,#f7f5f00d)",
          }}
        />
      </div>
      <div
        style={{
          ...a(0, 104, 1920),
          ...center,
          gap: 20,
          fontSize: 37,
          fontWeight: 550,
          letterSpacing: -0.8,
        }}
      >
        <Mark s={47} turn={90 * (q + r + z)} />
        {L("前端设计实验室", "Frontend Design Lab")}
        <span style={{ color: "#8d857d", fontWeight: 400, marginLeft: 13 }}>
          {" /　" + resources.length + L(" 条设计资源", " design resources")}
        </span>
      </div>
      <div
        style={{
          ...a(0, 194, 1920),
          ...center,
          fontWeight: 600,
          fontSize: 67,
          letterSpacing: -2.2,
        }}
      >
        {L("浓郁复古，手机随手预订。", "Vintage styling. Mobile bookings.")}
      </div>
      {[0, 1, 2].map((i) => {
        const s = dur[i],
          x = keyframes[i];
        return (
          <div
            key={i}
            style={{
              ...a(317 + i * 450, 401, 387, 365),
              ...center,
              flexDirection: "column",
              borderRadius: 36,
              boxShadow: shadow,
              background: "white",
              opacity: p(t, s, 0.28),
              ...move(
                0,
                120 * (1 - o(t, s, 0.65)) - 50 * z,
                (0.85 + 0.15 * o(t, s, 0.49)) * (1 + 0.09 * (1 - x)),
              ),
            }}
          >
            <div
              style={{
                ...a(37, 31, 310, 44),
                ...row,
                justifyContent: "space-between",
                fontSize: 26,
                fontFamily: mono,
                color: "#827b72",
              }}
            >
              0{i + 1}
              <Check
                size={33}
                color={orange}
                style={{ opacity: o(t, s + 0.38, 0.3) }}
              />
            </div>
            <div style={{ ...a(0, 49, 387, 178), ...center, color: ruby }}>
              {i === 0 ? (
                <span
                  style={{
                    font: "104px " + elegant,
                    letterSpacing: -5,
                    ...up(t, s + 0.09),
                  }}
                >
                  Forêt
                </span>
              ) : i === 1 ? (
                <div style={{ ...up(t, s + 0.12) }}>
                  <CalendarCheck size={100} strokeWidth={1.3} />
                </div>
              ) : (
                <div
                  style={{
                    position: "relative",
                    width: 105,
                    height: 132,
                    border: "5px solid " + ruby,
                    borderRadius: 19,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      ...a(0, 30, 96, 110),
                      borderRadius: 14,
                      background: ruby,
                      ...move(0, 101 * (1 - o(t, s + 0.29, 0.47))),
                    }}
                  >
                    <div
                      style={{
                        ...a(30, 10, 36, 5),
                        background: ivory,
                        borderRadius: 10,
                      }}
                    />
                    <div
                      style={{
                        ...a(13, 50, 70, 24),
                        background: ivory,
                        borderRadius: 15,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            <div
              style={{
                ...a(0, 220, 387),
                textAlign: "center",
                fontWeight: 600,
                fontSize: 43,
                letterSpacing: -1,
              }}
            >
              {picks[i][0].split(/[ 《]/)[0]}
            </div>
            <div
              style={{
                ...a(0, 289, 387),
                textAlign: "center",
                fontSize: 30,
                color: "#716858",
              }}
            >
              {terms[i]}
            </div>
          </div>
        );
      })}
      <div style={{ ...a(0, 804, 1920), ...center, ...up(t, 21.98, 0.49) }}>
        <div
          style={{
            ...center,
            gap: 24,
            background: t < C.confirm ? ink : orange,
            borderRadius: 78,
            height: 105,
            padding: "0 54px",
            color: "white",
            fontSize: 38,
            fontWeight: 550,
            ...move(0, 0, tap(t, C.confirm)),
          }}
        >
          {L("确认，开始设计", "Confirm and build")}
          {t < C.confirm ? <ArrowRight size={39} /> : <Check size={41} />}
        </div>
      </div>
      <div style={{ opacity: 1 - hit }}>
        <Pointer
          t={t}
          via={[
            [22.12, 1790, 1190],
            [23.21, 1103, 842],
            [23.74, 1103, 842],
          ]}
          clicks={[C.confirm]}
        />
      </div>
    </div>
  );
}
function Story({ t, en }) {
  if (t < 3) return <Hook t={t} en={en} />;
  return (
    <>
      {t < 18.4 && <Chat en={en} t={t} />}
      {t > 17.71 && <Route t={t} en={en} />}
    </>
  );
}
