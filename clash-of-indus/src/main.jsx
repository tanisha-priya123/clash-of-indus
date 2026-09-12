import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import "./styles/early-age.css";
import { CARDS, QUIZ, WILDCARD, EARLY_AGE_FALLBACK, showEarlyAgeAttackFact } from "./data/cards";
import { newGame, playCard, playWildcard, buyPower, drawExtra, riskReroll, useLifeline } from "./game/engine";
import { EarlyAgeWorld } from "./world/EarlyAgeWorld";
import { combatCues, playCombatSound, preloadCombatAudio } from "./audio/combatAudio";

const era = { id: "prehistoric", name: "EARLY AGE / PREHISTORIC", detail: "Rocky camp • ancient riverlands" };
const DECK = [...CARDS, WILDCARD];
const attackKind = (id) => {
  if (id === "shivaji" || id === "prithviraj") return "projectile";
  if (id === "ahilya") return "heal";
  return "buff";
};

function Btn({ children, className = "", ...p }) {
  return (
    <button type="button" className={`btn ${className}`} {...p}>
      {children}
    </button>
  );
}

function World({ children, kind = "", mood = "" }) {
  return (
    <EarlyAgeWorld kind={kind} mood={mood}>
      {children}
    </EarlyAgeWorld>
  );
}

function identity(c) {
  const parts = String(c?.name || "").split(" — ");
  return { given: parts[0] || "EARLY AGE", role: parts[1] || c?.type || "Clan relic" };
}

function firstHero(p) {
  return p?.hand?.find((c) => c.id !== "kaal") || p?.hand?.[0] || CARDS[0];
}

function CardArt({ card, className = "" }) {
  const [failed, setFailed] = useState(false);
  const src = card?.image;
  const { given, role } = identity(card);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  if (!src || failed) {
    return (
      <div className={`art art-fallback ea-${card?.artKey || "unknown"} ${className}`}>
        <img src={EARLY_AGE_FALLBACK} alt="" onError={(e) => e.currentTarget.remove()} />
        <span className="art-copy">
          <small>EARLY AGE</small>
          <strong>{given}</strong>
          <em>{role}</em>
        </span>
      </div>
    );
  }
  return (
    <div className={`art ea-${card.artKey || "unknown"} ${className}`}>
      <img src={src} alt={given} onError={() => setFailed(true)} />
    </div>
  );
}

function LivesHud({ lives }) {
  return (
    <span className="lives" title="Player lives — separate from hero HP">
      {[0, 1, 2].map((i) => (
        <i key={i} className={i < lives ? "" : "empty"}>♥</i>
      ))}
      {lives} / 3 LIVES
    </span>
  );
}

function Card({ c, selected, onClick, className = "" }) {
  const [tilt, setTilt] = useState({});
  const move = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({
      "--rx": `${((e.clientY - r.top) / r.height) * 5 - 2.5}deg`,
      "--ry": `${(((e.clientX - r.left) / r.width) * 5 - 2.5) * -1}deg`,
    });
  };
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={move}
      onMouseLeave={() => setTilt({})}
      style={tilt}
      className={`card rarity-${c.rarity} ea-${c.artKey || "unknown"} ${selected ? "selected" : ""} ${className}`}
    >
      <header>
        <small>{c.rarity}</small>
        <small>{c.type}</small>
      </header>
      <CardArt card={c} />
      <h3>{identity(c).given}</h3>
      <span className="role">{identity(c).role}</span>
      <b>{c.abilityName}</b>
      <p>{c.description}</p>
      <footer>
        <small>{c.effectText}</small>
        <small className="crystal">
          <em /> {c.cost || 0}
        </small>
      </footer>
    </button>
  );
}

function Modal({ children, className = "" }) {
  return (
    <div className="overlay">
      <section className={`modal stone-panel ${className}`}>{children}</section>
    </div>
  );
}

function PlayerPanel({ p, enemy, hit, fallen, card }) {
  return (
    <section className={`player ${enemy ? "enemy" : ""} ${hit ? "hit" : ""} ${fallen ? "fallen" : ""}`}>
      <div className="avatar">
        <CardArt card={card} />
      </div>
      <div className="pname">
        {enemy ? "RIVAL" : "YOU"}
        <small>{enemy ? "RIVAL CAMP" : "HEARTH CAMP"}</small>
        <small className="hero-name">{identity(card).given}</small>
      </div>
      <div className="hp">
        <i style={{ width: `${Math.max(0, p.hp)}%` }} />
      </div>
      <b>{p.hp} / 100 HP</b>
      <span className={`crystal ${p._pulse ? "pulse" : ""}`}>
        <em /> {p.gold} TIME CRYSTALS
      </span>
      <small className="status">
        {p.shield && "SHIELD "}
        {p.dodge && "HUNTER'S INSTINCT"}
      </small>
    </section>
  );
}

