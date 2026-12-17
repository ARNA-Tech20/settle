// Settle — the exercise library.
// Every step has its own length and a breathing/movement cue that drives the orb.

export type Cue = 'inhale' | 'exhale' | 'hold' | 'move' | 'rest';
export type Step = { text: string; seconds: number; cue: Cue };

export type Category = 'calm' | 'release' | 'ground' | 'energize' | 'sleep';
export type Area = 'face' | 'neck' | 'shoulders' | 'chest' | 'upperBack' | 'lowerBack' | 'hips' | 'legs' | 'whole';
export type Position = 'sitting' | 'standing' | 'lying' | 'any';

export type Exercise = {
  id: string;
  title: string;
  tagline: string;
  category: Category;
  areas: Area[];
  position: Position;
  pro: boolean;
  why: string;
  care?: string;
  steps: Step[];
};

export const CATEGORY_LABEL: Record<Category, string> = {
  calm: 'Calm',
  release: 'Release',
  ground: 'Ground',
  energize: 'Wake up',
  sleep: 'Sleep',
};

export const AREA_LABEL: Record<Area, string> = {
  face: 'Jaw & face',
  neck: 'Neck',
  shoulders: 'Shoulders',
  chest: 'Chest & breath',
  upperBack: 'Upper back',
  lowerBack: 'Lower back',
  hips: 'Hips',
  legs: 'Legs & feet',
  whole: 'Whole body',
};

export const POSITION_LABEL: Record<Position, string> = {
  sitting: 'Sitting',
  standing: 'Standing',
  lying: 'Lying down',
  any: 'Any position',
};

const s = (text: string, seconds: number, cue: Cue): Step => ({ text, seconds, cue });

/** Repeats a block of steps n times, adding "Round x of n" to the first step of each round. */
function rounds(n: number, block: Step[]): Step[] {
  const out: Step[] = [];
  for (let i = 1; i <= n; i++) {
    block.forEach((st, j) => out.push(j === 0 && n > 1 ? { ...st, text: `${st.text}  ·  ${i} of ${n}` } : st));
  }
  return out;
}

