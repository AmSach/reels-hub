import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PATH, heightAt } from '../world/terrain'
import { useValley, live } from '../store'

// 12 detailed, full-length handwritten-feel letters scattered across the meadow.
// The very first letter hovers right at the opening path so she sees it immediately.
export const SECRET_LETTERS = [
  {
    id: 'first-breeze',
    t: 0.018,
    side: 0.15,
    lift: 0.84,
    salutation: 'Before we walk too far,',
    paragraphs: [
      'I am rarely good at saying the truest things while the moment is happening. My mind gets crowded, my voice stays polite, and later at midnight I remember all the sentences I actually meant to hand you.',
      'So I built a quiet walk instead. Across this meadow there are twelve folded letters tucked into the flowers. You do not have to hurry, and there is no wrong way through. Just follow the gusts of wind whenever you feel like listening.',
    ],
    sign: 'walk slowly with me',
  },
  {
    id: 'before-the-punchline',
    t: 0.095,
    side: -2.4,
    lift: 0.72,
    salutation: 'About the second before you laugh,',
    paragraphs: [
      'There is a split second right before you finish telling a funny story where your eyes already give it away. You try to keep a straight face and fail completely, and honestly, that tiny second is my favorite part of every conversation.',
      'If anyone ever opened my memory like a library, they would not find big speeches or dramatic milestones. They would find absurdly specific shelves: the way you tilt your head when you think, the warmth in your voice when you are half asleep, the exact sound you make when something surprises you.',
    ],
    sign: 'i catch every detail',
  },
  {
    id: 'unremarkable-days',
    t: 0.18,
    side: 3.1,
    lift: 0.74,
    salutation: 'For the ordinary Tuesdays,',
    paragraphs: [
      'Movies try to convince us that love only happens in airports, rainstorms, and grand declarations. I have never believed that. I think real devotion lives in the quiet, unphotographed hours nobody claps for.',
      'It lives in remembering to ask if you ate. In noticing your tone went two degrees softer than usual. In telling me about the tiny boring detail that annoyed you in traffic because you know I actually care about the whole uneven map of your day.',
    ],
    sign: 'still smiling at my phone',
  },
  {
    id: 'soft-armor',
    t: 0.265,
    side: -3.4,
    lift: 0.75,
    salutation: 'You make the world less sharp,',
    paragraphs: [
      'The world spends so much energy teaching people how to grow colder just to survive it. Somehow, even after everything that gave you a reason to close off, you kept your softness intact without letting it break you.',
      'I notice how gently you speak to strangers who have nothing to offer you back. I notice how hard you try to leave every room feeling safer than when you walked in. Do you have any idea how rare that kind of quiet grace actually is?',
    ],
    sign: 'never lose that',
  },
  {
    id: 'if-today-was-heavy',
    t: 0.35,
    side: 2.8,
    lift: 0.73,
    salutation: 'If today felt heavier than usual,',
    paragraphs: [
      'You carry so much without asking for applause or complaining. I see the effort it takes just to keep showing up with a warm face when your mind is exhausted and running ten loops at once.',
      'Put it down for a minute here. Unclench your jaw. Drop your shoulders. You do not have to earn rest by finishing everything perfectly, and you do not owe anyone a cheerful version of yourself when your heart is tired.',
    ],
    sign: 'no rush, ever',
  },
  {
    id: 'borrow-my-eyes',
    t: 0.435,
    side: -3.0,
    lift: 0.76,
    salutation: 'When you start doubting yourself,',
    paragraphs: [
      'I wish you could borrow my eyes for ten quiet minutes just to see yourself without that harsh internal magnifying glass. You keep auditing every small flaw as if anyone else is grading you.',
      'When I look at you, I see someone who has survived every terrible night she swore would break her and still came out gentler than before. You are made of softer things than stone and somehow twice as unbreakable.',
    ],
    sign: 'in quiet awe of you',
  },
  {
    id: 'take-up-space',
    t: 0.52,
    side: 3.5,
    lift: 0.75,
    salutation: 'Stop shrinking to fit the room,',
    paragraphs: [
      'You say sorry for things that were never crimes. For needing reassurance, for texting late, for having a bad afternoon, for caring too deeply about things that actually matter.',
      'Never fold yourself smaller just so someone else stays comfortable. Be loud when you are excited. Overexplain what you love. Cry when it hurts. You do not have to stay convenient to deserve being stayed with.',
    ],
    sign: 'you are never too much',
  },
  {
    id: 'easy-silence',
    t: 0.605,
    side: -2.9,
    lift: 0.77,
    salutation: 'My favorite kind of quiet,',
    paragraphs: [
      'With most people, silence feels like an awkward gap you have to scramble to fill with small talk. With you, silence feels like exhaling after holding your breath all afternoon.',
      'If you were a time of day, you would not be noon, all bright and demanding. You would be that ten-minute window right before sunset when every ordinary wall suddenly turns gold and makes you stop walking just to look.',
    ],
    sign: 'stay quiet with me',
  },
  {
    id: 'something-true',
    t: 0.69,
    side: 2.7,
    lift: 0.74,
    salutation: 'The honest promise,',
    paragraphs: [
      'I am not very good at throwing around forever like it is a rehearsed movie line. What I can give you is simpler and far more real: when things get confusing, I will talk to you instead of vanishing.',
      'When I am frustrated, I will stay kind. When you feel messy or anxious or unlovable, I will not be scared of your storms. Hand me the umbrella and let us wait out the rain together.',
    ],
    sign: 'steady and sure',
  },
  {
    id: 'midnight-truth',
    t: 0.775,
    side: -3.2,
    lift: 0.78,
    salutation: 'The part I rarely say out loud,',
    paragraphs: [
      'Sometimes I look at you when you are completely distracted, totally unaware that anyone is watching, and a sudden quiet panic hits me because I have never wanted to protect someone else’s peace this badly before.',
      'Being around you quietly makes me want to be better. It makes me listen without interrupting, apologize faster, slow down, and stop pretending I am tougher than I feel. You never even lecture. You just raise the standard simply by being yourself.',
    ],
    sign: 'grateful beyond words',
  },
  {
    id: 'what-home-means',
    t: 0.86,
    side: 2.9,
    lift: 0.76,
    salutation: 'What home actually sounds like,',
    paragraphs: [
      'For a long time I thought home was an address on a map. Turns out it is just a voice asking if I reached safely, a laugh across a small table, and someone who makes you forget to check the clock.',
      'Think about the ridiculous odds it took for us to even exist in the same decade, speaking the same language, crossing the same light. Out of every mathematically lazy universe, somehow we got this one. And I still cannot believe my luck.',
    ],
    sign: 'what a lucky life',
  },
  {
    id: 'last-bloom',
    t: 0.945,
    side: 1.5,
    lift: 0.86,
    salutation: 'The last envelope in the wind,',
    paragraphs: [
      'You deserve a love that never makes you guess where you stand. One that feels warm on a cold evening instead of an exam you have to keep passing. That is the only kind I ever want to leave at your feet.',
      'Twelve letters, tucked into a meadow that will keep blooming long after you close this tab. Come back whenever the world feels sharp or lonely. Not a single word I wrote here was wasted.',
    ],
    sign: 'always yours',
  },
]