function Menu({ go }) {
  return (
    <World kind="menu">
      <section className="menu">
        <div className="brand">
          <span className="stamp">ENTER THE EARLY AGE</span>
          <h1>
            CLASH <em>OF</em> INDUS
          </h1>
          <p>{era.name}</p>
          <div className="menuBtns">
            <Btn onClick={() => go("hub")}>BEGIN JOURNEY</Btn>
            <Btn onClick={() => go("how")}>HOW TO PLAY</Btn>
            <Btn onClick={() => go("cards")}>ARTIFACT CHAMBER</Btn>
          </div>
        </div>
      </section>
    </World>
  );
}

function Hub({ go, lives, tickets, wins, recover }) {
  const marks = [
    ["game", "BATTLE", "Valley clash"],
    ["deck", "DECK", "Prepare the clan"],
    ["cards", "COLLECTION", "Artifact chamber"],
    ["quiz", "QUIZ", "History tablets"],
    ["draw", "DRAW", "Ceremonial reveal"],
    ["profile", "PROFILE", "Traveler journal"],
    ["settings", "SETTINGS", "Camp tools"],
    ["how", "LORE", "How to play"],
  ];
  return (
    <World kind="hub">
      <section className="hub">
        <div className="hub-board">
          <span className="stamp">PREHISTORIC SETTLEMENT</span>
          <h2>YOUR CAMP</h2>
          <p>Fire, river and stone markers lead through the Early Age.</p>
          <div className="head-actions" style={{ justifyContent: "center", marginBottom: 8 }}>
            <LivesHud lives={lives} />
            <span className="crystal">
              <em /> {tickets} DRAW TICKETS
            </span>
          </div>
          <div className="hub-grid">
            {marks.map(([id, label, sub]) => (
              <button
                key={id}
                type="button"
                className="marker"
                onClick={() => {
                  if (id === "game" && lives <= 0) recover();
                  else go(id);
                }}
              >
                <small>{sub}</small>
                <b>{label}</b>
              </button>
            ))}
          </div>
          <div className="era-path" aria-label="Era progression">
            <div className="era-node on">EARLY AGE</div>
            <div className="era-node">INDUS</div>
            <div className="era-node">VEDIC</div>
            <div className="era-node">MAURYA</div>
            <div className="era-node">LATER ERAS</div>
          </div>
          <p style={{ marginTop: 16 }}>
            Campaigns won: {wins} • {era.detail}
          </p>
          <Btn onClick={() => go("menu")}>LEAVE CAMP</Btn>
        </div>
      </section>
    </World>
  );
}

function How({ go }) {
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">STONE TABLET</span>
          <h2>HOW TO PLAY</h2>
          <p>Play one card each turn. Reduce the rival to zero HP to win the match. Time Crystals buy camp powers. Sanjeevani can restore HP when you fall below 30. Player lives are separate from hero HP.</p>
          <div className="stack-btns">
            <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
          </div>
        </div>
      </section>
    </World>
  );
}

function Collection({ go }) {
  const eras = ["EARLY AGE", "INDUS", "VEDIC", "MAURYA"];
  const [eraFilter, setEraFilter] = useState("EARLY AGE");
  const shown = DECK.filter((c) => c.era === eraFilter);
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">ARTIFACT CHAMBER</span>
          <h2>COLLECTION</h2>
          <p>Early Age identities kept as carved collectible objects.</p>
          <div className="era-filters" role="tablist" aria-label="Era filter">
            {eras.map((eraName) => (
              <button
                key={eraName}
                type="button"
                role="tab"
                aria-selected={eraFilter === eraName}
                className={`era-node ${eraFilter === eraName ? "on" : ""}`}
                onClick={() => setEraFilter(eraName)}
              >
                {eraName}
              </button>
            ))}
          </div>
          <div className="collection">
            {shown.map((c) => (
              <Card key={c.id} c={c} />
            ))}
          </div>
          {shown.length === 0 && <p>This later era is sealed. Only Early Age cards are present in this build.</p>}
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
    </World>
  );
}