export const EXERCISES: Exercise[] = [
  {
    id: 'double-sigh',
    title: 'Double-inhale sigh',
    tagline: 'Two breaths in, one long breath out',
    category: 'calm',
    areas: ['chest', 'whole'],
    position: 'any',
    pro: false,
    why: 'A long, unhurried exhale is one of the simplest ways to slow down. The second short inhale fills the lungs fully before you let it all go.',
    steps: [
      s('Let your shoulders drop and rest your hands anywhere comfortable.', 8, 'rest'),
      ...rounds(5, [
        s('Breathe in through your nose', 3, 'inhale'),
        s('Sip in a little more air on top', 1.5, 'inhale'),
        s('Sigh it out slowly through your mouth', 6, 'exhale'),
      ]),
      s('Breathe normally. Notice how your chest feels now.', 10, 'rest'),
    ],
  },
  {
    id: 'voo-hum',
    title: 'Voo breath',
    tagline: 'A low hum you feel in your belly',
    category: 'calm',
    areas: ['chest'],
    position: 'sitting',
    pro: false,
    why: 'A deep, low "voo" sound on the out-breath lengthens the exhale and lets you feel vibration through the chest and belly, which many people find settling.',
    care: 'Keep the sound soft. If you feel light-headed, return to normal breathing.',
    steps: [
      s('Sit with your feet flat. Rest one hand on your belly.', 8, 'rest'),
      ...rounds(5, [
        s('Breathe in gently through your nose', 4, 'inhale'),
        s('Exhale with a low "voooo" — like a distant foghorn', 8, 'exhale'),
        s('Pause and let the breath come back on its own', 4, 'rest'),
      ]),
      s('Sit for a moment and feel the after-buzz in your body.', 10, 'rest'),
    ],
  },
  {
    id: 'butterfly-hug',
    title: 'Butterfly hug',
    tagline: 'Slow, alternating taps across the chest',
    category: 'calm',
    areas: ['chest', 'shoulders'],
    position: 'any',
    pro: false,
    why: 'Crossing your arms and tapping left, right, left, right gives your attention something steady and kind to follow.',
    steps: [
      s('Cross your arms over your chest, fingertips resting below your collarbones.', 8, 'rest'),
      s('Tap left, then right — slowly, like a heartbeat at rest', 20, 'move'),
      s('Keep tapping and breathe out a little longer than you breathe in', 20, 'move'),
      s('Let the taps get slower and lighter', 15, 'move'),
      s('Stop. Leave your hands where they are and feel the warmth.', 12, 'rest'),
    ],
  },
  {
    id: 'orienting',
    title: 'Look around the room',
    tagline: 'Let your eyes and neck explore',
    category: 'ground',
    areas: ['neck', 'whole'],
    position: 'sitting',
    pro: false,
    why: 'Slowly turning your head and letting your eyes land on things around you reminds your body where it is, right now.',
    steps: [
      s('Sit comfortably. Let your eyes soften.', 6, 'rest'),
      s('Slowly turn your head to the right. Let your eyes land on something.', 12, 'move'),
      s('Notice its colour and shape. Take your time.', 8, 'rest'),
      s('Slowly turn your head to the left. Find something else.', 12, 'move'),
      s('Notice its colour and shape.', 8, 'rest'),
      s('Look up a little, then down a little, slowly', 12, 'move'),
      s('Find one thing in the room that is pleasant to look at. Stay with it.', 15, 'rest'),
    ],
  },
  {
    id: 'grounded-feet',
    title: 'Grounded feet',
    tagline: 'Press, release, feel the floor',
    category: 'ground',
    areas: ['legs'],
    position: 'sitting',
    pro: false,
    why: 'Gently pressing your feet into the floor and then letting go brings your attention down and out of a busy head.',
    steps: [
      s('Sit with both feet flat on the floor, hip-width apart.', 6, 'rest'),
      ...rounds(4, [
        s('Press both feet into the floor, about half your strength', 5, 'hold'),
        s('Slowly let the pressure go', 5, 'exhale'),
        s('Feel the floor holding your feet', 5, 'rest'),
      ]),
      s('Rock gently from heels to toes a few times', 12, 'move'),
      s('Be still. Notice your legs and feet.', 10, 'rest'),
    ],
  },
  {
    id: 'shoulder-melt',
    title: 'Shoulder melt',
    tagline: 'Lift, squeeze, then release slower than you think',
    category: 'release',
    areas: ['shoulders', 'neck'],
    position: 'sitting',
    pro: false,
    why: 'Tightening a muscle on purpose and then releasing it very slowly helps you feel the difference between holding and letting go. The slow release is the important part.',
    care: 'Use gentle effort — about a third of your strength. Never push into pain.',
    steps: [
      s('Sit tall but relaxed. Arms heavy by your sides.', 6, 'rest'),
      ...rounds(3, [
        s('Breathe in and slowly lift your shoulders toward your ears', 4, 'inhale'),
        s('Gently squeeze them up', 3, 'hold'),
        s('Lower them as slowly as you can — take the whole count', 8, 'exhale'),
        s('Rest completely. Let your arms be heavy.', 6, 'rest'),
      ]),
      s('Notice the space between your ears and your shoulders.', 10, 'rest'),
    ],
  },
  {
    id: 'neck-ease',
    title: 'Neck ease',
    tagline: 'Small, slow tilts with the breath',
    category: 'release',
    areas: ['neck'],
    position: 'sitting',
    pro: false,
    why: 'Small, slow movements let the neck soften without forcing a stretch.',
    care: 'Move only in a comfortable range. Skip this if you have a neck injury unless your doctor or physio has said it is fine.',
    steps: [
      s('Sit tall. Let your chin drop very slightly.', 6, 'rest'),
      ...rounds(3, [
        s('Exhale and tilt your right ear toward your right shoulder', 5, 'exhale'),
        s('Breathe in and bring your head back to centre', 4, 'inhale'),
        s('Exhale and tilt your left ear toward your left shoulder', 5, 'exhale'),
        s('Breathe in and come back to centre', 4, 'inhale'),
      ]),
      s('Slowly nod "yes", very small, a few times', 10, 'move'),
      s('Be still and notice your neck.', 8, 'rest'),
    ],
  },
  {
    id: 'jaw-soften',
    title: 'Jaw soften',
    tagline: 'Unclench, massage, yawn',
    category: 'release',
    areas: ['face'],
    position: 'any',
    pro: false,
    why: 'Many of us hold tension in the jaw without noticing. Releasing it often softens the face, neck and shoulders too.',
    steps: [
      s('Let your teeth part slightly. Rest your tongue on the floor of your mouth.', 8, 'rest'),
      s('Place your fingertips on the muscles just in front of your ears', 5, 'rest'),
      s('Make slow, small circles with your fingertips', 20, 'move'),
      s('Open your mouth slowly, as wide as is comfortable', 4, 'inhale'),
      s('Close it slowly, lips together, teeth apart', 4, 'exhale'),
      s('Let a big, lazy yawn happen — stretch into it', 10, 'move'),
      s('Rest. Notice your jaw, cheeks and eyes.', 10, 'rest'),
    ],
  },
  {
    id: 'arch-flatten',
    title: 'Arch and flatten',
    tagline: 'A slow back release lying down',
    category: 'release',
    areas: ['lowerBack', 'hips'],
    position: 'lying',
    pro: true,
    why: 'This classic somatic movement gently contracts and then slowly releases the muscles along the lower back and belly.',
    care: 'Keep the movement small and smooth. Stop if you feel pain.',
    steps: [
      s('Lie on your back, knees bent, feet flat on the floor.', 10, 'rest'),
      ...rounds(4, [
        s('Breathe in and gently arch your lower back off the floor', 4, 'inhale'),
        s('Exhale and slowly flatten your back into the floor', 6, 'exhale'),
        s('Let everything go. Rest.', 5, 'rest'),
      ]),
      s('Lie still and feel your back resting on the floor.', 12, 'rest'),
    ],
  },
  {
    id: 'pelvic-clock',
    title: 'Pelvic clock',
    tagline: 'Gentle circles for the hips',
    category: 'release',
    areas: ['hips', 'lowerBack'],
    position: 'lying',
    pro: true,
    why: 'Imagine a clock face on your belly. Rolling your pelvis slowly around it wakes up small muscles that often stay stuck.',
    care: 'Small circles are enough. Never force the movement.',
    steps: [
      s('Lie on your back, knees bent, feet flat.', 8, 'rest'),
      s('Tilt your pelvis toward 12 o\'clock (belly button) and back to 6 (tailbone)', 15, 'move'),
      s('Now roll toward 3 o\'clock and 9 o\'clock — side to side', 15, 'move'),
      s('Slowly draw a full circle, clockwise', 20, 'move'),
      s('Now circle the other way', 20, 'move'),
      s('Rest. Notice your hips and lower back.', 12, 'rest'),
    ],
  },
  {
    id: 'knee-sway',
    title: 'Knee sway',
    tagline: 'Let the knees drop side to side',
    category: 'release',
    areas: ['hips', 'lowerBack'],
    position: 'lying',
    pro: true,
    why: 'A gentle, rhythmic twist lets the hips and lower back loosen without effort.',
    steps: [
      s('Lie on your back, knees bent, feet a little wider than your hips.', 8, 'rest'),
      ...rounds(4, [
        s('Exhale and let both knees fall slowly to the right', 5, 'exhale'),
        s('Breathe in and bring them back up', 4, 'inhale'),
        s('Exhale and let them fall slowly to the left', 5, 'exhale'),
        s('Breathe in and bring them back up', 4, 'inhale'),
      ]),
      s('Rest with your knees together.', 10, 'rest'),
    ],
  },
  {
    id: 'seated-wave',
    title: 'Seated wave',
    tagline: 'Round and open the spine',
    category: 'release',
    areas: ['upperBack', 'lowerBack'],
    position: 'sitting',
    pro: true,
    why: 'Slowly rounding and opening the spine moves every part of the back, which is welcome after long hours at a desk.',
    steps: [
      s('Sit near the front of your chair, hands on your knees.', 6, 'rest'),
      ...rounds(5, [
        s('Breathe in, lift your chest and look slightly up', 4, 'inhale'),
        s('Breathe out, round your back and let your head drop', 5, 'exhale'),
      ]),
      s('Sit tall and still. Feel your back.', 10, 'rest'),
    ],
  },
  {
    id: 'side-reach',
    title: 'Side reach',
    tagline: 'Open the sides of the body',
    category: 'release',
    areas: ['upperBack', 'hips'],
    position: 'sitting',
    pro: true,
    why: 'Reaching to one side lengthens the muscles along the ribs and waist that tighten when we sit or hold our breath.',
    steps: [
      s('Sit tall with both feet on the floor.', 6, 'rest'),
      ...rounds(3, [
        s('Breathe in and reach your right arm up', 4, 'inhale'),
        s('Exhale and lean gently to the left', 6, 'exhale'),
        s('Come back up and lower the arm', 4, 'rest'),
        s('Breathe in and reach your left arm up', 4, 'inhale'),
        s('Exhale and lean gently to the right', 6, 'exhale'),
        s('Come back up and lower the arm', 4, 'rest'),
      ]),
      s('Rest. Notice your ribs moving as you breathe.', 10, 'rest'),
    ],
  },
  {
    id: 'shake-out',
    title: 'Shake it out',
    tagline: 'Loose, bouncy shaking, then stillness',
    category: 'energize',
    areas: ['whole', 'legs'],
    position: 'standing',
    pro: true,
    why: 'Animals shake after a stressful moment. Loose shaking followed by stillness can help you reset when you feel wound up.',
    care: 'Keep your knees soft and stay steady on your feet.',
    steps: [
      s('Stand with your feet hip-width apart, knees soft.', 6, 'rest'),
      s('Shake your hands loosely, like flicking off water', 15, 'move'),
      s('Let the shake spread to your arms and shoulders', 15, 'move'),
      s('Bounce gently through your knees and let your whole body jiggle', 25, 'move'),
      s('Slow down… slower…', 8, 'move'),
      s('Stop. Stand still and feel the tingling.', 15, 'rest'),
    ],
  },
  {
    id: 'wake-tap',
    title: 'Wake-up tapping',
    tagline: 'Light taps from shoulders to feet',
    category: 'energize',
    areas: ['whole'],
    position: 'standing',
    pro: false,
    why: 'Light tapping over the body wakes up the skin and muscles and brings attention back into your body.',
    steps: [
      s('Stand or sit tall. Make loose fists or use open palms.', 6, 'rest'),
      s('Tap down the outside of your left arm and up the inside', 12, 'move'),
      s('Now the right arm', 12, 'move'),
      s('Tap across your upper chest and shoulders', 10, 'move'),
      s('Tap down the front and sides of your legs', 15, 'move'),
      s('Brush your hands down your body from head to feet', 8, 'move'),
      s('Be still. Notice where you feel awake.', 10, 'rest'),
    ],
  },
  {
    id: 'eye-palming',
    title: 'Eye palming',
    tagline: 'Warm, dark rest for tired eyes',
    category: 'calm',
    areas: ['face'],
    position: 'sitting',
    pro: true,
    why: 'Resting warm palms over closed eyes gives eyes that stare at screens a short, dark break.',
    steps: [
      s('Rub your palms together quickly until they feel warm', 10, 'move'),
      s('Cup them gently over your closed eyes — no pressure on the eyeballs', 5, 'rest'),
      ...rounds(4, [
        s('Breathe in slowly', 4, 'inhale'),
        s('Breathe out and let your eyes sink back', 6, 'exhale'),
      ]),
      s('Lower your hands. Open your eyes slowly.', 8, 'rest'),
    ],
  },
  {
    id: 'hand-on-heart',
    title: 'Hand on heart',
    tagline: 'Feel your own breathing',
    category: 'calm',
    areas: ['chest'],
    position: 'any',
    pro: true,
    why: 'One hand on the chest and one on the belly lets you feel your breath move, and kind, warm contact often feels settling.',
    steps: [
      s('Place one hand on your chest and one on your belly.', 8, 'rest'),
      ...rounds(5, [
        s('Breathe in. Feel the belly hand rise first', 4, 'inhale'),
        s('Breathe out a little longer than you breathed in', 6, 'exhale'),
      ]),
      s('Keep your hands there and breathe however feels natural.', 15, 'rest'),
    ],
  },
  {
    id: 'long-exhale',
    title: '4–6 breathing',
    tagline: 'In for 4, out for 6',
    category: 'sleep',
    areas: ['chest', 'whole'],
    position: 'any',
    pro: false,
    why: 'Breathing out for longer than you breathe in is a simple, steady rhythm for winding down.',
    steps: [
      s('Get comfortable. Close your eyes if you like.', 8, 'rest'),
      ...rounds(8, [
        s('Breathe in through your nose', 4, 'inhale'),
        s('Breathe out slowly', 6, 'exhale'),
      ]),
      s('Let your breath find its own rhythm.', 12, 'rest'),
    ],
  },
  {
    id: 'gentle-rock',
    title: 'Gentle rocking',
    tagline: 'A slow sway, side to side',
    category: 'sleep',
    areas: ['whole'],
    position: 'sitting',
    pro: true,
    why: 'Slow, rhythmic rocking is something we use to soothe babies — it can soothe adults too.',
    steps: [
      s('Sit comfortably. Let your hands rest in your lap.', 6, 'rest'),
      s('Sway slowly to the right and to the left', 25, 'move'),
      s('Make the sway smaller and slower', 20, 'move'),
      s('Smaller still, until you are almost still', 15, 'move'),
      s('Be still. Notice the quiet.', 12, 'rest'),
    ],
  },
  {
    id: 'constructive-rest',
    title: 'Constructive rest',
    tagline: 'Lie down and let the floor take your weight',
    category: 'sleep',
    areas: ['lowerBack', 'hips', 'whole'],
    position: 'lying',
    pro: true,
    why: 'Lying with knees bent and resting together lets the back, hips and legs fully let go without needing to hold anything up.',
    steps: [
      s('Lie on your back. Feet flat and wide, knees resting against each other.', 12, 'rest'),
      s('Rest your hands on your belly or by your sides.', 8, 'rest'),
      s('Let your head grow heavy', 20, 'exhale'),
      s('Let your shoulders spread wide on the floor', 20, 'exhale'),
      s('Let your back and hips sink', 20, 'exhale'),
      s('Let your legs rest on each other — nothing to hold', 20, 'exhale'),
      s('Stay here, breathing easily.', 30, 'rest'),
    ],
  },
  {
    id: 'body-scan',
    title: 'Body scan',
    tagline: 'Travel slowly from head to toe',
    category: 'sleep',
    areas: ['whole'],
    position: 'lying',
    pro: true,
    why: 'Moving your attention slowly through the body helps you notice — and often soften — tension you did not know was there.',
    steps: [
      s('Lie or sit comfortably and close your eyes.', 10, 'rest'),
      s('Notice your forehead, eyes and jaw. Let them soften.', 15, 'exhale'),
      s('Notice your neck and shoulders. Let them get heavier.', 15, 'exhale'),
      s('Notice your arms and hands. Let them rest.', 15, 'exhale'),
      s('Notice your chest and belly rising and falling.', 15, 'rest'),
      s('Notice your back and hips. Let them be supported.', 15, 'exhale'),
      s('Notice your legs and feet. Let them be heavy.', 15, 'exhale'),
      s('Feel your whole body at once, breathing.', 20, 'rest'),
    ],
  },
];

