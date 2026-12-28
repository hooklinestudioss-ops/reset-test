/* Plan content: workouts, meals, recovery guidance. No personal details live in this file. */
(function (root) {
  const ex = (id, name, sets, reps, unit, how, tip) => ({ id, name, sets, reps, unit, how, tip });

  const WORKOUTS = {
    home: [
      { id: 'A', title: 'Full body: squats', items: [
        ex('chair-squat', 'Squat to a chair', 3, 10, 'reps', ['Stand in front of a chair, feet shoulder width.', 'Sit back until you touch it, then stand up.'], 'Keep your heels flat on the floor.'),
        ex('incline-push', 'Desk push-up', 3, 8, 'reps', ['Put your hands on a sturdy desk or counter.', 'Lower your chest to the edge, then push away.'], 'Too hard? Use a wall. Too easy? Use the floor.'),
        ex('bridge', 'Glute bridge', 3, 12, 'reps', ['Lie on your back with your knees bent.', 'Lift your hips and hold one second at the top.'], 'Push through your heels.'),
        ex('bag-row', 'Backpack row', 3, 10, 'each side', ['Load a backpack and lean one hand on a chair.', 'Pull the bag to your hip, then lower it slowly.'], 'Keep your back flat.'),
        ex('plank', 'Plank', 3, 20, 'seconds', ['Rest on your forearms and toes.', 'Hold a straight line from head to heels.'], 'Drop to your knees if your back sags.') ] },
      { id: 'B', title: 'Full body: back and hips', items: [
        ex('rev-lunge', 'Reverse lunge', 3, 8, 'each side', ['Step one foot back and lower your knee.', 'Push through the front foot to stand.'], 'Hold a wall if you wobble.'),
        ex('knee-push', 'Knee push-up', 3, 8, 'reps', ['Start on your hands and knees, body straight.', 'Lower your chest to the floor and push up.'], 'Keep your elbows angled back.'),
        ex('bag-deadlift', 'Backpack deadlift', 3, 10, 'reps', ['Hold a loaded backpack in front of your legs.', 'Push your hips back, then stand tall.'], 'The bag stays close to your legs.'),
        ex('superman', 'Superman', 3, 10, 'reps', ['Lie face down with your arms out.', 'Lift your arms and legs, pause, then lower.'], 'Look at the floor to keep your neck relaxed.'),
        ex('deadbug', 'Dead bug', 3, 8, 'each side', ['Lie on your back, arms up, knees bent.', 'Lower the opposite arm and leg, then switch.'], 'Press your lower back into the floor.') ] },
      { id: 'C', title: 'Full body: one leg at a time', items: [
        ex('step-up', 'Step-up', 3, 10, 'each side', ['Put one foot on a sturdy step.', 'Stand up tall on it, then step down slowly.'], 'Use the bottom stair if you have no step.'),
        ex('incline-push', 'Desk push-up', 3, 10, 'reps', ['Put your hands on a sturdy desk or counter.', 'Lower your chest to the edge, then push away.'], 'Try for two more reps than last time.'),
        ex('bag-row', 'Backpack row', 3, 12, 'each side', ['Load a backpack and lean one hand on a chair.', 'Pull the bag to your hip, then lower it slowly.'], 'Add a book if it feels easy.'),
        ex('wall-sit', 'Wall sit', 3, 30, 'seconds', ['Slide down a wall until your knees bend 90 degrees.', 'Hold with your back flat on the wall.'], 'Sit higher if it hurts your knees.'),
        ex('side-plank', 'Side plank', 3, 15, 'seconds each side', ['Lie on your side, propped on one forearm.', 'Lift your hips and hold.'], 'Bend your knees to make it easier.') ] }
    ],
    gym: [
      { id: 'A', title: 'Full body: squats', items: [
        ex('goblet', 'Goblet squat', 3, 10, 'reps', ['Hold one dumbbell at your chest.', 'Sit down between your hips, then stand.'], 'Start light and keep your heels down.'),
        ex('db-bench', 'Dumbbell bench press', 3, 10, 'reps', ['Lie on a bench with a dumbbell in each hand.', 'Lower to your chest, then press up.'], 'Stop with two reps left in the tank.'),
        ex('cable-row', 'Seated cable row', 3, 10, 'reps', ['Sit tall and hold the handle.', 'Pull to your stomach and squeeze your back.'], 'Avoid leaning back.'),
        ex('leg-curl', 'Leg curl machine', 3, 12, 'reps', ['Set the pad just above your heels.', 'Curl in, then return slowly.'], 'Ask staff to show you the settings.'),
        ex('plank', 'Plank', 3, 20, 'seconds', ['Rest on your forearms and toes.', 'Hold a straight line from head to heels.'], 'Drop to your knees if your back sags.') ] },
      { id: 'B', title: 'Full body: back and hips', items: [
        ex('leg-press', 'Leg press', 3, 10, 'reps', ['Feet shoulder width on the plate.', 'Lower until your knees bend 90 degrees, then press.'], 'Never lock your knees hard.'),
        ex('pulldown', 'Lat pulldown', 3, 10, 'reps', ['Grip just wider than your shoulders.', 'Pull the bar to your upper chest.'], 'Lead with your elbows.'),
        ex('db-press', 'Seated shoulder press', 3, 8, 'reps', ['Hold dumbbells at shoulder height.', 'Press overhead, then lower slowly.'], 'Keep your ribs down.'),
        ex('db-rdl', 'Dumbbell Romanian deadlift', 3, 10, 'reps', ['Hold dumbbells in front of your legs.', 'Push your hips back, then stand tall.'], 'Keep your back flat and go light.'),
        ex('deadbug', 'Dead bug', 3, 8, 'each side', ['Lie on your back, arms up, knees bent.', 'Lower the opposite arm and leg, then switch.'], 'Press your lower back into the floor.') ] },
      { id: 'C', title: 'Full body: one leg at a time', items: [
        ex('split-squat', 'Dumbbell split squat', 3, 8, 'each side', ['Stand in a long step, dumbbells at your sides.', 'Lower straight down, then stand.'], 'Skip the weight until it feels steady.'),
        ex('chest-press', 'Chest press machine', 3, 10, 'reps', ['Set the handles level with your chest.', 'Press out, then return slowly.'], 'Keep your shoulders back.'),
        ex('chest-row', 'Chest-supported row', 3, 10, 'reps', ['Lean your chest on the pad.', 'Pull your elbows back and squeeze.'], 'No swinging.'),
        ex('back-ext', 'Back extension', 3, 10, 'reps', ['Hinge forward over the pad.', 'Rise until your body is straight.'], 'Stop at straight, not past it.'),
        ex('carry', 'Farmer carry', 3, 30, 'seconds', ['Hold a heavy dumbbell in each hand.', 'Walk tall with small steps.'], 'Set the weights down with control.') ] }
    ]
  };

  const meal = (name, note, need, steps, protein) => ({ name, note, need, steps, protein });
  const CLASSIC = {
    breakfast: [
      meal('Scrambled eggs on toast', '10 min', ['Eggs', 'Bread', 'Butter', 'Bananas', 'Salt and pepper'], ['Whisk 2 or 3 eggs with a pinch of salt.', 'Cook on low heat, stirring, about 3 minutes.', 'Serve on buttered toast with a banana.'], 20),
      meal('Overnight oats', 'Made the night before', ['Oats', 'Milk', 'Yogurt', 'Berries', 'Honey'], ['Mix half a cup of oats, half a cup of milk and two spoons of yogurt.', 'Leave it in the fridge overnight.', 'Top with berries and honey.'], 16),
      meal('Yogurt, granola and fruit', '3 min', ['Yogurt', 'Granola', 'Berries'], ['Fill a bowl with yogurt.', 'Add granola and berries.'], 16),
      meal('Peanut butter banana toast', '5 min', ['Bread', 'Peanut butter', 'Bananas', 'Milk'], ['Toast two slices of bread.', 'Spread peanut butter and add sliced banana.', 'Have a glass of milk with it.'], 18),
      meal('Egg and cheese wrap', '8 min, eat on the way', ['Eggs', 'Tortillas', 'Cheese'], ['Scramble 2 eggs.', 'Roll them in a warm tortilla with cheese.', 'Wrap in foil if you need to leave.'], 22),
      meal('Pancakes with fruit', '20 min', ['Pancake mix', 'Milk', 'Eggs', 'Berries'], ['Mix the batter as the packet says.', 'Cook until bubbles form, then flip.', 'Top with berries.'], 14),
      meal('Cheese omelette and toast', '12 min', ['Eggs', 'Cheese', 'Bread', 'Tomatoes'], ['Whisk 3 eggs and pour into a hot pan.', 'Add cheese and tomato, then fold.', 'Serve with toast.'], 27)
    ],
    lunch: [
      meal('Chicken sandwich and an apple', 'Packs easily, or buy at school', ['Bread', 'Cooked chicken', 'Lettuce', 'Apples'], ['Layer chicken and lettuce on bread.', 'Pack it with an apple and water.'], 32),
      meal('Turkey and cheese wrap', 'Packs easily', ['Tortillas', 'Sliced turkey', 'Cheese', 'Lettuce'], ['Layer turkey, cheese and lettuce.', 'Roll it tight and cut in half.'], 28),
      meal('School lunch: protein and a side', 'Nothing to pack', ['Apples'], ['Pick the main with chicken, beef, beans or eggs.', 'Add a fruit or vegetable side.', 'Drink water with it.'], 25),
      meal('Pasta salad with chicken', 'Good for leftovers', ['Pasta', 'Cooked chicken', 'Tomatoes', 'Cheese'], ['Boil the pasta and let it cool.', 'Mix with chicken, tomato and cheese.'], 32),
      meal('Tuna sandwich and yogurt', 'Packs easily', ['Bread', 'Canned tuna', 'Mayonnaise', 'Yogurt'], ['Mix the tuna with a little mayonnaise.', 'Spread on bread and pack a yogurt.'], 34),
      meal('Quesadilla with beans', '10 min', ['Tortillas', 'Cheese', 'Canned beans', 'Salsa'], ['Fill a tortilla with cheese and beans.', 'Toast in a pan for 2 minutes a side.', 'Dip in salsa.'], 20),
      meal('Chicken rice bowl', '15 min', ['Rice', 'Cooked chicken', 'Frozen vegetables', 'Soy sauce'], ['Cook rice and heat the vegetables.', 'Top with chicken and a little soy sauce.'], 36)
    ],
    dinner: [
      meal('Chicken, rice and broccoli', '30 min', ['Chicken breast', 'Rice', 'Broccoli', 'Olive oil', 'Salt and pepper'], ['Season the chicken and cook until it reaches 165°F inside.', 'Cook the rice.', 'Steam the broccoli for 5 minutes.'], 42),
      meal('Spaghetti with meat sauce', '30 min', ['Pasta', 'Ground beef', 'Tomato sauce', 'Salad mix'], ['Brown the beef until no pink is left.', 'Add the sauce and simmer 10 minutes.', 'Serve on pasta with salad.'], 36),
      meal('Beef or turkey tacos', '20 min', ['Tortillas', 'Ground beef', 'Taco seasoning', 'Lettuce', 'Cheese', 'Salsa'], ['Brown the meat with taco seasoning.', 'Fill tortillas and add the toppings.'], 32),
      meal('Baked salmon and potatoes', '35 min', ['Salmon', 'Potatoes', 'Green beans', 'Olive oil'], ['Roast diced potatoes at 425°F for 15 minutes.', 'Add the salmon and beans for 12 to 15 more.'], 36),
      meal('Homemade pizza and salad', '20 min', ['Pizza dough', 'Tomato sauce', 'Cheese', 'Salad mix'], ['Stretch the dough and add sauce and cheese.', 'Bake at 450°F for about 12 minutes.'], 26),
      meal('Burgers and oven fries', '35 min', ['Ground beef', 'Burger buns', 'Potatoes', 'Lettuce'], ['Bake potato wedges at 425°F for 30 minutes.', 'Cook the patties until they reach 160°F inside.'], 36),
      meal('Chicken vegetable stir-fry', '25 min', ['Chicken breast', 'Frozen vegetables', 'Rice', 'Soy sauce'], ['Cook chicken strips until done.', 'Add vegetables and soy sauce for 5 minutes.', 'Serve over rice.'], 40)
    ],
    snack: [
      meal('Apple and peanut butter', 'After school', ['Apples', 'Peanut butter'], ['Slice the apple and dip it.'], 7),
      meal('Yogurt and a banana', 'After school', ['Yogurt', 'Bananas'], ['Eat them together.'], 9),
      meal('Cheese and crackers', 'After school', ['Cheese', 'Crackers'], ['Cut a few slices of cheese.'], 10),
      meal('Trail mix', 'Fits in your bag', ['Trail mix'], ['Pack a handful for school.'], 7)
    ]
  };
  const PROTEIN = {
    breakfast: [
      meal("Greek yogurt parfait", "5 min", ["Greek yogurt", "Granola", "Berries"], ["Fill a bowl with a big cup of Greek yogurt.", "Top with granola and berries."], 26),
      meal("Cottage cheese and fruit bowl", "3 min", ["Cottage cheese", "Berries", "Honey"], ["Scoop a cup of cottage cheese into a bowl.", "Add berries and a little honey."], 26),
      meal("Turkey bacon and egg muffin", "10 min, eat on the way", ["English muffins", "Eggs", "Turkey bacon", "Cheese"], ["Cook the turkey bacon until crisp.", "Fry 2 eggs in the same pan.", "Stack it all in a toasted muffin with cheese."], 27),
      meal("Steak and eggs", "15 min", ["Steak", "Eggs", "Bread"], ["Sear thin steak 2 to 3 minutes a side, until it reaches 145°F inside.", "Let it rest 3 minutes and slice it.", "Fry 2 eggs and serve with toast."], 38),
      meal("Bean and egg burrito", "10 min, eat on the way", ["Eggs", "Canned beans", "Cheese", "Tortillas", "Salsa"], ["Scramble 2 eggs with a scoop of beans.", "Roll in a warm tortilla with cheese and salsa."], 26),
      meal("Almond yogurt oatmeal", "5 min", ["Oats", "Milk", "Greek yogurt", "Almonds", "Bananas"], ["Cook the oats in milk.", "Stir in a big spoon of Greek yogurt.", "Top with almonds and banana."], 24),
      meal("Chicken sausage and eggs", "12 min", ["Chicken sausage", "Eggs", "Bread"], ["Brown the sausages until they reach 165°F inside.", "Scramble 2 eggs in the same pan.", "Serve with toast."], 32),
      meal("Spinach egg muffins", "25 min, make them the night before", ["Eggs", "Spinach", "Cheese", "Bell peppers"], ["Whisk 3 eggs with chopped spinach, peppers and cheese.", "Pour into a greased muffin tin.", "Bake at 350°F for 18 to 20 minutes."], 24),
      meal("Cottage cheese pancakes", "15 min", ["Cottage cheese", "Eggs", "Oats", "Berries"], ["Blend half a cup of cottage cheese, 2 eggs and half a cup of oats.", "Cook small pancakes on medium heat.", "Top with berries."], 28),
      meal("Avocado toast with two eggs", "10 min", ["Bread", "Avocados", "Eggs", "Salt and pepper"], ["Mash the avocado on toast.", "Fry or boil 2 eggs and put them on top.", "Add salt and pepper."], 22),
      meal("Turkey breakfast tacos", "15 min", ["Ground turkey", "Eggs", "Tortillas", "Salsa"], ["Cook the turkey until it reaches 165°F inside.", "Add 2 eggs and scramble.", "Spoon into tortillas with salsa."], 31),
      meal("Egg and cheese bagel", "10 min, eat on the way", ["Bagels", "Eggs", "Cheese"], ["Toast the bagel.", "Cook 2 eggs and melt cheese on top.", "Close it up."], 27),
      meal("Peanut butter smoothie", "5 min, drink on the way", ["Greek yogurt", "Milk", "Peanut butter", "Bananas"], ["Blend Greek yogurt, milk, a banana and a spoon of peanut butter."], 28),
      meal("Breakfast potato skillet", "20 min", ["Potatoes", "Chicken sausage", "Eggs", "Bell peppers"], ["Fry small potato cubes for 10 minutes.", "Add sliced sausage and peppers.", "Crack in 2 eggs and cover until set."], 30)
    ],
    lunch: [
      meal("Chicken burrito bowl", "15 min", ["Cooked chicken", "Rice", "Canned beans", "Corn", "Salsa"], ["Layer rice, beans, corn and chicken.", "Top with salsa."], 42),
      meal("Turkey and hummus pita", "5 min, packs easily", ["Pita bread", "Sliced turkey", "Hummus", "Cucumbers"], ["Spread hummus inside the pita.", "Fill it with turkey and cucumber."], 30),
      meal("Chicken Caesar wrap", "8 min, packs easily", ["Tortillas", "Cooked chicken", "Lettuce", "Cheese", "Caesar dressing"], ["Toss chicken, lettuce and cheese in dressing.", "Roll it tight in a tortilla."], 36),
      meal("Steak rice bowl", "15 min", ["Steak", "Rice", "Bell peppers", "Soy sauce"], ["Sear the steak to 145°F, rest it 3 minutes and slice.", "Fry the peppers.", "Serve on rice with a little soy sauce."], 40),
      meal("Tuna melt", "10 min", ["Canned tuna", "Bread", "Cheese", "Mayonnaise"], ["Mix the tuna with a little mayonnaise.", "Pile it on bread with cheese.", "Toast in a pan until the cheese melts."], 38),
      meal("Turkey sandwich and lentil soup", "10 min", ["Bread", "Sliced turkey", "Lettuce", "Canned lentil soup"], ["Heat the soup.", "Make a turkey sandwich to go with it."], 34),
      meal("Chicken pesto pasta", "Good for leftovers", ["Pasta", "Cooked chicken", "Pesto", "Tomatoes"], ["Boil the pasta.", "Stir in chicken, pesto and chopped tomato.", "Eat it warm or cold."], 40),
      meal("Egg salad sandwich", "Packs easily", ["Eggs", "Bread", "Mayonnaise", "Lettuce"], ["Boil 3 eggs for 10 minutes, then cool and chop.", "Mix with a little mayonnaise.", "Pile on bread with lettuce."], 24),
      meal("Greek chicken salad", "10 min", ["Salad mix", "Cooked chicken", "Cucumbers", "Tomatoes", "Cheese", "Olive oil"], ["Toss the vegetables with olive oil.", "Top with chicken and cheese."], 38),
      meal("Roast beef sandwich", "Packs easily", ["Bread", "Sliced roast beef", "Cheese", "Lettuce"], ["Stack roast beef, cheese and lettuce on bread.", "Cut in half and pack it."], 34),
      meal("Shrimp rice bowl", "15 min", ["Shrimp", "Rice", "Frozen vegetables", "Soy sauce"], ["Cook the shrimp until pink, about 4 minutes.", "Heat the vegetables.", "Serve on rice with soy sauce."], 34),
      meal("Chicken quesadilla", "10 min", ["Tortillas", "Cooked chicken", "Cheese", "Salsa"], ["Fill a tortilla with chicken and cheese.", "Toast in a pan for 2 minutes a side.", "Dip in salsa."], 38),
      meal("Turkey burger", "20 min", ["Ground turkey", "Burger buns", "Lettuce", "Tomatoes"], ["Shape a patty and season it.", "Cook until it reaches 165°F inside.", "Serve in a bun with lettuce and tomato."], 36),
      meal("Chicken noodles", "15 min", ["Pasta", "Cooked chicken", "Frozen vegetables", "Soy sauce"], ["Boil the noodles.", "Fry the vegetables and chicken.", "Toss together with soy sauce."], 36),
      meal("Beef and bean burrito", "15 min", ["Ground beef", "Canned beans", "Tortillas", "Cheese"], ["Brown the beef until it reaches 160°F inside.", "Add the beans and heat through.", "Roll in a tortilla with cheese."], 36),
      meal("BBQ chicken wrap", "8 min, packs easily", ["Tortillas", "Cooked chicken", "BBQ sauce", "Corn", "Cheese"], ["Mix chicken with BBQ sauce and corn.", "Roll it up with cheese."], 36),
      meal("Cobb salad", "15 min", ["Salad mix", "Cooked chicken", "Eggs", "Turkey bacon", "Avocados"], ["Boil 2 eggs and crisp the turkey bacon.", "Lay everything in rows on the salad."], 40),
      meal("Turkey club", "10 min, packs easily", ["Bread", "Sliced turkey", "Turkey bacon", "Tomatoes", "Lettuce"], ["Crisp the turkey bacon.", "Stack it with turkey, tomato and lettuce on toast."], 34),
      meal("Salmon rice bowl", "20 min", ["Salmon", "Rice", "Cucumbers", "Avocados", "Soy sauce"], ["Bake the salmon at 400°F for 12 minutes, to 145°F inside.", "Flake it over rice.", "Add cucumber, avocado and soy sauce."], 36),
      meal("Meatball sub", "20 min", ["Turkey meatballs", "Sub rolls", "Tomato sauce", "Cheese"], ["Heat the meatballs in tomato sauce to 165°F.", "Spoon into a roll with cheese.", "Toast until the cheese melts."], 36),
      meal("Chicken and bean soup", "20 min, fits in a thermos", ["Cooked chicken", "Canned beans", "Canned soup", "Carrots"], ["Simmer sliced carrots in the soup until soft.", "Add chicken and beans and heat through."], 32)
    ],
    dinner: [
      meal("Beef chili", "35 min", ["Ground beef", "Canned beans", "Tomato sauce", "Chili seasoning", "Bell peppers"], ["Brown the beef until it reaches 160°F inside.", "Add beans, sauce, peppers and seasoning.", "Simmer for 20 minutes."], 42),
      meal("Steak, potatoes and green beans", "35 min", ["Steak", "Potatoes", "Green beans", "Olive oil"], ["Roast potato cubes at 425°F for 30 minutes.", "Sear the steak to 145°F and rest it 3 minutes.", "Steam the green beans."], 45),
      meal("Chicken fajitas", "25 min", ["Chicken breast", "Bell peppers", "Onions", "Tortillas", "Salsa"], ["Cook chicken strips until they reach 165°F.", "Fry the peppers and onions.", "Serve in warm tortillas with salsa."], 42),
      meal("Turkey meatballs and pasta", "25 min", ["Turkey meatballs", "Pasta", "Tomato sauce", "Cheese"], ["Heat the meatballs in the sauce to 165°F.", "Boil the pasta.", "Serve together with cheese."], 42),
      meal("Lemon chicken and sweet potato", "40 min", ["Chicken breast", "Sweet potatoes", "Lemons", "Broccoli"], ["Bake sweet potato wedges at 425°F for 30 minutes.", "Cook the chicken with lemon until it reaches 165°F.", "Steam the broccoli."], 44),
      meal("Shrimp fried rice", "20 min", ["Shrimp", "Rice", "Eggs", "Frozen vegetables", "Soy sauce"], ["Cook the shrimp until pink and set aside.", "Scramble 2 eggs, then add rice and vegetables.", "Stir in the shrimp and soy sauce."], 36),
      meal("Beef and broccoli", "25 min", ["Steak", "Broccoli", "Rice", "Soy sauce"], ["Slice the steak thin and sear it fast.", "Add broccoli, soy sauce and a splash of water.", "Serve over rice."], 42),
      meal("BBQ chicken and corn", "35 min", ["Chicken breast", "BBQ sauce", "Corn", "Salad mix"], ["Bake the chicken at 425°F until it reaches 165°F.", "Brush with BBQ sauce for the last 5 minutes.", "Serve with corn and salad."], 44),
      meal("Baked fish tacos", "25 min", ["White fish", "Tortillas", "Lettuce", "Salsa", "Lemons"], ["Bake the fish at 400°F for 12 minutes, to 145°F inside.", "Flake it into tortillas.", "Add lettuce, salsa and lemon."], 36),
      meal("Chicken curry and rice", "30 min", ["Chicken breast", "Curry sauce", "Rice", "Spinach"], ["Cook chicken pieces until they reach 165°F.", "Simmer in the sauce for 10 minutes.", "Stir in spinach and serve with rice."], 42),
      meal("Turkey stuffed peppers", "45 min", ["Ground turkey", "Bell peppers", "Rice", "Tomato sauce", "Cheese"], ["Cook the turkey to 165°F, then mix with rice and sauce.", "Fill halved peppers and add cheese.", "Bake at 375°F for 25 minutes."], 38),
      meal("Teriyaki salmon bowl", "25 min", ["Salmon", "Teriyaki sauce", "Rice", "Broccoli"], ["Bake the salmon at 400°F for 12 minutes, to 145°F inside.", "Brush with teriyaki sauce.", "Serve on rice with broccoli."], 40),
      meal("Chicken parmesan", "35 min", ["Chicken breast", "Tomato sauce", "Cheese", "Pasta"], ["Bake the chicken at 425°F until it reaches 165°F.", "Add sauce and cheese, then bake 5 more minutes.", "Serve with pasta."], 48),
      meal("Beef noodle stir-fry", "25 min", ["Steak", "Pasta", "Bell peppers", "Carrots", "Soy sauce"], ["Sear thin beef strips fast on high heat.", "Fry the vegetables.", "Toss with cooked noodles and soy sauce."], 40),
      meal("Chicken kebabs and pita", "30 min", ["Chicken breast", "Bell peppers", "Onions", "Pita bread", "Hummus"], ["Thread chicken, peppers and onion on skewers.", "Grill or bake at 425°F until the chicken reaches 165°F.", "Serve with pita and hummus."], 42),
      meal("Meatloaf and mashed potatoes", "60 min", ["Ground beef", "Eggs", "Bread", "Potatoes", "Milk"], ["Mix the beef with an egg and torn bread.", "Bake at 375°F for 45 minutes, to 160°F inside.", "Mash boiled potatoes with milk."], 40),
      meal("Garlic shrimp pasta", "20 min", ["Shrimp", "Pasta", "Garlic", "Olive oil", "Spinach"], ["Boil the pasta.", "Cook shrimp with garlic and oil until pink.", "Toss it all with spinach."], 38),
      meal("Turkey taco bowl", "20 min", ["Ground turkey", "Rice", "Canned beans", "Lettuce", "Taco seasoning"], ["Cook the turkey with seasoning to 165°F.", "Layer rice, beans, turkey and lettuce."], 40),
      meal("Roast chicken and carrots", "45 min", ["Chicken thighs", "Carrots", "Potatoes", "Olive oil"], ["Toss everything with oil and salt.", "Roast at 425°F for 35 to 40 minutes, until the chicken reaches 165°F."], 42),
      meal("Cheeseburger bowl", "25 min", ["Ground beef", "Potatoes", "Lettuce", "Tomatoes", "Cheese"], ["Bake potato cubes at 425°F for 30 minutes.", "Brown the beef until it reaches 160°F inside.", "Pile it all on lettuce with cheese."], 40),
      meal("White fish, rice and spinach", "25 min", ["White fish", "Rice", "Spinach", "Lemons"], ["Bake the fish at 400°F for 12 minutes, to 145°F inside.", "Cook the rice and wilt the spinach.", "Squeeze lemon on top."], 38)
    ],
    snack: [
      meal("String cheese and almonds", "Fits in your bag", ["String cheese", "Almonds"], ["Pack two string cheeses and a handful of almonds."], 13),
      meal("Hard-boiled eggs", "Boil them on Sunday", ["Eggs", "Salt and pepper"], ["Boil 2 eggs for 10 minutes.", "Cool, peel and add salt."], 12),
      meal("Cottage cheese and berries", "After school", ["Cottage cheese", "Berries"], ["Scoop half a cup of cottage cheese and add berries."], 14),
      meal("Beef jerky and an apple", "Fits in your bag", ["Beef jerky", "Apples"], ["Pack a small bag of jerky with an apple."], 12),
      meal("Edamame", "5 min", ["Frozen edamame", "Salt and pepper"], ["Microwave the edamame as the bag says.", "Add a little salt."], 14),
      meal("Hummus and carrots", "After school", ["Hummus", "Carrots"], ["Cut the carrots into sticks and dip."], 8),
      meal("Turkey and cheese roll-ups", "3 min", ["Sliced turkey", "Cheese"], ["Roll slices of turkey around cheese."], 18),
      meal("Greek yogurt and honey", "After school", ["Greek yogurt", "Honey"], ["Stir a spoon of honey into Greek yogurt."], 17),
      meal("Tuna and crackers", "3 min", ["Canned tuna", "Crackers", "Mayonnaise"], ["Mix the tuna with a little mayonnaise.", "Scoop it up with crackers."], 22),
      meal("Chocolate milk and a banana", "Good after a workout", ["Chocolate milk", "Bananas"], ["Pour a glass and grab a banana."], 10)
    ]
  };
  /* The full rotation: the classics spread evenly between the high-protein meals, in whole weeks. */
  const blend = (a, b) => { const n = a.length + b.length, x = [...a], y = [...b]; return [...Array(n)].map((_, i) => Math.floor((i + 1) * a.length / n) > Math.floor(i * a.length / n) ? x.shift() : y.shift()); };
  const MEALS = Object.fromEntries(Object.keys(CLASSIC).map(k => [k, blend(CLASSIC[k], PROTEIN[k])]));
  const HIGH = { breakfast: 24, lunch: 30, dinner: 30, snack: 12 };
  const EASY = {
    breakfast: [meal('Banana smoothie', 'Drink it slowly', ['Bananas', 'Yogurt', 'Milk'], ['Blend one banana, yogurt and milk.'], 12), meal('Plain toast with honey', 'Small and gentle', ['Bread', 'Honey'], ['Toast one slice and add honey.'], 4)],
    lunch: [meal('Yogurt and a banana', 'No cooking', ['Yogurt', 'Bananas'], ['Eat half now and half later if you need to.'], 9), meal('Soup and crackers', 'Warm and light', ['Canned soup', 'Crackers'], ['Heat the soup and sip it slowly.'], 8)],
    dinner: [meal('Chicken noodle soup', 'Warm and light', ['Canned soup', 'Bread'], ['Heat the soup.', 'Have it with a slice of bread.'], 12), meal('One egg on toast', '5 min', ['Eggs', 'Bread'], ['Scramble one egg and put it on toast.'], 10)],
    snack: [meal('A few crackers', 'Every couple of hours', ['Crackers'], ['Small amounts often beats one big meal.'], 2), meal('Applesauce', 'No cooking', ['Applesauce'], ['One small cup.'], 0)]
  };
  const AISLES = {
    'Fruit and vegetables': ['Apples', 'Avocados', 'Bananas', 'Bell peppers', 'Berries', 'Broccoli', 'Carrots', 'Corn', 'Cucumbers', 'Frozen edamame', 'Frozen vegetables', 'Garlic', 'Green beans', 'Lemons', 'Lettuce', 'Onions', 'Potatoes', 'Salad mix', 'Spinach', 'Sweet potatoes', 'Tomatoes'],
    'Meat, fish and eggs': ['Beef jerky', 'Canned tuna', 'Chicken breast', 'Chicken sausage', 'Chicken thighs', 'Cooked chicken', 'Eggs', 'Ground beef', 'Ground turkey', 'Salmon', 'Shrimp', 'Sliced roast beef', 'Sliced turkey', 'Steak', 'Turkey bacon', 'Turkey meatballs', 'White fish'],
    'Dairy': ['Butter', 'Cheese', 'Chocolate milk', 'Cottage cheese', 'Greek yogurt', 'Milk', 'String cheese', 'Yogurt'],
    'Bread and grains': ['Bagels', 'Bread', 'Burger buns', 'Crackers', 'English muffins', 'Granola', 'Oats', 'Pancake mix', 'Pasta', 'Pita bread', 'Pizza dough', 'Rice', 'Sub rolls', 'Tortillas'],
    'Cupboard': ['Almonds', 'Applesauce', 'BBQ sauce', 'Caesar dressing', 'Canned beans', 'Canned lentil soup', 'Canned soup', 'Chili seasoning', 'Curry sauce', 'Honey', 'Hummus', 'Mayonnaise', 'Olive oil', 'Peanut butter', 'Pesto', 'Salsa', 'Salt and pepper', 'Soy sauce', 'Taco seasoning', 'Teriyaki sauce', 'Tomato sauce', 'Trail mix']
  };

  /* Rough amount one person uses each time: [amount, one, many]. Rounded up to something you can buy. */
  const AMOUNTS = {
    Avocados: [.5, '', ''], 'Bell peppers': [1, '', ''], Carrots: [2, '', ''], Corn: [1, 'ear or cup', 'ears or cups'], Cucumbers: [.5, '', ''], Garlic: [.25, 'head', 'heads'], Lemons: [.5, '', ''], Onions: [.5, '', ''], Spinach: [.34, 'bag', 'bags'], 'Sweet potatoes': [1, '', ''], 'Frozen edamame': [.34, 'bag', 'bags'],
    'Beef jerky': [1, 'small bag', 'small bags'], 'Chicken sausage': [2, 'link', 'links'], 'Chicken thighs': [2, '', ''], 'Ground turkey': [.34, 'lb', 'lb'], Shrimp: [6, 'oz', 'oz'], 'Sliced roast beef': [4, 'oz', 'oz'], Steak: [6, 'oz', 'oz'], 'Turkey bacon': [3, 'slice', 'slices'], 'Turkey meatballs': [5, '', ''], 'White fish': [6, 'oz', 'oz'],
    'Chocolate milk': [1, 'cup', 'cups'], 'Cottage cheese': [.75, 'cup', 'cups'], 'Greek yogurt': [1, 'cup', 'cups'], 'String cheese': [2, 'stick', 'sticks'],
    Bagels: [1, '', ''], 'English muffins': [1, '', ''], 'Pita bread': [1, '', ''], 'Sub rolls': [1, '', ''],
    Almonds: [1, 'oz', 'oz'], 'BBQ sauce': [.1, 'bottle', 'bottles'], 'Caesar dressing': [.1, 'bottle', 'bottles'], 'Canned lentil soup': [1, 'can', 'cans'], 'Chili seasoning': [.5, 'packet', 'packets'], 'Curry sauce': [.34, 'jar', 'jars'], Hummus: [.25, 'tub', 'tubs'], Pesto: [.25, 'jar', 'jars'], 'Teriyaki sauce': [.1, 'bottle', 'bottles'],
    Apples: [1, '', ''], Bananas: [1, '', ''], Berries: [.34, 'pack', 'packs'], Broccoli: [.5, 'head', 'heads'], 'Frozen vegetables': [.34, 'bag', 'bags'], 'Green beans': [.5, 'bag', 'bags'], Lettuce: [.25, 'head', 'heads'], Potatoes: [2, '', ''], 'Salad mix': [.5, 'bag', 'bags'], Tomatoes: [1, '', ''],
    'Canned tuna': [1, 'can', 'cans'], 'Chicken breast': [1, '', ''], 'Cooked chicken': [4, 'oz', 'oz'], Eggs: [2.5, '', ''], 'Ground beef': [.34, 'lb', 'lb'], Salmon: [1, 'fillet', 'fillets'], 'Sliced turkey': [4, 'oz', 'oz'],
    Butter: [.1, 'stick', 'sticks'], Cheese: [1.5, 'oz', 'oz'], Milk: [.12, 'half gallon', 'half gallons'], Yogurt: [.75, 'cup', 'cups'],
    Bread: [2, 'slice', 'slices'], 'Burger buns': [1, 'bun', 'buns'], Crackers: [.25, 'box', 'boxes'], Granola: [.25, 'bag', 'bags'], Oats: [.5, 'cup', 'cups'], 'Pancake mix': [.25, 'box', 'boxes'], Pasta: [3, 'oz', 'oz'], 'Pizza dough': [1, 'ball', 'balls'], Rice: [.5, 'cup dry', 'cups dry'], Tortillas: [2, '', ''],
    Applesauce: [1, 'cup', 'cups'], 'Canned beans': [.5, 'can', 'cans'], 'Canned soup': [1, 'can', 'cans'], Honey: [.1, 'bottle', 'bottles'], Mayonnaise: [.1, 'jar', 'jars'], 'Olive oil': [.05, 'bottle', 'bottles'], 'Peanut butter': [.1, 'jar', 'jars'], Salsa: [.2, 'jar', 'jars'], 'Salt and pepper': [.01, 'of each', 'of each'], 'Soy sauce': [.05, 'bottle', 'bottles'], 'Taco seasoning': [.34, 'packet', 'packets'], 'Tomato sauce': [.34, 'jar', 'jars'], 'Trail mix': [.2, 'bag', 'bags']
  };

  const STAGES = [
    { from: 0, name: 'Days 1 to 3', title: 'The adjustment', text: 'Cravings, anxiety, a short temper and a small appetite are common now. Keep today simple and tell someone how it is going.' },
    { from: 3, name: 'Days 4 to 7', title: 'New habits', text: 'It can still feel rough, and sleep may be off. Regular food, water, walks and staying away from triggers help most.' },
    { from: 7, name: 'Weeks 2 and 3', title: 'Finding a rhythm', text: 'Many people feel symptoms start to ease. Sleep and mood can take longer, and that is normal.' },
    { from: 21, name: 'Week 4 and on', title: 'Building your life', text: 'Put your energy into school, training, people and hobbies. Cravings can still show up, but you know what to do.' }
  ];
  const CRAVING_STEPS = [
    { t: 'Move away', d: 'Leave the room, the group or the spot. Go outside if you can.' },
    { t: 'Drink some water', d: 'Then eat something small, like toast or a banana.' },
    { t: 'Walk', d: 'Even around the block. Keep moving until the timer ends.' },
    { t: 'Text someone', d: 'You only need to say "talk to me for a few minutes".' },
    { t: 'Decide after the timer', d: 'The craving will rise and fall. Wait for it to fall.' }
  ];
  const MILESTONES = [1, 3, 7, 14, 21, 30, 60, 90, 180, 365];
  const api = { HIGH, WORKOUTS, MEALS, EASY, AISLES, AMOUNTS, STAGES, CRAVING_STEPS, MILESTONES };
  root.PlanData = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
