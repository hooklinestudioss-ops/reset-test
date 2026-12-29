/* Exercises to pick from, and ready-made weeks built out of them. */
(function (root) {
  'use strict';
  const D = root.PlanData, LIB = {};
  const PART = { legs: 'chair-squat bridge bag-deadlift rev-lunge step-up wall-sit goblet leg-curl leg-press db-rdl split-squat', push: 'incline-push knee-push db-bench db-press chest-press', pull: 'bag-row superman cable-row pulldown chest-row back-ext', core: 'plank deadbug side-plank carry' };
  const part = id => Object.keys(PART).find(p => PART[p].split(' ').includes(id));
  for (const [place, l] of Object.entries(D.WORKOUTS)) for (const w of l) for (const x of w.items) { if (!LIB[x.id]) LIB[x.id] = { ...x, part: part(x.id), place: [] }; if (!LIB[x.id].place.includes(place)) LIB[x.id].place.push(place); }
  const add = (part, place, id, name, reps, unit, how, tip) => { LIB[id] = { id, name, sets: 3, reps, unit, how, tip, part, place }; }, H = ['home'], G = ['gym'], B = ['home', 'gym'];
  add('push', B, 'push-up', 'Push-up', 8, 'reps', ['Hands under your shoulders, body straight.', 'Lower your chest to the floor and push up.'], 'Drop to your knees when your form slips.');
  add('push', B, 'close-push', 'Close push-up', 8, 'reps', ['Start a push-up with your hands closer together.', 'Keep your elbows by your sides as you lower.'], 'This one works the back of your arms. Knees are fine.');
  add('push', B, 'pike-push', 'Pike push-up', 6, 'reps', ['Make an upside-down V with your hips high.', 'Bend your elbows and lower your head toward the floor.'], 'The photo shows the start. Go only as low as you can control.');
  add('pull', H, 'bag-curl', 'Backpack curl', 12, 'reps', ['Hold a loaded backpack by the top handle.', 'Curl it to your chest, then lower it slowly.'], 'Keep your elbows still. The photo shows a dumbbell; a backpack moves the same way.');
  add('legs', B, 'calf-raise', 'Calf raise', 15, 'reps', ['Stand tall and hold a wall for balance.', 'Rise onto your toes, pause, then lower slowly.'], 'Try one leg at a time when it feels easy.');
  add('legs', B, 'squat', 'Bodyweight squat', 12, 'reps', ['Stand with your feet shoulder width.', 'Sit down and back, then stand up tall.'], 'Keep your heels flat on the floor.');
  add('core', B, 'climber', 'Mountain climbers', 30, 'seconds', ['Start at the top of a push-up.', 'Bring one knee toward your chest, then switch.'], 'Slow is fine. Keep your hips low.');
  add('core', B, 'bird-dog', 'Bird dog', 8, 'each side', ['Start on your hands and knees.', 'Reach one arm and the opposite leg out, then switch.'], 'Move slowly and keep your back flat.');
  add('push', G, 'incline-db', 'Incline dumbbell press', 10, 'reps', ['Set the bench to a low slope.', 'Lower the dumbbells to your upper chest, then press.'], 'Stop with two reps left in the tank.');
  add('push', G, 'side-raise', 'Side raise', 12, 'reps', ['Hold light dumbbells at your sides.', 'Lift your arms out to shoulder height, then lower.'], 'Go lighter than you think.');
  add('push', G, 'pushdown', 'Triceps pushdown', 12, 'reps', ['Face the cable with your elbows at your sides.', 'Push the handle down until your arms are straight.'], 'Only your forearms move.');
  add('pull', G, 'db-curl', 'Dumbbell curl', 12, 'reps', ['Stand with a dumbbell in each hand.', 'Curl up, pause, then lower slowly.'], 'No swinging.');
  add('pull', G, 'face-pull', 'Face pull', 12, 'reps', ['Set a rope at face height.', 'Pull it toward your eyes with your elbows high.'], 'Keep it light and slow.');
  const p = (title, home, gym) => ({ title, home: home.split(' '), gym: gym.split(' ') });
  const upper = p('Upper body', 'push-up bag-row pike-push superman bag-curl', 'db-bench cable-row db-press pulldown db-curl');
  D.LIB = LIB;
  D.SPLITS = {
    full: { name: 'Full body', about: 'Everything each time. Best if you\u2019re starting.', days: [1, 3, 5] },
    ul: { name: 'Upper and lower', about: 'Two days for each half.', days: [1, 2, 4, 5], plans: [upper, p('Lower body', 'chair-squat rev-lunge bridge bag-deadlift calf-raise', 'goblet db-rdl leg-press leg-curl calf-raise')] },
    ppl: { name: 'Push, pull, legs', about: 'One kind of movement a day.', days: [1, 3, 5], plans: [p('Push', 'push-up pike-push incline-push close-push', 'db-bench db-press incline-db side-raise pushdown'), p('Pull', 'bag-row superman bag-curl bag-deadlift', 'pulldown cable-row chest-row db-curl face-pull'), p('Legs', 'chair-squat rev-lunge bridge wall-sit calf-raise', 'goblet leg-press db-rdl leg-curl calf-raise')] },
    upper: { name: 'Upper body focus', about: 'Two upper days, one for legs.', days: [1, 3, 5], plans: [p('Chest and back', 'push-up bag-row knee-push superman plank', 'db-bench cable-row chest-press pulldown plank'), p('Legs', 'chair-squat rev-lunge bridge calf-raise', 'goblet leg-press db-rdl calf-raise'), p('Shoulders and arms', 'pike-push bag-curl close-push bag-row side-plank', 'db-press side-raise db-curl pushdown carry')] },
    lower: { name: 'Lower body focus', about: 'Two leg days, one upper.', days: [1, 3, 5], plans: [p('Legs and glutes', 'chair-squat bridge rev-lunge calf-raise', 'goblet db-rdl leg-press calf-raise'), upper, p('Legs and core', 'step-up bag-deadlift wall-sit side-plank deadbug', 'split-squat leg-curl back-ext plank deadbug')] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
