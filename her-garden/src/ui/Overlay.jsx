import { useCallback, useEffect, useState } from 'react'
import { useValley } from '../store'
import { setAmbience } from '../audio/ambience'
import { LETTER_NODES } from '../garden/HiddenLetters'
import {
  LETTER_CHOICES,
  buildAdaptiveEnding,
  getReactivePostscript,
} from '../story/narrativeEngine'

const Icon = {
  soundOn: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" /></svg>,
  soundOff: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" /></svg>,
  full: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" /></svg>,
  wind: <svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M3 8h11.5a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8.5a2 2 0 1 1-2 2" strokeWidth="1.7" strokeLinecap="round" /></svg>,
}

const TOTAL_LETTERS = LETTER_NODES.length

const EXTRA_NOTES = [
  'Tell me about the tiny boring detail that happened today. I genuinely care about all of it.',
  'You are allowed to have a soft day. Nothing is falling apart because you took an hour to breathe.',
  'Someone out here is quietly rooting for you more than you probably realize.',
  'Unclench your jaw, drink some water, let your shoulders fall. You made it through today.',
  'You are not hard to love. You just needed a room quiet enough to hear that you already are.',
  'If I could bottle the feeling right after you genuinely laugh, I would keep it for rough days.',
  'I still want to hear your half-asleep thoughts at midnight when neither of us makes complete sense.',
  'You are doing better than your overthinking gives you credit for.',
  'Save me the seat by the window. I will bring the calm.',
  'Even on days you feel ordinary, you are someone’s favorite part of being alive.',
  'You are the rare kind of person who leaves people feeling softer than when you found them.',
  'Thank you for never turning cold even after the world gave you plenty of reasons to.',
  'I notice how hard you try to make everyone else feel okay. I hope you feel that safe too.',
  'If we had only met for five minutes, I still would have gone home remembering your voice.',
  'You are not behind. You are blooming at a pace nobody else gets to measure.',
  'May every room you walk into appreciate how lucky it is to have your light in it.',
  'Whenever you forget who you are, remember how effortlessly you make hard days bearable.',
  'Not a single thing about knowing you has ever felt like a mistake.',
]