// Precompute 3D world positions strictly from the terrain height field and winding path
export function computeLetterPositions() {
  const up = new THREE.Vector3(0, 1, 0)
  return SECRET_LETTERS.map((letter, idx) => {
    const base = PATH.getPointAt(letter.t)
    const tangent = PATH.getTangentAt(letter.t).setY(0).normalize()
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize()
    const worldX = base.x + right.x * letter.side
    const worldZ = base.z + right.z * letter.side
    const worldY = heightAt(worldX, worldZ) + letter.lift
    return {
      ...letter,
      position: new THREE.Vector3(worldX, worldY, worldZ),
      phase: idx * 1.13,
      rotY:
        Math.atan2(-right.x * Math.sign(letter.side || 1), -right.z * Math.sign(letter.side || 1)) +
        (idx === 0 ? 0 : idx % 2 === 0 ? 0.28 : -0.28),
    }
  })
}

export const LETTER_NODES = computeLetterPositions()

// Shared tiny heart shape for the embossed wax seal
const HEART_SHAPE = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, -0.022)
  s.bezierCurveTo(0.032, -0.002, 0.032, 0.026, 0.014, 0.026)
  s.bezierCurveTo(0.004, 0.026, 0, 0.016, 0, 0.014)
  s.bezierCurveTo(0, 0.016, -0.004, 0.026, -0.014, 0.026)
  s.bezierCurveTo(-0.032, 0.026, -0.032, -0.002, 0, -0.022)
  return s
})()