function Deck({ go }) {
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">STONE TABLE</span>
          <h2>CLAN DECK</h2>
          <p>Toruk, Kaya, Varek, Orokh, Tarak, Koran, and the Kaal Chakra relic. Battle draws from this archive.</p>
          <div className="deck-grid">
            {DECK.map((c) => (
              <Card key={c.id} c={c} />
            ))}
          </div>
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
    </World>
  );
}

function Profile({ go, lives, tickets, wins }) {
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell journal stone-panel">
          <span className="stamp">TRAVELER JOURNAL</span>
          <h2>PROFILE</h2>
          <p>Marks carved for this journey through the Early Age.</p>
          <div className="stats-row">
            <div className="stat-tablet">
              <b>{lives}</b>
              <small>LIVES</small>
            </div>
            <div className="stat-tablet">
              <b>{wins}</b>
              <small>VICTORIES</small>
            </div>
            <div className="stat-tablet">
              <b>{tickets}</b>
              <small>DRAW TICKETS</small>
            </div>
            <div className="stat-tablet">
              <b>I</b>
              <small>EARLY AGE</small>
            </div>
          </div>
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
    </World>
  );
}

function Settings({ go, sound, setSound }) {
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">CAMP TOOLS</span>
          <h2>SETTINGS</h2>
          <button type="button" className={`switch ${sound ? "on" : ""}`} onClick={() => setSound((s) => !s)}>
            Combat sounds
            <span className="knob" />
          </button>
          <p>Reduced motion is respected from your system setting. On mobile, parallax and extra dust are already quieted.</p>
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
    </World>
  );
}

function HistoryQuiz({ title, count, onDone, onCancel, intro }) {
  const [q, setQ] = useState(0);
  const [score, setScore] = useState(0);
  const [answer, setAnswer] = useState(null);
  const question = QUIZ[q % QUIZ.length];
  const last = q === count - 1;
  const select = (i) => {
    if (answer !== null) return;
    const ok = i === question.correct;
    setAnswer(ok);
    const nextScore = score + (ok ? 1 : 0);
    setTimeout(() => {
      if (last) onDone(nextScore);
      else {
        setScore(nextScore);
        setQ((x) => x + 1);
        setAnswer(null);
      }
    }, 480);
  };
  return (
    <Modal className="quiz-tablet">
      <span className="stamp">
        {title} • {q + 1} / {count}
      </span>
      <div className="quizProgress">
        <i style={{ width: `${((q + 1) / count) * 100}%` }} />
      </div>
      {intro && <p>{intro}</p>}
      <h2>{question.q}</h2>
      <div className="quiz-options">
        {question.a.map((x, i) => (
          <Btn
            key={x}
            className={answer === null ? "" : i === question.correct ? "opt ok" : "opt bad"}
            onClick={() => select(i)}
            disabled={answer !== null}
          >
            {String.fromCharCode(65 + i)}. {x}
          </Btn>
        ))}
      </div>
      {answer !== null && <p className={answer ? "correct" : "incorrect"}>{answer ? "MARKED TRUE" : "THE TABLET DISAGREES"}</p>}
      {onCancel && <Btn onClick={onCancel}>LEAVE TABLET</Btn>}
    </Modal>
  );
}

function rarityFromScore(score) {
  if (score >= 10) return "Legendary";
  if (score >= 8) return "Epic";
  if (score >= 6) return "Rare";
  return "Common";
}

function pickCard(rarity) {
  const pool = DECK.filter((c) => c.rarity === rarity);
  const list = pool.length ? pool : CARDS;
  return list[Math.floor(Math.random() * list.length)];
}