export default function Overlay() {
  const {
    started,
    scrolled,
    focus,
    sound,
    activeLetter,
    foundIds,
    skippedIds,
    returnedIds,
    bookmarkedIds,
    moodCounts,
    choiceReplies,
    flowersTouched,
    windCalls,
    skyMode,
    set,
    chooseReply,
    summonWind,
    cycleSkyMode,
  } = useValley()

  const activeZone =
    scrolled < 0.28
      ? { name: 'Golden Poppy Meadow', sub: 'Sunlit poppies, daisies & morning breeze' }
      : scrolled < 0.54
      ? { name: 'Rose & Lavender Terrace', sub: 'Sunset roses, peonies, ranunculus & sweet pea' }
      : scrolled < 0.78
      ? { name: 'Sakura & Iris Grove', sub: 'Twilight petals, cobalt delphinium & wisteria' }
      : { name: 'Moonlit Firefly Glade', sub: 'Blooming moonflowers, lotus & blinking fireflies' }
  const skyLabels = { auto: 'Auto Sky', day: 'Morning', sunset: 'Sunset', night: 'Moonlight' }

  const [finaleOpen, setFinaleOpen] = useState(false)
  const [finaleDismissed, setFinaleDismissed] = useState(false)
  const [keepsakesOpen, setKeepsakesOpen] = useState(false)
  const [noteIndex, setNoteIndex] = useState(0)
  const [petals, setPetals] = useState([])

  const reactiveLine = getReactivePostscript({
    activeLetter,
    foundIds,
    skippedIds,
    returnedIds,
    windCalls,
    flowersTouched,
    moodCounts,
  })

  const finaleEnding = buildAdaptiveEnding({
    foundIds,
    skippedIds,
    returnedIds,
    bookmarkedIds,
    windCalls,
    flowersTouched,
    moodCounts,
  })

  const activeChoices = activeLetter ? LETTER_CHOICES[activeLetter.id] || [] : []
  const selectedReply = activeLetter ? choiceReplies[activeLetter.id] : null

  const toggleSound = () => { setAmbience(!sound); set({ sound: !sound }) }
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())

  // Hotkey: G summons a guiding wind gust; Escape folds any open sheet
  useEffect(() => {
    const onKey = (event) => {
      if (event.key.toLowerCase() === 'g') summonWind()
      if (event.key === 'Escape') {
        set({ activeLetter: null })
        setFinaleOpen(false)
        setKeepsakesOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [set, summonWind])

  // Reset dismissal if she wanders back earlier in the meadow
  useEffect(() => {
    if (scrolled < 0.85 && finaleDismissed) {
      setFinaleDismissed(false)
    }
  }, [scrolled, finaleDismissed])

  const showFinale = !focus && !activeLetter && !keepsakesOpen && (finaleOpen || (scrolled >= 0.92 && !finaleDismissed))

  const launchPetalShower = useCallback((count = 22) => {
    const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const fresh = Array.from({ length: count }, (_, idx) => ({
      id: `${batchId}-${idx}`,
      left: 4 + Math.random() * 92,
      delay: Math.random() * 1.1,
      duration: 3.6 + Math.random() * 2.4,
      drift: (Math.random() - 0.5) * 150,
      scale: 0.68 + Math.random() * 0.85,
      hue: idx % 3 === 0 ? '#ffe4e6' : idx % 3 === 1 ? '#fbcfe8' : '#fef3c7',
    }))
    setPetals((prev) => [...prev.slice(-28), ...fresh])
    window.setTimeout(() => {
      setPetals((prev) => prev.filter((item) => !item.id.startsWith(`${batchId}-`)))
    }, 6600)
  }, [])

  // Automatic gentle petal shower on arrival, when opening a letter, and during the finale
  useEffect(() => {
    launchPetalShower(18)
    const intervalId = window.setInterval(() => {
      launchPetalShower(showFinale || activeLetter ? 20 : 8)
    }, 4800)
    return () => window.clearInterval(intervalId)
  }, [launchPetalShower, showFinale, activeLetter])

  useEffect(() => {
    if (activeLetter || showFinale) {
      launchPetalShower(26)
    }
  }, [activeLetter, showFinale, launchPetalShower])

  const nextCuteNote = () => {
    setNoteIndex((prev) => (prev + 1) % EXTRA_NOTES.length)
  }

  const handleCloseLetter = () => {
    set({ activeLetter: null })
    summonWind()
  }

  const isSaved = activeLetter ? bookmarkedIds.includes(activeLetter.id) : false

  const toggleSaveLetter = () => {
    if (!activeLetter) return
    if (isSaved) {
      set({ bookmarkedIds: bookmarkedIds.filter((id) => id !== activeLetter.id) })
    } else {
      set({ bookmarkedIds: [...bookmarkedIds, activeLetter.id] })
      launchPetalShower(18)
    }
  }

  const savedLetters = LETTER_NODES.filter((node) => bookmarkedIds.includes(node.id))

  return (
    <div className="ui">
      <div className="petal-layer" aria-hidden="true">
        {petals.map((petal) => (
          <span
            key={petal.id}
            className="blush-petal"
            style={{
              left: `${petal.left}%`,
              animationDelay: `${petal.delay}s`,
              animationDuration: `${petal.duration}s`,
              '--drift': `${petal.drift}px`,
              '--scale': petal.scale,
              background: petal.hue,
            }}
          />
        ))}
      </div>

      <header className="bar">
        <span className="brand">{activeZone.name}<small>{activeZone.sub}</small></span>
        <nav>
          <a className="pill" href="../../hub/index.html" style={{ textDecoration: 'none' }} title="Back to 3D Hub">
            <span>← Hub</span>
          </a>
          <a className="pill" href="../../her-garden-2d/index.html" style={{ textDecoration: 'none', background: 'rgba(255, 224, 212, 0.24)' }} title="Play the 90s 2D Open-World Edition">
            <span>2D Game →</span>
          </a>
          <button className="pill" onClick={cycleSkyMode} title="Cycle sky mood (Auto / Morning / Sunset / Moonlight)">
            <span>{skyLabels[skyMode] || 'Auto Sky'}</span>
          </button>
          <button className="pill" onClick={summonWind} title="Summon a guiding gust of wind (G)">
            {Icon.wind}<span>Wind</span>
          </button>
          <span className="pill wax-count" title="Letters found hidden across the meadow">
            <span className="wax-dot" aria-hidden="true" />
            <span>{foundIds.length} / {TOTAL_LETTERS}</span>
          </span>
          {bookmarkedIds.length > 0 && (
            <button className="pill" onClick={() => setKeepsakesOpen(true)} title="Read your saved keepsake letters">
              <span>Keepsakes ({bookmarkedIds.length})</span>
            </button>
          )}
          <button className="pill" onClick={() => { setFinaleDismissed(false); setFinaleOpen(true) }} title="Open the letter for you">
            <span>For You</span>
          </button>
          <button className="pill" onClick={toggleSound} aria-pressed={sound} title="Nature sounds">
            {sound ? Icon.soundOn : Icon.soundOff}<span>{sound ? 'Sound on' : 'Sound off'}</span>
          </button>
          <button className="pill icon" onClick={toggleFull} aria-label="Fullscreen" title="Fullscreen">{Icon.full}</button>
        </nav>
      </header>

      <div className={`scroll-hint ${started && scrolled < 0.04 && !focus && !activeLetter && !showFinale ? 'on' : ''}`}>
        <span className="track"><span className="dot" /></span>
        <span>Follow the gusts of wind</span>
      </div>

      <div className="journey" aria-hidden="true"><span style={{ transform: `scaleY(${scrolled})` }} /></div>

      {/* Opened Interactive Stationery Letter */}
      <section
        className={`letter-modal ${activeLetter ? 'on' : ''}`}
        aria-label="Hidden letter"
        onClick={(event) => {
          if (event.target === event.currentTarget) handleCloseLetter()
        }}
      >
        {activeLetter && (
          <article className="letter-sheet">
            <div className="wax-seal-badge" aria-hidden="true" />
            <h2 className="letter-salutation">{activeLetter.salutation}</h2>
            <div className="letter-paragraphs">
              {(activeLetter.paragraphs || [activeLetter.body]).map((para, idx) => (
                <p key={idx} className="letter-body">{para}</p>
              ))}
            </div>
            {reactiveLine && <p className="letter-reactive">{reactiveLine}</p>}

            <div className="letter-sign">- {activeLetter.sign}</div>
            <div className="finale-actions">
              <button className="pill" onClick={toggleSaveLetter}>
                <span>{isSaved ? 'Saved' : 'Keep this letter'}</span>
              </button>
              <button className="pill solid-warm" onClick={handleCloseLetter}>
                <span>Fold &amp; follow the wind</span>
              </button>
            </div>
          </article>
        )}
      </section>

      {/* Keepsakes Drawer (re-read saved letters anytime) */}
      <section
        className={`letter-modal ${keepsakesOpen ? 'on' : ''}`}
        aria-label="Saved keepsake letters"
        onClick={(event) => {
          if (event.target === event.currentTarget) setKeepsakesOpen(false)
        }}
      >
        {keepsakesOpen && (
          <article className="letter-sheet">
            <div className="wax-seal-badge" aria-hidden="true" />
            <h2 className="letter-salutation">Letters you kept</h2>
            <div className="keepsake-list">
              {savedLetters.map((item) => (
                <button
                  key={item.id}
                  className="keepsake-item"
                  onClick={() => {
                    setKeepsakesOpen(false)
                    set({ activeLetter: item })
                  }}
                >
                  <strong>{item.salutation.replace(/,$/, '')}</strong>
                  <span>{item.sign}</span>
                </button>
              ))}
            </div>
            <div className="finale-actions">
              <button className="pill" onClick={() => setKeepsakesOpen(false)}>
                <span>Close</span>
              </button>
            </div>
          </article>
        )}
      </section>

      {/* Adaptive End-of-Garden Finale */}
      <section className={`finale-card ${showFinale ? 'on' : ''}`} aria-label="Letter at the end of the garden">
        {showFinale && (
          <div className="finale-inner">
            <div className="wax-seal-badge" aria-hidden="true" />
            <h2 className="finale-title">{finaleEnding.title}</h2>
            <p className="finale-body">{finaleEnding.body}</p>
            <p className="finale-extra">{finaleEnding.extra}</p>
            {finaleEnding.badges.length > 0 && (
              <div className="ending-badges">
                {finaleEnding.badges.map((badge) => (
                  <span key={badge} className="ending-badge">{badge}</span>
                ))}
              </div>
            )}
            <div className="cute-note-box">
              <p className="cute-note-text">&ldquo;{EXTRA_NOTES[noteIndex]}&rdquo;</p>
            </div>
            <div className="finale-actions">
              <button className="pill solid-warm" onClick={nextCuteNote}>
                <span>Another whisper</span>
              </button>
              {bookmarkedIds.length > 0 && (
                <button className="pill" onClick={() => { setFinaleOpen(false); setKeepsakesOpen(true) }}>
                  <span>Open keepsakes</span>
                </button>
              )}
              <button className="pill" onClick={() => { setFinaleOpen(false); setFinaleDismissed(true) }}>
                <span>Keep wandering</span>
              </button>
            </div>
          </div>
        )}
      </section>

      <div className={`focus-card ${focus ? 'on' : ''}`}>
        {focus && (
          <>
            <strong>{focus.name}</strong>
            <em>{focus.latin}</em>
            <button className="pill" onClick={() => set({ focus: null })}>Return to the path</button>
          </>
        )}
      </div>
    </div>
  )
}
