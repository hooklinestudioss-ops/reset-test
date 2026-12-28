/* Content that makes the plan fit different people: struggles, food needs, meat-free meals. */
(function (root) {
  const D = root.PlanData || require('./data.js');

  /* Each struggle: an if-then plan, steps for the hard moment, and tasks we can suggest. [title, when, days, area] */
  const STRUGGLES = {
    wake: { name: 'Waking up on time', icon: 'sun', when: 'my alarm goes off', then: 'I put both feet on the floor before I touch my phone', now: ['Sit up. That is the whole first step.', 'Open the curtains or turn on a light.', 'Drink some water, then stand in the bathroom.'], tasks: [['Put your phone across the room', 'bed-15', 'all', 'sleep']] },
    focus: { name: 'Staying focused', icon: 'target', when: 'I keep putting something off', then: 'I work on it for just 5 minutes', now: ['Pick one thing. Say it out loud.', 'Put your phone in another room.', 'Do 5 minutes. You can stop after that.'], tasks: [['Do the hardest thing first', 'start+60', 'busy', 'work']] },
    time: { name: 'Running late', icon: 'clock', when: 'I have somewhere to be', then: 'I start getting ready 15 minutes earlier than I think I need', now: ['Stop what you are doing. It can wait.', 'Grab keys, phone, wallet and bag.', 'Leave. Tell them now if you will be late.'], tasks: [['Set out tomorrow\u2019s things', 'bed-60', 'all', 'home']] },
    tidy: { name: 'Keeping my space clean', icon: 'home', when: 'the mess feels too big', then: 'I clear one surface', now: ['Grab a bag and collect only trash.', 'Then only dishes.', 'Then clear one surface and stop.'], tasks: [['Tidy up for 10 minutes', 'bed-90', 'all', 'home']] },
    sleep: { name: 'Sleeping better', icon: 'moon', when: 'I can\u2019t fall asleep', then: 'I get up and do something quiet until I feel sleepy', now: ['Put the screen down and dim the lights.', 'Breathe in for 4 and out for 6, ten times.', 'Still awake after 20 minutes? Read somewhere else, then come back.'], tasks: [['Screens off, lights low', 'bed-45', 'all', 'sleep']] },
    stress: { name: 'Stress and worry', icon: 'leaf', when: 'my thoughts start racing', then: 'I write them down and pick one I can act on', now: ['Breathe with the circle for one minute.', 'Name 5 things you can see and 3 you can hear.', 'Write the worry down. Is there one small thing you can do today?'], tasks: [['Take 5 quiet minutes', '15:30', 'all', 'mind']] },
    phone: { name: 'Too much screen time', icon: 'phone', when: 'I catch myself scrolling', then: 'I put the phone down and stand up', now: ['Close the app you are in.', 'Put your phone in another room for 10 minutes.', 'Do something with your hands: dishes, drawing, a walk.'], tasks: [['Phone-free hour', '19:00', 'all', 'mind']] },
    lonely: { name: 'Feeling alone', icon: 'people', when: 'I want to pull away from people', then: 'I send one short message', now: ['Think of one person who is easy to talk to.', 'Send "Hey, how is your week going?"', 'Go somewhere with people in it, even if you don\u2019t talk.'], tasks: [['Message someone you like', '17:30', 'all', 'mind']] },
    money: { name: 'Spending too much', icon: 'wallet', when: 'I want to buy something I didn\u2019t plan for', then: 'I wait until tomorrow to decide', now: ['Take it out of the cart, or put it back.', 'Write down what it is and what it costs.', 'Look at that note again tomorrow.'], tasks: [['Check what you spent today', '20:00', 'all', 'work']] },
    fit: { name: 'Getting in shape', icon: 'gym', when: 'I don\u2019t feel like training', then: 'I put my shoes on and do the warm-up only', now: ['Put your shoes on.', 'Do the 5 minute warm-up.', 'Now decide. A short workout still counts.'], tasks: [] },
    eat: { name: 'Eating better', icon: 'meal', when: 'I am hungry and tempted to skip a meal', then: 'I eat something simple with protein', now: ['Drink a glass of water.', 'Eat something easy now: eggs, yogurt, beans or a sandwich.', 'Pick the next meal while you are not hungry.'], tasks: [] },
    quit: { name: 'Quitting or cutting back', icon: 'shield', when: 'a craving hits', then: 'I leave the room and wait 10 minutes', now: ['Move away from it. Change rooms or go outside.', 'Drink water, then eat something small.', 'Walk until the timer ends.', 'Decide after the timer, not before.'], tasks: [] }
  };
  const QUITS = { vape: 'Vaping or smoking', alcohol: 'Alcohol', weed: 'Cannabis', gambling: 'Gambling', porn: 'Porn', sugar: 'Sugar', games: 'Gaming', other: 'Something else' };
  const TRIGGERS = ['Bored', 'Stressed', 'Tired', 'With friends', 'Alone', 'Habit'];
  const STAGES = [
    { from: 0, name: 'Days 1 to 3', title: 'The first stretch', text: 'Urges are often strongest early on. Keep today simple and tell one person what you are doing.' },
    { from: 3, name: 'Days 4 to 7', title: 'New habits', text: 'It can still feel rough. Sleep, regular food, water and walks all help.' },
    { from: 7, name: 'Weeks 2 and 3', title: 'Finding a rhythm', text: 'Many people find it gets easier around here, though everyone is different. Plan ahead for the places and people that make it hard.' },
    { from: 21, name: 'Week 4 and on', title: 'Building your life', text: 'Put your energy into people, movement and things you enjoy. An urge can still show up, and you know what to do.' }
  ];
  const IDEAS = { body: ['Stretch for 5 minutes', 'Go for a walk', 'Take my vitamins'], mind: ['Read 10 pages', 'Write in my journal', 'Practice a skill'], home: ['Do the dishes', 'Do laundry', 'Water the plants'], work: ['Study for 30 minutes', 'Check my email', 'Plan tomorrow'] };

  /* Food needs. Tags are cautious: if an ingredient often contains it, it counts. */
  const AVOID = { meat: 'Meat', fish: 'Fish', shellfish: 'Shellfish', dairy: 'Dairy', egg: 'Eggs', gluten: 'Gluten', nuts: 'Nuts and peanuts', soy: 'Soy', sesame: 'Sesame' };
  const T = {
    meat: ['Chicken breast', 'Cooked chicken', 'Ground beef', 'Sliced turkey', 'Beef jerky', 'Chicken sausage', 'Chicken thighs', 'Ground turkey', 'Sliced roast beef', 'Steak', 'Turkey bacon', 'Turkey meatballs', 'Canned soup'],
    fish: ['Canned tuna', 'Salmon', 'White fish', 'Caesar dressing'],
    shellfish: ['Shrimp'],
    dairy: ['Butter', 'Cheese', 'Milk', 'Yogurt', 'Greek yogurt', 'Cottage cheese', 'String cheese', 'Chocolate milk', 'Caesar dressing', 'Pesto', 'Pancake mix', 'Turkey meatballs', 'Canned soup', 'Curry sauce', 'English muffins', 'Burger buns', 'Sub rolls', 'Granola'],
    egg: ['Eggs', 'Mayonnaise', 'Caesar dressing', 'Pancake mix', 'Turkey meatballs', 'Canned soup', 'Burger buns', 'Sub rolls'],
    gluten: ['Bread', 'Burger buns', 'Crackers', 'Granola', 'Oats', 'Pancake mix', 'Pasta', 'Pizza dough', 'Tortillas', 'Bagels', 'English muffins', 'Pita bread', 'Sub rolls', 'Soy sauce', 'Teriyaki sauce', 'Beef jerky', 'Turkey meatballs', 'Canned soup', 'Canned lentil soup', 'Taco seasoning', 'Chili seasoning', 'BBQ sauce', 'Curry sauce', 'Chicken sausage'],
    nuts: ['Almonds', 'Peanut butter', 'Trail mix', 'Granola', 'Pesto', 'Curry sauce', 'Coconut milk'],
    soy: ['Tofu', 'Frozen edamame', 'Soy sauce', 'Teriyaki sauce', 'Beef jerky', 'Canned tuna', 'Canned soup', 'Mayonnaise', 'Bread', 'Burger buns', 'Sub rolls', 'Caesar dressing', 'Turkey meatballs', 'Curry sauce'],
    sesame: ['Hummus', 'Burger buns', 'Bagels', 'Teriyaki sauce', 'Sub rolls', 'Pita bread', 'Crackers']
  };
  const tagsOf = m => Object.keys(AVOID).filter(t => m.need.some(n => T[t].includes(n)));

  const meal = (name, note, protein, need, steps) => ({ name, note, need, steps, protein });
  const VEG = {
    breakfast: [
      meal('Tofu scramble and potatoes', '20 min', 20, ['Tofu', 'Potatoes', 'Spinach', 'Bell peppers', 'Olive oil'], ['Fry small potato cubes in oil for 12 minutes.', 'Crumble in the tofu with the peppers.', 'Stir in the spinach at the end.']),
      meal('Black bean breakfast bowl', '10 min', 15, ['Canned beans', 'Avocados', 'Salsa', 'Rice'], ['Warm the beans and rice.', 'Top with sliced avocado and salsa.']),
      meal('Banana and berry bowl', '3 min', 3, ['Bananas', 'Berries', 'Honey'], ['Slice the banana into a bowl.', 'Add berries and a little honey.'])],
    lunch: [
      meal('Chickpea salad bowl', '10 min, packs easily', 16, ['Canned chickpeas', 'Salad mix', 'Cucumbers', 'Tomatoes', 'Olive oil', 'Lemons'], ['Rinse the chickpeas.', 'Toss with the vegetables, oil and lemon.']),
      meal('Black bean burrito bowl', '15 min', 18, ['Canned beans', 'Rice', 'Corn', 'Avocados', 'Salsa'], ['Warm the beans and rice.', 'Add corn, avocado and salsa.']),
      meal('Veggie hummus pita', '5 min, packs easily', 14, ['Pita bread', 'Hummus', 'Cucumbers', 'Lettuce', 'Tomatoes'], ['Spread hummus inside the pita.', 'Fill it with the vegetables.']),
      meal('Lentil soup and toast', '10 min', 18, ['Canned lentil soup', 'Bread', 'Carrots'], ['Simmer sliced carrots in the soup until soft.', 'Serve with toast.']),
      meal('Tofu rice bowl', '20 min', 24, ['Tofu', 'Rice', 'Cucumbers', 'Frozen edamame', 'Soy sauce'], ['Fry tofu cubes until golden.', 'Warm the edamame.', 'Serve on rice with cucumber and soy sauce.']),
      meal('Bean and corn wrap', '8 min, packs easily', 15, ['Tortillas', 'Canned beans', 'Corn', 'Avocados', 'Salsa'], ['Mash the avocado on a tortilla.', 'Add beans, corn and salsa, then roll it up.']),
      meal('Loaded sweet potato', '10 min in the microwave', 14, ['Sweet potatoes', 'Canned beans', 'Corn', 'Salsa'], ['Prick the potato and microwave until soft, about 8 minutes.', 'Split it and fill with warm beans, corn and salsa.'])],
    dinner: [
      meal('Three bean chili', '30 min', 20, ['Canned beans', 'Canned chickpeas', 'Tomato sauce', 'Bell peppers', 'Onions'], ['Fry the onions and peppers.', 'Add the beans, chickpeas and sauce.', 'Simmer for 20 minutes.']),
      meal('Tofu stir-fry', '20 min', 24, ['Tofu', 'Broccoli', 'Bell peppers', 'Carrots', 'Rice', 'Soy sauce'], ['Fry tofu cubes until golden, then set aside.', 'Fry the vegetables fast.', 'Add the tofu and soy sauce. Serve on rice.']),
      meal('Chickpea curry', '25 min', 17, ['Canned chickpeas', 'Coconut milk', 'Curry powder', 'Spinach', 'Rice'], ['Warm the curry powder in a pan for 30 seconds.', 'Add the coconut milk and chickpeas. Simmer for 15 minutes.', 'Stir in spinach and serve with rice.']),
      meal('Black bean tacos', '15 min', 17, ['Canned beans', 'Tortillas', 'Lettuce', 'Avocados', 'Salsa'], ['Warm the beans and tortillas.', 'Fill with beans, lettuce, avocado and salsa.']),
      meal('Spinach tomato pasta', '20 min', 15, ['Pasta', 'Spinach', 'Tomatoes', 'Garlic', 'Olive oil', 'Canned chickpeas'], ['Boil the pasta.', 'Fry garlic and tomatoes in oil until soft.', 'Toss it all with spinach and chickpeas.']),
      meal('Bean stuffed peppers', '40 min', 16, ['Bell peppers', 'Canned beans', 'Rice', 'Corn', 'Tomato sauce'], ['Mix cooked rice, beans, corn and sauce.', 'Fill halved peppers.', 'Bake at 375\u00b0F for 25 minutes.']),
      meal('Sweet potato and bean bowl', '35 min', 16, ['Sweet potatoes', 'Canned beans', 'Avocados', 'Rice', 'Lemons'], ['Roast sweet potato wedges at 425\u00b0F for 30 minutes.', 'Serve on rice with beans, avocado and lemon.'])],
    snack: [
      meal('Fruit bowl', '5 min', 2, ['Apples', 'Berries', 'Bananas'], ['Chop the fruit and share it out.']),
      meal('Crispy chickpeas', '30 min, keeps for days', 8, ['Canned chickpeas', 'Olive oil', 'Salt and pepper'], ['Dry the chickpeas and toss with oil and salt.', 'Roast at 400\u00b0F for 25 minutes.']),
      meal('Carrots and cucumber sticks', 'Fits in your bag', 2, ['Carrots', 'Cucumbers'], ['Cut them into sticks and pack a bag.'])]
  };
  D.MEALS.lunch = D.MEALS.lunch.filter(m => m.name !== 'School lunch: protein and a side'); /* its ingredients can't be known */
  for (const k of Object.keys(VEG)) { const a = D.MEALS[k], b = VEG[k], step = Math.floor(a.length / b.length); b.forEach((m, i) => a.splice(Math.min(a.length, i * (step + 1) + 2), 0, m)); }
  const put = (aisle, names) => { D.AISLES[aisle] = [...new Set([...D.AISLES[aisle], ...names])].sort(); };
  D.AISLES['Meat, fish, eggs and tofu'] = D.AISLES['Meat, fish and eggs']; delete D.AISLES['Meat, fish and eggs'];
  put('Meat, fish, eggs and tofu', ['Tofu']); put('Cupboard', ['Canned chickpeas', 'Coconut milk', 'Curry powder']);
  Object.assign(D.AMOUNTS, { Tofu: [.5, 'block', 'blocks'], 'Canned chickpeas': [.5, 'can', 'cans'], 'Coconut milk': [.5, 'can', 'cans'], 'Curry powder': [.05, 'jar', 'jars'] });
  if (D.DETAIL) for (const slot of Object.values(D.MEALS)) for (const m of slot) if (D.DETAIL[m.name]) m.steps = D.DETAIL[m.name];
  Object.assign(D, { STRUGGLES, QUITS, TRIGGERS, STAGES, IDEAS, AVOID, tagsOf });
})(typeof window !== 'undefined' ? window : globalThis);