function Draw({ go, tickets, spend }) {
  const [phase, setPhase] = useState(tickets > 0 ? "ready" : "none");
  const [found, setFound] = useState(null);
  const [score, setScore] = useState(0);
  const [unveil, setUnveil] = useState(false);
  useEffect(() => {
    if (phase !== "reveal" || !found) return;
    setUnveil(false);
    const t = setTimeout(() => setUnveil(true), 780);
    return () => clearTimeout(t);
  }, [phase, found]);
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">CEREMONIAL DRAW</span>
          <h2>DRAW TICKET</h2>
          {phase === "none" && <p>Win a battle to earn a Draw Ticket, then answer ten history questions.</p>}
          {phase === "ready" && (
            <>
              <p>Ten questions. The better your score, the rarer the artifact.</p>
              <Btn
                onClick={() => {
                  spend();
                  setPhase("quiz");
                }}
              >
                BEGIN THE TEN QUESTIONS
              </Btn>
            </>
          )}
          {phase === "reveal" && found && (
            <div className="reveal-stage">
              <p>
                Score {score} / 10 • {found.rarity}
              </p>
              {!unveil ? (
                <div className="silhouette">
                  <CardArt card={found} />
                  <small>ANCIENT ARTIFACT</small>
                </div>
              ) : (
                <Card c={found} className="reveal" />
              )}
            </div>
          )}
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
      {phase === "quiz" && (
        <HistoryQuiz
          title="DRAW TRIAL"
          count={10}
          onDone={(s) => {
            const rarity = rarityFromScore(s);
            setScore(s);
            setFound(pickCard(rarity));
            setPhase("reveal");
          }}
        />
      )}
    </World>
  );
}

function QuizPage({ go }) {
  const [done, setDone] = useState(null);
  return (
    <World kind="info">
      <section className="page">
        <div className="page-shell stone-panel">
          <span className="stamp">HISTORY TABLETS</span>
          <h2>QUIZ</h2>
          {done === null ? (
            <p>Answer ten questions from the existing chronicle. This is the same question archive used by draws and recovery.</p>
          ) : (
            <p>You marked {done} of 10 tablets correctly.</p>
          )}
          <Btn onClick={() => go("hub")}>RETURN TO CAMP</Btn>
        </div>
      </section>
      {done === null && <HistoryQuiz title="CHRONICLE" count={10} onDone={setDone} onCancel={() => go("hub")} />}
    </World>
  );
}

function Result({ g, lives, again, home, recover }) {
  const won = g?.winner === 0;
  const noLives = !won && lives === 0;
  return (
    <World kind="result" mood={won ? "victory" : "defeat"}>
      <div className="resultDust">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <section className="page">
        <div className="resultCard">
          <span className="stamp">{won ? "THE VALLEY IS YOURS" : "THE HEARTH DIMS"}</span>
          <div className={`trophy ${won ? "hearth" : "ash"}`} aria-hidden="true" />
          <h2>{won ? "VICTORY" : "DEFEAT"}</h2>
          <h3>{won ? "MATCH WON" : "THE RIVAL PREVAILS"}</h3>
          <p>
            {noLives
              ? "Your journey pauses. Play the history quiz to recover lives."
              : won
                ? "Embers lift. The chronicle records this campaign."
                : "Dust settles. Return when the fire is rebuilt."}
          </p>
          <div className="score">
            <span>YOU</span>
            <b>{won ? "1" : "0"} — {won ? "0" : "1"}</b>
            <span>RIVAL</span>
          </div>
          {won && (
            <div className="rewards">
              <b>
                + XP <small>CHRONICLE EXPERIENCE</small>
              </b>
              <b>
                +1 <small>DRAW TICKET</small>
              </b>
            </div>
          )}
          {noLives ? (
            <Btn onClick={recover}>PLAY HISTORY QUIZ TO RECOVER LIVES</Btn>
          ) : (
            <div className="stack-btns">
              <Btn onClick={again}>{won ? "PLAY AGAIN" : "TRY AGAIN"}</Btn>
              <Btn onClick={home}>RETURN HOME</Btn>
            </div>
          )}
        </div>
      </section>
    </World>
  );
}

function Shop({ g, close, act }) {
  const p = g.players[g.turn];
  return (
    <Modal>
      <span className="stamp">TIME CRYSTAL FORGE</span>
      <h2>POWER-UPS</h2>
      <div className="shop">
        <Btn disabled={p.gold < 10 || p.shield} onClick={() => act(() => buyPower(g, "shield"))}>
          SHIELD <small>10 CRYSTALS</small>
        </Btn>
        <Btn disabled={p.gold < 8 || p.hand.length >= 5} onClick={() => act(() => drawExtra(g))}>
          EXTRA DRAW <small>8 CRYSTALS</small>
        </Btn>
        <Btn disabled={p.gold < 15 || !p.hand.length} onClick={() => act(() => riskReroll(g))}>
          REROLL <small>15 CRYSTALS</small>
        </Btn>
      </div>
      <Btn onClick={close}>CLOSE</Btn>
    </Modal>
  );
}

