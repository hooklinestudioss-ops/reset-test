/* Calories, food styles, all-animal meals and a quick list of everyday foods. Numbers are rough, for one serving. */
(function (root) {
  'use strict';
  const D = root.PlanData;
  const K = {
    breakfast: 'Greek yogurt parfait:380|Cottage cheese and fruit bowl:290|Tofu scramble and potatoes:390|Scrambled eggs on toast:460|Turkey bacon and egg muffin:400|Steak and eggs:560|Overnight oats:360|Bean and egg burrito:520|Almond yogurt oatmeal:470|Yogurt, granola and fruit:380|Black bean breakfast bowl:440|Chicken sausage and eggs:480|Spinach egg muffins:310|Peanut butter banana toast:530|Cottage cheese pancakes:380|Avocado toast with two eggs:450|Egg and cheese wrap:450|Turkey breakfast tacos:440|Banana and berry bowl:200|Egg and cheese bagel:500|Pancakes with fruit:460|Peanut butter smoothie:480|Breakfast potato skillet:490|Cheese omelette and toast:500',
    lunch: 'Chicken burrito bowl:620|Turkey and hummus pita:430|Chickpea salad bowl:420|Chicken Caesar wrap:560|Chicken sandwich and an apple:480|School lunch\u003a protein and a side:600|Steak rice bowl:620|Black bean burrito bowl:560|Tuna melt:560|Turkey sandwich and lentil soup:520|Turkey and cheese wrap:440|Veggie hummus pita:360|Chicken pesto pasta:680|Egg salad sandwich:520|Greek chicken salad:460|Lentil soup and toast:380|Roast beef sandwich:480|Shrimp rice bowl:480|Chicken quesadilla:590|Tofu rice bowl:520|Pasta salad with chicken:560|Turkey burger:520|Chicken noodles:560|Bean and corn wrap:480|Beef and bean burrito:680|Tuna sandwich and yogurt:530|BBQ chicken wrap:560|Loaded sweet potato:400|Cobb salad:560|Turkey club:500|Quesadilla with beans:520|Salmon rice bowl:640|Meatball sub:660|Chicken and bean soup:400|Chicken rice bowl:520',
    dinner: 'Beef chili:560|Steak, potatoes and green beans:650|Three bean chili:430|Chicken fajitas:560|Chicken, rice and broccoli:560|Turkey meatballs and pasta:680|Lemon chicken and sweet potato:500|Tofu stir-fry:480|Shrimp fried rice:540|Spaghetti with meat sauce:680|Beef and broccoli:580|BBQ chicken and corn:520|Chickpea curry:620|Baked fish tacos:480|Beef or turkey tacos:600|Chicken curry and rice:640|Turkey stuffed peppers:520|Black bean tacos:470|Teriyaki salmon bowl:660|Baked salmon and potatoes:600|Chicken parmesan:720|Beef noodle stir-fry:640|Spinach tomato pasta:520|Chicken kebabs and pita:560|Homemade pizza and salad:700|Meatloaf and mashed potatoes:680|Garlic shrimp pasta:580|Bean stuffed peppers:420|Turkey taco bowl:580|Burgers and oven fries:760|Roast chicken and carrots:620|Cheeseburger bowl:620|Sweet potato and bean bowl:520|White fish, rice and spinach:430|Chicken vegetable stir-fry:520',
    snack: 'String cheese and almonds:250|Hard-boiled eggs:155|Fruit bowl:150|Cottage cheese and berries:150|Apple and peanut butter:280|Beef jerky and an apple:190|Edamame:190|Crispy chickpeas:200|Yogurt and a banana:220|Hummus and carrots:180|Turkey and cheese roll-ups:170|Greek yogurt and honey:180|Carrots and cucumber sticks:50|Cheese and crackers:240|Tuna and crackers:240|Chocolate milk and a banana:300|Trail mix:280'
  };
  for (const [slot, text] of Object.entries(K)) for (const x of text.split('|')) { const i = x.lastIndexOf(':'), m = D.MEALS[slot].find(q => q.name === x.slice(0, i)); if (m) m.kcal = +x.slice(i + 1); }
  const EASY = { 'Banana smoothie': 250, 'Plain toast with honey': 140, 'Yogurt and a banana': 220, 'Soup and crackers': 200, 'Chicken noodle soup': 230, 'One egg on toast': 180, 'A few crackers': 80, Applesauce: 80 };
  for (const l of Object.values(D.EASY)) for (const m of l) m.kcal = EASY[m.name];

  const m = (name, note, protein, kcal, need, steps) => ({ name, note, protein, kcal, need, steps, ...(/^(Burger patties|Tuna and|Buttered shrimp|Roast beef|Turkey burger|Turkey bacon|Cottage cheese|White fish|Cheesy beef|Turkey and cheese|String cheese)/.test(name) ? { pic: false } : {}) }), SP = 'Salt and pepper';
  D.CARNIVORE = {
    breakfast: [
      m('Steak and three eggs', '15 min', 52, 620, ['Steak', 'Eggs', 'Butter', SP], ['Salt the steak and cook it in butter, 3 to 4 minutes a side.', 'Let it rest while you fry 3 eggs in the same pan.']),
      m('Cheese omelette', '10 min', 32, 460, ['Eggs', 'Cheese', 'Butter'], ['Whisk 3 eggs and pour into a hot buttered pan.', 'Add the cheese, fold and serve.']),
      m('Ground beef and eggs', '15 min', 46, 610, ['Ground beef', 'Eggs', SP], ['Brown the beef until no pink is left.', 'Crack in 2 eggs and stir until set.']),
      m('Turkey bacon and eggs', '12 min', 33, 400, ['Turkey bacon', 'Eggs', 'Butter'], ['Cook the bacon until crisp.', 'Fry 3 eggs in a little butter.']),
      m('Salmon and scrambled eggs', '15 min', 42, 500, ['Salmon', 'Eggs', 'Butter'], ['Cook the salmon until it flakes, about 4 minutes a side.', 'Scramble 2 eggs in butter and serve together.']),
      m('Chicken thighs and eggs', '30 min', 48, 580, ['Chicken thighs', 'Eggs', SP], ['Cook the thighs until they reach 165\u00b0F inside.', 'Fry 2 eggs in the same pan.']),
      m('Cottage cheese and eggs', '10 min', 36, 370, ['Cottage cheese', 'Eggs', SP], ['Scramble 3 eggs on low heat.', 'Stir in the cottage cheese at the end.'])],
    lunch: [
      m('Burger patties with cheese', '15 min', 50, 680, ['Ground beef', 'Cheese', SP], ['Shape two patties and salt them.', 'Cook until they reach 160\u00b0F inside, then melt cheese on top.']),
      m('Chicken and cheese plate', '5 min', 48, 480, ['Cooked chicken', 'Cheese'], ['Slice the chicken and cheese.', 'Eat it cold or warm it for a minute.']),
      m('Tuna and eggs', '12 min', 42, 380, ['Canned tuna', 'Eggs', SP], ['Boil 2 eggs for 10 minutes.', 'Mash them with the drained tuna.']),
      m('Buttered shrimp', '10 min', 40, 330, ['Shrimp', 'Butter', SP], ['Melt butter in a hot pan.', 'Cook the shrimp 2 minutes a side, until pink.']),
      m('Roast beef and cheese rolls', '5 min', 40, 420, ['Sliced roast beef', 'Cheese'], ['Lay cheese on each slice of beef.', 'Roll them up.']),
      m('Turkey burger patties', '15 min', 46, 480, ['Ground turkey', 'Eggs', SP], ['Mix the turkey with one egg and shape two patties.', 'Cook until they reach 165\u00b0F inside.']),
      m('Leftover steak and eggs', '8 min', 48, 560, ['Steak', 'Eggs', 'Butter'], ['Slice the steak and warm it in butter.', 'Add 2 fried eggs.'])],
    dinner: [
      m('Butter steak', '15 min', 54, 680, ['Steak', 'Butter', SP], ['Salt the steak and get the pan very hot.', 'Cook 3 to 4 minutes a side, then rest it in butter.']),
      m('Crispy chicken thighs', '35 min', 50, 620, ['Chicken thighs', 'Butter', SP], ['Dry and salt the thighs.', 'Roast at 425\u00b0F until they reach 165\u00b0F inside, about 30 minutes.']),
      m('Salmon in butter', '15 min', 42, 540, ['Salmon', 'Butter', SP], ['Cook skin side down for 5 minutes.', 'Flip, add butter and cook 3 more minutes.']),
      m('Cheesy beef skillet', '20 min', 52, 700, ['Ground beef', 'Cheese', 'Eggs', SP], ['Brown the beef until no pink is left.', 'Add one egg and the cheese, then cover until melted.']),
      m('Surf and turf', '20 min', 62, 690, ['Steak', 'Shrimp', 'Butter', SP], ['Cook the steak and let it rest.', 'Cook the shrimp in butter until pink.']),
      m('White fish in butter', '15 min', 42, 380, ['White fish', 'Butter', SP], ['Salt the fish and heat the butter.', 'Cook 3 to 4 minutes a side, until it flakes.']),
      m('Chicken breast with cheese', '25 min', 58, 540, ['Chicken breast', 'Cheese', 'Butter', SP], ['Cook the chicken in butter until it reaches 165\u00b0F inside.', 'Melt the cheese on top.'])],
    snack: [
      m('Hard-boiled eggs', '12 min', 12, 155, ['Eggs', SP], ['Boil 2 eggs for 10 minutes.', 'Cool, peel and add salt.']),
      m('String cheese', 'No cooking', 14, 160, ['String cheese'], ['Grab two sticks.']),
      m('Turkey and cheese roll-ups', 'No cooking', 18, 170, ['Sliced turkey', 'Cheese'], ['Lay cheese on the turkey and roll it up.']),
      m('Plain Greek yogurt', 'No cooking', 20, 150, ['Greek yogurt'], ['Have one cup, plain.'])]
  };
  D.STYLES = {
    any: { name: 'Anything', about: 'A mix of everything.' }, protein: { name: 'High protein', about: 'The meals with the most protein.' },
    vegetarian: { name: 'Vegetarian', about: 'No meat, fish or seafood.', no: ['meat', 'fish', 'shellfish'] }, pescatarian: { name: 'Pescatarian', about: 'Fish and seafood, no meat.', no: ['meat'] },
    carnivore: { name: 'Carnivore', about: 'Meat, fish, eggs and dairy only.' }
  };
  D.GOALS = { none: 'No goal', lose: 'Lose weight', maintain: 'Stay the same', gain: 'Gain weight' };
  D.FOODS = 'Apple:95:0|Banana:105:1|Orange:65:1|Grapes, 1 cup:105:1|Strawberries, 1 cup:50:1|Avocado, half:120:1|Boiled egg:78:6|Fried egg:90:6|Slice of bread:90:3|Bagel:270:10|Butter, 1 tbsp:100:0|Peanut butter, 1 tbsp:95:4|Oatmeal, 1 cup:160:6|Cereal with milk:220:7|Milk, 1 cup:120:8|Greek yogurt, 1 cup:150:20|String cheese:80:7|Slice of cheese:100:6|Rice, 1 cup:205:4|Pasta, 1 cup:200:7|Baked potato:160:4|French fries, medium:350:4|Chicken breast, 4 oz:185:35|Chicken nuggets, 6:280:15|Fried chicken leg:220:17|Steak, 6 oz:420:42|Ground beef, 4 oz:290:28|Bacon, 2 slices:90:6|Salmon, 5 oz:290:31|Tuna, 1 can:120:26|Shrimp, 4 oz:110:23|Beans, 1 cup:230:15|Salad with dressing:180:3|Hamburger:350:17|Cheeseburger:400:21|Hot dog:290:11|Slice of pizza:285:12|Taco:210:9|Burrito:650:27|Instant ramen:380:8|Mac and cheese, 1 cup:350:13|Sandwich:400:20|Soup, 1 cup:120:6|Protein shake:160:25|Protein bar:210:20|Granola bar:140:3|Chips, small bag:160:2|Popcorn, 3 cups:110:3|Almonds, a handful:165:6|Trail mix, a handful:170:5|Cookie:150:2|Chocolate bar:220:3|Ice cream, 1 cup:270:5|Donut:260:4|Soda, 1 can:150:0|Orange juice, 1 cup:110:2|Coffee with milk:40:2|Latte:150:9|Sports drink:140:0'.split('|').map(x => { const [name, kcal, protein] = x.split(':'); return { name, kcal: +kcal, protein: +protein }; });
})(typeof window !== 'undefined' ? window : globalThis);
