import React from "react";
import { AbsoluteFill, Audio, Composition, Img, Sequence, Still, continueRender, delayRender, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";
import { At, C, FONT, Kicker, Phone, Scene, Screen, State, Words, ease, rise } from "./kit";

const fonts = delayRender("fonts");
Promise.all([400, 700, 800].map((w) => document.fonts.load(`${w} 40px Inter`))).then(() => continueRender(fonts));

const Logo: React.FC<{ width: number; style?: React.CSSProperties }> = ({ width, style }) => (
  <Img src={staticFile("logo.png")} style={{ width, display: "block", ...style }} />
);

/** Slow tilt and drift that gives a flat screenshot depth. */
const Float: React.FC<{ children: React.ReactNode; ry?: number; rx?: number; from?: number; delay?: number }> = ({ children, ry = -9, rx = 3, from = 160, delay = 4 }) => {
  const frame = useCurrentFrame();
  const p = rise(frame, delay, 40);
  return (
    <div style={{ opacity: p, transform: `perspective(2200px) translateY(${(1 - p) * from - frame * 0.12}px) rotateY(${ry * (1.4 - 0.4 * p) + frame * 0.008}deg) rotateX(${rx}deg)` }}>
      {children}
    </div>
  );
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const posters = ["m-title", "m-home", "m-watchlist"];
  return (
    <Scene wipe={false}>
      <AbsoluteFill style={{ opacity: 0.16 }}>
        {posters.map((p, i) => (
          <At key={p} x={1080 + i * 300} y={-200 + i * 160 - frame * (0.8 + i * 0.3)}><Phone name={p} width={420} /></At>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.bg} 45%, transparent)` }} />
      <At x={150} y={270}>
        <div style={{ clipPath: `inset(0 ${(1 - rise(frame, 8, 36)) * 100}% 0 0)` }}><Logo width={560} /></div>
        <div style={{ height: 6, width: 90 * rise(frame, 36), background: C.red, margin: "48px 0 40px" }} />
        <Words text={"Find the film.\nKeep the memory."} at={42} size={112} />
      </At>
    </Scene>
  );
};

const Discover: React.FC = () => (
  <Scene>
    <At x={140} y={90}><Kicker at={14}>Discover</Kicker><Words at={18} size={80} text="What is worth watching tonight?" /></At>
    <At x={240} y={390}>
      <Float ry={-6} rx={5}>
        <Screen width={1500} states={[[0, "home-signed-in"], [110, "discover"]]} fade={24}
          cam={[[0, 800, 450, 1], [90, 700, 420, 1.14], [130, 800, 450, 1], [220, 850, 520, 1.16]]} />
      </Float>
    </At>
  </Scene>
);

const Details: React.FC = () => (
  <Scene>
    <At x={610} y={150}>
      <Float ry={-11} rx={2}>
        <Screen width={1400} states={[[0, "title"], [130, "title-cast"]]} fade={22}
          cam={[[0, 800, 450, 1], [110, 900, 500, 1.3], [140, 800, 450, 1.05], [240, 780, 430, 1.18]]} />
      </Float>
    </At>
    <At x={120} y={330}>
      <Kicker at={14}>Film pages</Kicker>
      <Words at={18} size={84} text={"The whole\nstory, on\none page."} />
      <div style={{ marginTop: 34 }}><Words at={60} size={28} weight={400} color={C.dim} stagger={2} text={"Cast and crew, trailers,\nimages, reviews and\nsimilar films."} /></div>
    </At>
  </Scene>
);

const Search: React.FC = () => (
  <Scene>
    <At x={140} y={80}><Kicker at={14}>Search and filter</Kicker><Words at={18} size={80} text="Type a title. Or pick a mood." /></At>
    <At x={90} y={360}>
      <Float ry={7}>
        <Screen width={1180} states={[[0, "home-signed-in"], [30, "search-type-0"], [42, "search-type-1"], [54, "search-type-2"], [66, "search-type-3"], [100, "search"]]} fade={3}
          cam={[[0, 800, 450, 1], [26, 620, 240, 1.8], [78, 620, 240, 1.8], [112, 800, 450, 1]]}
          cursor={[[10, 900, 420], [26, 560, 46], [82, 600, 46], [96, 1080, 46]]} clicks={[28, 96]} />
      </Float>
    </At>
    <Sequence from={130}>
      <At x={900} y={470}><Float ry={-12} delay={0}><Screen width={960} states={[[0, "genre"]]} cam={[[0, 800, 450, 1], [110, 600, 420, 1.2]]} /></Float></At>
    </Sequence>
  </Scene>
);

const Watchlist: React.FC = () => (
  <Scene>
    <At x={120} y={340}><Kicker at={14}>Watchlist</Kicker><Words at={18} size={84} text={"Save it\nfor the\nright night."} /></At>
    <At x={640} y={130}>
      <Float ry={-8}>
        <Screen width={1360} states={[[0, "watch-0"], [62, "watch-1"]]} cam={[[0, 800, 450, 1], [45, 1050, 620, 1.6], [90, 1050, 620, 1.6], [125, 800, 450, 1]]}
          cursor={[[24, 1350, 850], [56, 1105, 726], [100, 1180, 800]]} clicks={[58]} />
      </Float>
    </At>
    <Sequence from={120}>
      <At x={880} y={520}><Float ry={-14} from={400} delay={0}><Screen width={980} states={[[0, "watchlist"]]} cam={[[0, 800, 450, 1], [90, 700, 560, 1.12]]} /></Float></At>
    </Sequence>
  </Scene>
);

const rateStates: State[] = [[0, "watch-1"], [26, "rate-0"], ...Array.from({ length: 9 }, (_, i) => [50 + i * 6, `rate-${i + 1}`] as State), [124, "rate-done"]];
const reviewStates: State[] = [[0, "rate-done"], [22, "review-00"], ...Array.from({ length: 13 }, (_, i) => [32 + i * 6, `review-${String(i + 1).padStart(2, "0")}`] as State), [132, "review-done"]];

const Rate: React.FC = () => (
  <Scene>
    <At x={140} y={80}><Kicker at={14}>Ratings</Kicker><Words at={18} size={80} text="Say what you thought." /></At>
    <At x={260} y={300}>
      <Screen width={1400} states={rateStates} fade={4} cam={[[0, 800, 450, 1], [40, 800, 505, 1.7], [112, 800, 505, 1.7], [140, 900, 440, 1.25]]}
        cursor={[[14, 1100, 500], [46, 620, 505], [98, 937, 505], [112, 800, 579], [150, 950, 650]]} clicks={[22, 100, 118]} />
    </At>
  </Scene>
);

const Reviews: React.FC = () => (
  <Scene>
    <At x={140} y={80}><Kicker at={14}>Reviews</Kicker><Words at={18} size={80} text="Then say why." /></At>
    <At x={260} y={300}>
      <Screen width={1400} states={reviewStates} fade={3} cam={[[0, 800, 450, 1], [34, 790, 450, 1.75], [112, 790, 450, 1.75], [145, 720, 500, 1.4]]} />
    </At>
  </Scene>
);

const Profile: React.FC = () => (
  <Scene>
    <At x={120} y={330}>
      <Kicker at={14}>Profile and privacy</Kicker>
      <Words at={18} size={84} text={"Your taste.\nYour rules."} />
      <div style={{ marginTop: 34 }}><Words at={52} size={28} weight={400} color={C.dim} stagger={2} text={"Privacy switches are\nenforced by the API."} /></div>
    </At>
    <At x={680} y={110}>
      <Float ry={-10}><Screen width={1330} states={[[0, "profile"]]} cam={[[0, 800, 450, 1], [50, 560, 200, 1.5], [100, 800, 450, 1]]} /></Float>
    </At>
    <Sequence from={105}>
      <At x={760} y={420}>
        <Float ry={-7} from={500} delay={0}>
          <Screen width={1100} states={[[0, "privacy-0"], [56, "privacy-1"]]} cam={[[0, 800, 500, 1], [40, 560, 610, 1.7], [130, 640, 620, 1.5]]}
            cursor={[[18, 700, 780], [50, 380, 602], [100, 520, 700]]} clicks={[52]} />
        </Float>
      </At>
    </Sequence>
  </Scene>
);

const Node: React.FC<{ x: number; y: number; w: number; at: number; title: string; sub: string; accent?: boolean }> = ({ x, y, w, at, title, sub, accent }) => {
  const p = rise(useCurrentFrame(), at);
  return (
    <At x={x} y={y + (1 - p) * 30} style={{ width: w, opacity: p, padding: "26px 28px", boxSizing: "border-box", height: 140, borderRadius: 16, background: C.panel, border: `2px solid ${accent ? C.red : C.line}` }}>
      <div style={{ fontSize: 34, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 21, color: C.dim, marginTop: 10, whiteSpace: "nowrap" }}>{sub}</div>
    </At>
  );
};

const Engineering: React.FC = () => {
  const frame = useCurrentFrame();
  const wire = (d: string, at: number) => <path key={d} d={d} fill="none" stroke={C.red} strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - rise(frame, at)} />;
  return (
    <Scene>
      <At x={140} y={80}><Kicker at={14}>Under the hood</Kicker><Words at={18} size={76} text="A full stack, built end to end." /></At>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {[wire("M410 460H560", 52), wire("M960 460H1100", 70), wire("M1500 460H1520", 88), wire("M1300 530V600H370V660", 110), wire("M1300 600H810V660", 118), wire("M1300 600H1250V660", 126), wire("M1300 600H1640V660", 132)]}
      </svg>
      <Node x={140} y={390} w={270} at={36} title="Browser" sub="React 19" />
      <Node x={560} y={390} w={400} at={52} title="Next.js 16" sub="SSR · same-origin /api proxy" accent />
      <Node x={1100} y={390} w={400} at={70} title="NestJS 11" sub="Guards · validation · rate limits" accent />
      <Node x={1520} y={390} w={270} at={88} title="PostgreSQL" sub="Prisma 7 · Neon" />
      <Node x={160} y={660} w={420} at={112} title="TMDB ingestion" sub="Scheduled every 6 hours" />
      <Node x={610} y={660} w={400} at={120} title="JWT sessions" sub="httpOnly cookies · revocation" />
      <Node x={1040} y={660} w={420} at={128} title="Cache" sub="Redis or in-memory" />
      <Node x={1490} y={660} w={300} at={134} title="Services" sub="Google · SMTP · images" />
      <At x={140} y={880} style={{ display: "flex", gap: 90 }}>
        {[["93", "API unit tests"], ["8", "web unit tests"], ["41", "end-to-end passed, 5 skipped"]].map(([n, label], i) => (
          <div key={label} style={{ opacity: rise(frame, 165 + i * 10), display: "flex", alignItems: "baseline", gap: 16 }}>
            <span style={{ fontSize: 68, fontWeight: 800, color: C.red }}>{n}</span><span style={{ fontSize: 24, color: C.dim }}>{label}</span>
          </div>
        ))}
      </At>
    </Scene>
  );
};

const Mobile: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene>
      <At x={140} y={330}><Kicker at={14}>Responsive</Kicker><Words at={18} size={84} text={"Made for\nthe sofa,\ntoo."} /><div style={{ marginTop: 34 }}><Words at={60} size={28} weight={400} color={C.dim} stagger={2} text={"Seven languages,\nincluding right to left."} /></div></At>
      {["m-home", "m-title", "m-arabic", "m-profile"].map((n, i) => (
        <At key={n} x={710 + i * 295} y={(i % 2 ? 230 : 130) + (1 - rise(frame, 10 + i * 9, 40)) * 900 - frame * (i % 2 ? 0.45 : 0.2)}>
          <Phone name={n} width={270} />
        </At>
      ))}
    </Scene>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ scale: String(interpolate(frame, [0, 180], [0.94, 1.02], { easing: ease })), display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ clipPath: `inset(0 ${(1 - rise(frame, 14, 32)) * 50}% 0 ${(1 - rise(frame, 14, 32)) * 50}%)` }}><Logo width={660} /></div>
          <div style={{ height: 6, width: 90 * rise(frame, 40), background: C.red, margin: "48px 0 36px" }} />
          <Words text="Find the film. Keep the memory." at={46} size={52} />
          <div style={{ marginTop: 40, fontSize: 26, color: C.dim, opacity: rise(frame, 84) }}>Next.js · NestJS · PostgreSQL · Built by Ahmed Hassan</div>
          <div style={{ marginTop: 70, fontSize: 18, color: "#6b6b6b", opacity: rise(frame, 96) }}>This product uses the TMDB API but is not endorsed or certified by TMDB. Film artwork belongs to its owners.</div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// [component, seconds]; make-audio.js reads the same list to place its accents.
import timeline from "./timeline.json";
const parts: Record<string, React.FC> = { Intro, Discover, Details, Search, Watchlist, Rate, Reviews, Profile, Engineering, Mobile, Outro };
const OVERLAP = 20;
const scenes = timeline.map(([name, seconds], i) => ({ name: name as string, frames: (seconds as number) * 30, from: timeline.slice(0, i).reduce((n, s) => n + (s[1] as number) * 30, 0) }));
const total = scenes.reduce((n, s) => n + s.frames, 0);

const Demo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {scenes.map(({ name, from, frames }) => {
        const Part = parts[name];
        return <Sequence key={name} name={name} from={from} durationInFrames={frames + OVERLAP}><Part /></Sequence>;
      })}
      <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [total - 24, total - 1], [0, 1], { extrapolateLeft: "clamp" }) }} />
      <Audio src={staticFile("score.wav")} />
    </AbsoluteFill>
  );
};

const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.text }}>
    <At x={840} y={130} style={{ transform: "perspective(2200px) rotateY(-14deg)" }}><Screen width={1300} states={[[0, "title"]]} /></At>
    <AbsoluteFill style={{ background: `linear-gradient(90deg, ${C.bg} 40%, transparent 68%)` }} />
    <At x={120} y={230}>
      <Logo width={440} />
      <div style={{ fontSize: 128, fontWeight: 800, letterSpacing: -4, lineHeight: 1.02, marginTop: 56 }}>Product<br />film</div>
      <div style={{ height: 8, width: 110, background: C.red, margin: "40px 0 28px" }} />
      <div style={{ fontSize: 34, color: C.dim }}>Full-stack movie discovery</div>
    </At>
  </AbsoluteFill>
);

registerRoot(() => (
  <>
    <Composition id="Demo" component={Demo} durationInFrames={total} fps={30} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} width={1920} height={1080} />
  </>
));