export const byId = (id: string) => EXERCISES.find((e) => e.id === id);

export const exerciseSeconds = (e: Exercise) => e.steps.reduce((t, st) => t + st.seconds, 0);

export const minutesLabel = (seconds: number) => {
  if (seconds < 105) return `${Math.max(30, Math.round(seconds / 10) * 10)} sec`;
  return `${Math.round(seconds / 60)} min`;
};

export type Routine = {
  id: string;
  title: string;
  blurb: string;
  when: string;
  tone: 'clay' | 'sage' | 'dusk' | 'sun';
  exerciseIds: string[];
};

export const ROUTINES: Routine[] = [
  {
    id: 'stress-reset',
    title: 'Stress reset',
    blurb: 'For when your chest feels tight and your mind is racing.',
    when: 'Anytime',
    tone: 'clay',
    exerciseIds: ['double-sigh', 'grounded-feet', 'butterfly-hug', 'orienting'],
  },
  {
    id: 'desk-release',
    title: 'Desk release',
    blurb: 'Neck, shoulders, jaw and eyes — without leaving your chair.',
    when: 'Midday',
    tone: 'sage',
    exerciseIds: ['shoulder-melt', 'neck-ease', 'jaw-soften', 'seated-wave', 'eye-palming'],
  },
  {
    id: 'morning-wake',
    title: 'Gentle wake-up',
    blurb: 'Loosen up and arrive in your body before the day begins.',
    when: 'Morning',
    tone: 'sun',
    exerciseIds: ['wake-tap', 'side-reach', 'shoulder-melt', 'shake-out'],
  },
  {
    id: 'back-ease',
    title: 'Lower back ease',
    blurb: 'Slow floor movements for a stiff lower back and hips.',
    when: 'Evening',
    tone: 'sage',
    exerciseIds: ['arch-flatten', 'pelvic-clock', 'knee-sway', 'constructive-rest'],
  },
  {
    id: 'wind-down',
    title: 'Wind down for sleep',
    blurb: 'Slow everything down before bed.',
    when: 'Bedtime',
    tone: 'dusk',
    exerciseIds: ['long-exhale', 'gentle-rock', 'body-scan'],
  },
];

export const routineById = (id: string) => ROUTINES.find((r) => r.id === id);

/** Exercises that work on any of the given areas, best matches first. */
export function suggestFor(areas: Area[]): Exercise[] {
  if (areas.length === 0) return EXERCISES.filter((e) => e.category === 'calm').slice(0, 3);
  const score = (e: Exercise) => e.areas.filter((a) => areas.includes(a)).length;
  return EXERCISES.filter((e) => score(e) > 0).sort((a, b) => score(b) - score(a) || exerciseSeconds(a) - exerciseSeconds(b));
}