function LetterEnvelope({ node, found, onOpen }) {
  const groupRef = useRef()
  const glowRef = useRef()
  const sparkRef = useRef()

  const heartGeo = useMemo(() => new THREE.ShapeGeometry(HEART_SHAPE), [])

  useFrame(() => {
    const t = live.time
    if (groupRef.current) {
      groupRef.current.position.y = node.position.y + Math.sin(t * 1.35 + node.phase) * 0.08
      groupRef.current.rotation.y = node.rotY + Math.sin(t * 0.58 + node.phase) * 0.14
      groupRef.current.rotation.z = Math.sin(t * 0.85 + node.phase) * 0.04
    }
    if (glowRef.current) {
      const pulse = found ? 0.16 : 0.42 + Math.sin(t * 2.2 + node.phase) * 0.18
      glowRef.current.material.opacity = pulse
      const scale = found ? 0.55 : 0.92 + Math.sin(t * 1.8 + node.phase) * 0.14
      glowRef.current.scale.setScalar(scale)
    }
    if (sparkRef.current) {
      sparkRef.current.rotation.y = t * 0.65 + node.phase
      sparkRef.current.rotation.x = Math.sin(t * 0.4 + node.phase) * 0.35
    }
  })

  const handleClick = (event) => {
    event.stopPropagation()
    onOpen(node)
  }

  return (
    <group
      ref={groupRef}
      position={[node.position.x, node.position.y, node.position.z]}
      onClick={handleClick}
      onPointerOver={() => { document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { document.body.style.cursor = 'auto' }}
    >
      {/* Generous invisible hit sphere for effortless clicking */}
      <mesh visible={false}>
        <sphereGeometry args={[0.64, 8, 8]} />
        <meshBasicMaterial />
      </mesh>

      {/* Outer rose-gold hairline bevel frame */}
      <mesh>
        <boxGeometry args={[0.48, 0.33, 0.022]} />
        <meshStandardMaterial
          color={found ? '#b59d8d' : '#f2c6b6'}
          emissive={found ? '#2c1e16' : '#f5b99e'}
          emissiveIntensity={found ? 0.12 : 0.38}
          metalness={0.55}
          roughness={0.32}
        />
      </mesh>

      {/* Cream linen envelope body */}
      <mesh position={[0, 0, 0.004]}>
        <boxGeometry args={[0.46, 0.31, 0.024]} />
        <meshStandardMaterial
          color={found ? '#dfd2c0' : '#fffaf2'}
          emissive={found ? '#3d2a1c' : '#ffe6c7'}
          emissiveIntensity={found ? 0.14 : 0.52}
          roughness={0.62}
        />
      </mesh>

      {/* Satin ribbon cross-band */}
      <mesh position={[0, 0, 0.017]}>
        <boxGeometry args={[0.465, 0.024, 0.006]} />
        <meshStandardMaterial
          color={found ? '#a87d8b' : '#e67895'}
          emissive={found ? '#361f27' : '#d65277'}
          emissiveIntensity={found ? 0.1 : 0.35}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0, 0.017]}>
        <boxGeometry args={[0.024, 0.314, 0.006]} />
        <meshStandardMaterial
          color={found ? '#a87d8b' : '#e67895'}
          emissive={found ? '#361f27' : '#d65277'}
          emissiveIntensity={found ? 0.1 : 0.35}
          roughness={0.35}
        />
      </mesh>

      {/* Folded envelope flap */}
      <mesh position={[0, 0.068, 0.02]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.24, 0.18, 3]} />
        <meshStandardMaterial
          color={found ? '#d2c2ae' : '#f9ecdc'}
          emissive={found ? '#2f2116' : '#ffe0ba'}
          emissiveIntensity={found ? 0.08 : 0.4}
          roughness={0.65}
        />
      </mesh>

      {/* Scalloped crimson wax seal */}
      <mesh position={[0, -0.006, 0.028]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.056, 0.062, 0.016, 18]} />
        <meshStandardMaterial
          color={found ? '#9e6f7f' : '#cc3358'}
          emissive={found ? '#361a24' : '#f2577c'}
          emissiveIntensity={found ? 0.2 : 0.72}
          roughness={0.28}
        />
      </mesh>

      {/* Embossed golden heart stamp on the wax seal */}
      <mesh position={[0, -0.006, 0.038]} geometry={heartGeo}>
        <meshBasicMaterial color={found ? '#e6d3c1' : '#ffe8b8'} />
      </mesh>

      {/* Tiny orbiting golden firefly specks around unread letters */}
      {!found && (
        <group ref={sparkRef}>
          {[0, 1, 2, 3].map((idx) => {
            const ang = (idx / 4) * Math.PI * 2
            const r = 0.36
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * r, Math.sin(ang * 2) * 0.12, Math.sin(ang) * r]}
              >
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshBasicMaterial
                  color="#ffebb8"
                  transparent
                  opacity={0.9}
                />
              </mesh>
            )
          })}
        </group>
      )}

      {/* Soft ethereal lantern halo */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.36, 16, 12]} />
        <meshBasicMaterial
          color={found ? '#e5d5bc' : '#ffe4be'}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

export default function HiddenLetters() {
  const foundIds = useValley((state) => state.foundIds)
  const skippedIds = useValley((state) => state.skippedIds)
  const scrolled = useValley((state) => state.scrolled)
  const discoverLetter = useValley((state) => state.discoverLetter)
  const markSkipped = useValley((state) => state.markSkipped)
  const nodes = useMemo(() => LETTER_NODES, [])

  // Silently notice when she walks meaningfully past an unopened letter so the story adapts
  useFrame(() => {
    for (const node of nodes) {
      if (scrolled > node.t + 0.065 && !foundIds.includes(node.id) && !skippedIds.includes(node.id)) {
        markSkipped(node.id)
      }
    }
  })

  return (
    <group name="hidden-letters">
      {nodes.map((node) => (
        <LetterEnvelope
          key={node.id}
          node={node}
          found={foundIds.includes(node.id)}
          onOpen={discoverLetter}
        />
      ))}
    </group>
  )
}