function Quiz({ g, close, act }) {
  const q = QUIZ[g.quizIndex % QUIZ.length];
  return (
    <Modal className="quiz-tablet">
      <span className="stamp">SANJEEVANI CHALLENGE</span>
      <h2>{q.q}</h2>
      <div className="quiz-options">
        {q.a.map((x, i) => (
          <Btn
            key={x}
            onClick={() => {
              act(() => useLifeline(g, i === q.correct));
              close();
            }}
          >
            {x}
          </Btn>
        ))}
      </div>
    </Modal>
  );
}

function Wild({ g, close, act }) {
  return (
    <Modal>
      <h2>KAAL CHAKRA</h2>
      <div className="shop">
        {CARDS.map((c) => (
          <Btn
            key={c.id}
            onClick={() => {
              const idx = g.players[g.turn].hand.findIndex((x) => x.id === "kaal");
              const ng = {
                ...g,
                players: g.players.map((x, i) => (i === g.turn ? { ...x, hand: x.hand.filter((_, j) => j !== idx) } : x)),
              };
              act(() => playWildcard(ng, c.id));
              close();
            }}
          >
            {c.name}
          </Btn>
        ))}
      </div>
      <Btn onClick={close}>CANCEL</Btn>
    </Modal>
  );
}

function Battle({ g, setG, sel, setSel, modal, setModal, damage, setDamage, fx, setFx, lives, setScreen, restart, sound }) {
  const you = g.players[0];
  const rival = g.players[1];
  const yourTurn = g.turn === 0 && g.winner === null;
  const [field, setField] = useState(() => [firstHero(you), firstHero(rival)]);
  const [attackFact, setAttackFact] = useState(null);
  const [factTick, setFactTick] = useState(0);
  const factHideRef = useRef(0);

  useEffect(() => {
    if (g.round === 1 && !fx) setField([firstHero(you), firstHero(rival)]);
  }, [g.round, you.hand?.[0]?.uid, rival.hand?.[0]?.uid]);

  useEffect(() => {
    if (!fx?.cardId) return;
    const card = [...CARDS, WILDCARD].find((c) => c.id === fx.cardId);
    if (!card) return;
    setField((prev) => {
      const next = [...prev];
      next[fx.attacker] = card;
      return next;
    });
  }, [fx]);

  useEffect(() => {
    if (!fx?.cardId) return;
    const timers = combatCues(fx.cardId).map(([delay, cue]) =>
      setTimeout(() => playCombatSound(cue, { enabled: sound }), delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [fx?.cardId, fx?.attacker, sound]);

  useEffect(() => {
    if (!fx) return;
    const showT = setTimeout(() => {
      setAttackFact(showEarlyAgeAttackFact());
      setFactTick((n) => n + 1);
      clearTimeout(factHideRef.current);
      factHideRef.current = setTimeout(() => setAttackFact(null), 2600);
    }, 360);
    return () => clearTimeout(showT);
  }, [fx]);

  useEffect(() => () => clearTimeout(factHideRef.current), []);

  const act = (fn, card) => {
    const before = g.players.map((x) => ({ hp: x.hp, gold: x.gold }));
    const r = fn();
    if (!r?.state) return;
    const kind = card ? attackKind(card.id) : "buff";
    const target = before.findIndex((x, i) => r.state.players[i].hp < x.hp);
    const heal = before.findIndex((x, i) => r.state.players[i].hp > x.hp);
    const spent = before.findIndex((x, i) => r.state.players[i].gold < x.gold);
    setFx({
      kind,
      attacker: g.turn,
      target: target >= 0 ? target : g.turn === 0 ? 1 : 0,
      cardId: card?.id,
    });
    if (target >= 0) setDamage({ target, value: before[target].hp - r.state.players[target].hp });
    else if (heal >= 0) setDamage({ target: heal, value: r.state.players[heal].hp - before[heal].hp, heal: true });
    if (spent >= 0) {
      r.state.players[spent]._pulse = true;
    }
    setG(r.state);
    setSel(null);
  };

  return (
    <World kind="game">
      <div className="game">
        <header className="gameHead">
          <div>
            <span className="stamp">{era.name} • STONE NODE I</span>
            <h1>
              CLASH <i>OF</i> INDUS
            </h1>
          </div>
          <div className="head-actions">
            <LivesHud lives={lives} />
            <span className="turn" key={g.turn}>
              {yourTurn ? "YOUR TURN" : g.winner !== null ? "MATCH ENDING" : "RIVAL MOVES"}
            </span>
            <Btn onClick={restart}>RESTART</Btn>
            <Btn onClick={() => setScreen("hub")}>CAMP</Btn>
          </div>
        </header>
        <div className="progress">
          <span>ERA PATH</span>
          <i>
            <b className="on" />
            <b />
            <b />
            <b />
          </i>
          <small>{era.detail}</small>
        </div>
        <section className="arena">
          <PlayerPanel p={rival} enemy hit={damage?.target === 1} fallen={rival.hp <= 0} card={field[1]} />
          <div className="center">
            <div className="versus">{yourTurn ? "CHOOSE A CARD TO PLAY" : "THE RIVAL ACTS"}</div>
            <div className={`battle ${fx ? "attack" : ""} fx-${fx?.kind || "none"}`}>
              <div className={`fighter enemy ${fx?.attacker === 1 ? "striking" : ""} ${damage?.target === 1 ? "hit" : ""} ${rival.hp <= 0 ? "fallen" : ""}`}>
                <CardArt card={field[1]} className="body" />
              </div>
              <div className="battle-log">
                {g.log.slice(0, 4).map((x, i) => (
                  <p key={`${x}-${i}`}>{x}</p>
                ))}
              </div>
              <div className={`fighter ally ${fx?.attacker === 0 ? "striking" : ""} ${damage?.target === 0 ? "hit" : ""} ${you.hp <= 0 ? "fallen" : ""}`}>
                <CardArt card={field[0]} className="body" />
              </div>
              <div className="stage-floor" />
              {fx?.kind === "projectile" && <i className="projectile" />}
              {fx && (fx.kind === "melee" || fx.kind === "projectile") && <i className="impact" />}
              {damage && <strong className="damage">{damage.heal ? `+${damage.value}` : `−${damage.value}`}</strong>}
            </div>
            {attackFact && (
              <div key={factTick} className="attack-fact" role="status">
                <b>HISTORICAL FACT</b>
                <span>· {attackFact}</span>
              </div>
            )}
            {g.insight && (
              <aside>
                <b>HISTORICAL INSIGHT</b>
                <p>{g.insight}</p>
              </aside>
            )}
          </div>
          <PlayerPanel p={you} hit={damage?.target === 0} fallen={you.hp <= 0} card={field[0]} />
        </section>
        <section className="handWrap">
          <div className="hand">
            {you.hand.map((c, i) => (
              <Card key={c.uid} c={c} selected={sel === i} onClick={() => yourTurn && setSel(i)} className={sel === i ? "ability-swap" : ""} />
            ))}
          </div>
          <div className="controls">
            <Btn
              disabled={!yourTurn || sel === null}
              onClick={() => {
                const c = you.hand[sel];
                if (c?.id === "kaal") setModal("wild");
                else act(() => playCard(g, sel), c);
              }}
            >
              ATTACK / PLAY CARD
            </Btn>
            <Btn disabled={!yourTurn} onClick={() => setModal("shop")}>
              FORGE · {you.gold}✦
            </Btn>
            {you.hp <= 30 && you.lifeline && yourTurn && <Btn onClick={() => setModal("quiz")}>SANJEEVANI</Btn>}
          </div>
        </section>
      </div>
      {modal === "shop" && <Shop g={g} close={() => setModal(null)} act={(fn) => act(fn)} />}
      {modal === "quiz" && <Quiz g={g} close={() => setModal(null)} act={(fn) => act(fn)} />}
      {modal === "wild" && <Wild g={g} close={() => setModal(null)} act={(fn) => act(fn)} />}
    </World>
  );
}

function App() {
  const [screen, setScreen] = useState("menu");
  const [g, setG] = useState(newGame);
  const [sel, setSel] = useState(null);
  const [modal, setModal] = useState(null);
  const [damage, setDamage] = useState(null);
  const [fx, setFx] = useState(null);
  const [lives, setLives] = useState(3);
  const [lifeQuiz, setLifeQuiz] = useState(false);
  const [lossHandled, setLossHandled] = useState(false);
  const [tickets, setTickets] = useState(0);
  const [wins, setWins] = useState(0);
  const [winHandled, setWinHandled] = useState(false);
  const [sound, setSound] = useState(true);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (sound) preloadCombatAudio();
  }, [sound]);

  useEffect(() => {
    if (g.winner === 1 && !lossHandled) {
      setLives((x) => Math.max(0, x - 1));
      setLossHandled(true);
    }
    if (g.winner === 0 && !winHandled) {
      setTickets((t) => t + 1);
      setWins((w) => w + 1);
      setWinHandled(true);
    }
    if (g.winner === null) {
      setLossHandled(false);
      setWinHandled(false);
      setShowResult(false);
    }
  }, [g.winner, lossHandled, winHandled]);

  useEffect(() => {
    if (g.winner === null) return;
    const t = setTimeout(() => setShowResult(true), 1100);
    return () => clearTimeout(t);
  }, [g.winner]);

  useEffect(() => {
    if (!damage) return;
    const t = setTimeout(() => setDamage(null), 850);
    return () => clearTimeout(t);
  }, [damage]);

  useEffect(() => {
    if (!fx) return;
    const t = setTimeout(() => setFx(null), 700);
    return () => clearTimeout(t);
  }, [fx]);

  useEffect(() => {
    if (screen !== "game" || g.winner !== null || g.turn !== 1 || modal) return;
    const t = setTimeout(() => {
      const prev = g;
      if (prev.turn !== 1 || prev.winner !== null) return;
      const hand = prev.players[1].hand;
      let idx = hand.findIndex((c) => c.id !== "kaal");
      if (idx < 0) idx = 0;
      const before = prev.players.map((x) => x.hp);
      const r = playCard(prev, idx);
      if (!r?.state) return;
      const target = before.findIndex((hp, i) => r.state.players[i].hp < hp);
      const card = hand[idx];
      setFx({ kind: attackKind(card?.id), attacker: 1, target: target >= 0 ? target : 0, cardId: card?.id });
      if (target >= 0) setDamage({ target, value: before[target] - r.state.players[target].hp });
      setG(r.state);
    }, 1000);
    return () => clearTimeout(t);
  }, [screen, g.turn, g.round, g.winner, modal]);

  const restart = () => {
    setG(newGame());
    setSel(null);
    setModal(null);
    setShowResult(false);
  };

  const pages = {
    menu: <Menu go={setScreen} />,
    hub: <Hub go={setScreen} lives={lives} tickets={tickets} wins={wins} recover={() => setLifeQuiz(true)} />,
    how: <How go={setScreen} />,
    cards: <Collection go={setScreen} />,
    deck: <Deck go={setScreen} />,
    profile: <Profile go={setScreen} lives={lives} tickets={tickets} wins={wins} />,
    settings: <Settings go={setScreen} sound={sound} setSound={setSound} />,
    draw: <Draw go={setScreen} tickets={tickets} spend={() => setTickets((t) => Math.max(0, t - 1))} />,
    quiz: <QuizPage go={setScreen} />,
  };

  let view = pages[screen];
  if (screen === "game") {
    if (g?.winner != null && showResult) {
      view = (
        <Result
          g={g}
          lives={lives}
          recover={() => setLifeQuiz(true)}
          again={restart}
          home={() => {
            restart();
            setScreen("hub");
          }}
        />
      );
    } else if (g && Array.isArray(g.players)) {
      view = (
        <Battle
          g={g}
          setG={setG}
          sel={sel}
          setSel={setSel}
          modal={modal}
          setModal={setModal}
          damage={damage}
          setDamage={setDamage}
          fx={fx}
          setFx={setFx}
          lives={lives}
          setScreen={setScreen}
          restart={restart}
          sound={sound}
        />
      );
    } else {
      view = (
        <World kind="result">
          <section className="fallback">
            <div className="resultCard">
              <h2>THE PATH RESUMES</h2>
              <p>The last clash could not be read. Return to camp or begin again.</p>
              <Btn onClick={() => setScreen("hub")}>RETURN HOME</Btn>
              <Btn onClick={restart}>TRY AGAIN</Btn>
            </div>
          </section>
        </World>
      );
    }
  }
  if (!view) {
    view = pages.hub;
  }

  return (
    <>
      {view}
      {lifeQuiz && (
        <HistoryQuiz
          title="YOUR JOURNEY PAUSES"
          count={5}
          intro="You have exhausted your lives. Answer five questions from the chronicle to recover."
          onDone={(score) => {
            const reward = score >= 4 ? 2 : score >= 2 ? 1 : 0;
            setLives((x) => Math.min(3, x + reward));
            setLifeQuiz(false);
            restart();
            setScreen("hub");
          }}
        />
      )}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
