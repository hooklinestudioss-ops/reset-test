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
      meal("Peanut butter smoothie", "5 min, drink on the way", ["Greek yogurt", "Milk", "Peanut butter", "Bananas"], ["Put a cup of Greek yogurt, a cup of milk, one banana and a big spoon of peanut butter in a blender.", "Blend for about 30 seconds, until smooth.", "Pour into a cup or a travel bottle."], 28),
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
  /* Detailed, step-by-step cooking instructions. Keyed by meal name; only steps are overridden. */
  const DETAIL = {
    // --- Breakfast ---
    "Greek yogurt parfait": ["Spoon half the Greek yogurt into a glass or bowl.", "Add a layer of fruit and a little granola.", "Add the rest of the yogurt, then the rest of the fruit and granola on top.", "Drizzle with a little honey if you want and eat right away so the granola stays crunchy."],
    "Cottage cheese and fruit bowl": ["Scoop the cottage cheese into a bowl.", "Wash the fruit and cut any big pieces into bite-size chunks.", "Pile the fruit on top of the cottage cheese.", "Add a sprinkle of seeds for crunch and eat."],
    "Tofu scramble and potatoes": ["Dice the potatoes small and cook them in a little oil over medium-high heat for about 10 minutes, turning now and then, until golden.", "Push the potatoes to one side. Crumble the firm tofu into the pan with your hands.", "Add a pinch of turmeric, salt and pepper and stir the tofu for 3 to 4 minutes until hot and a little golden.", "Stir in any veg you like for the last minute, then serve the scramble next to the potatoes."],
    "Scrambled eggs on toast": ["Crack the eggs into a bowl, add a splash of milk and a pinch of salt, and whisk well.", "Melt a little butter in a non-stick pan over medium-low heat.", "Pour in the eggs and let them sit for a few seconds, then gently push them around with a spatula.", "Take them off the heat while still a little wet; they finish cooking from their own heat.", "Toast the bread, butter it, and tip the eggs on top."],
    "Turkey bacon and egg muffin": ["Cook the turkey bacon in a dry pan over medium heat for 2 to 3 minutes a side until crisp.", "Fry or scramble an egg in the same pan.", "Toast the English muffin and add a slice of cheese while everything is hot so it melts.", "Stack the egg, turkey bacon and cheese in the muffin and press gently."],
    "Steak and eggs": ["Take the steak out of the fridge 10 minutes early and pat it dry. Season both sides with salt and pepper.", "Heat a little oil in a pan over high heat until it shimmers. Cook the steak 3 to 4 minutes a side for medium, then rest it on a plate for 5 minutes.", "Fry the eggs in the same pan over medium heat until the whites are set.", "Slice the steak across the grain and serve with the eggs."],
    "Overnight oats": ["The night before, put the oats, milk and yogurt in a jar.", "Add a spoon of chia seeds and a little honey, and stir well.", "Close the jar and leave it in the fridge overnight.", "In the morning, stir, top with fruit, and eat cold."],
    "Bean and egg burrito": ["Warm the beans in a small pan or the microwave with a pinch of salt.", "Scramble the eggs in a little oil over medium-low heat until just set.", "Warm the tortilla for a few seconds so it folds without cracking.", "Add the eggs, beans and cheese down the middle, fold in the sides, and roll it up tight."],
    "Almond yogurt oatmeal": ["Cook the oats with milk on the stove or in the microwave until creamy, about 3 minutes.", "Stir in a spoon of almond butter until it melts in.", "Top with a spoon of yogurt and a handful of almonds.", "Add fruit or a little honey if you want."],
    "Yogurt, granola and fruit": ["Spoon the yogurt into a bowl.", "Add a handful of granola.", "Top with cut fruit and eat straight away."],
    "Black bean breakfast bowl": ["Warm the black beans with a pinch of salt and cumin.", "Spoon the beans over rice, or into a bowl on their own.", "Top with avocado or salsa."],
    "Chicken sausage and eggs": ["Slice the chicken sausage and brown it in a pan over medium heat for 4 to 5 minutes.", "Push it aside and scramble or fry the eggs in the same pan.", "Season with salt and pepper and serve together."],
    "Spinach egg muffins": ["Heat the oven to 375 F (190 C) and oil a muffin tin.", "Whisk the eggs with salt, pepper and a handful of chopped spinach and cheese.", "Pour into the cups about three-quarters full.", "Bake 18 to 20 minutes until set and puffed. They keep for a few days."],
    "Peanut butter banana toast": ["Toast the bread.", "Spread a thick layer of peanut butter while it is warm.", "Slice the banana and lay it on top.", "Add a drizzle of honey or a sprinkle of cinnamon if you like."],
    "Cottage cheese pancakes": ["Blend the cottage cheese, eggs and oats into a smooth batter.", "Heat a little oil in a non-stick pan over medium heat.", "Pour small rounds and cook 2 minutes until bubbles form, then flip and cook 1 to 2 minutes more.", "Serve with fruit or a little syrup."],
    "Avocado toast with two eggs": ["Toast the bread. Boil or fry the two eggs while it toasts.", "Mash the avocado with a fork, a pinch of salt and a squeeze of lemon.", "Spread the avocado on the toast.", "Top with the eggs and a little pepper or chili flakes."],
    "Egg and cheese wrap": ["Scramble the eggs in a little oil over medium-low heat.", "Add the cheese at the end so it melts into the eggs.", "Warm the tortilla for a few seconds.", "Spoon the eggs down the middle, fold in the sides, and roll."],
    "Turkey breakfast tacos": ["Brown the ground turkey in a little oil over medium-high heat, breaking it up, for 5 to 6 minutes until cooked through.", "Season with salt, pepper and a pinch of cumin.", "Scramble the eggs in the same pan or alongside.", "Warm the tortillas and fill with the turkey and eggs."],
    "Banana and berry bowl": ["Slice the banana into a bowl.", "Add the berries.", "Top with a little granola or seeds for crunch."],
    "Egg and cheese bagel": ["Fry or scramble the egg.", "Toast the bagel and add cheese while it is hot.", "Stack the egg and cheese in the bagel and eat warm."],
    "Pancakes with fruit": ["Mix the pancake batter until just combined; a few lumps are fine.", "Heat a little oil in a non-stick pan over medium heat.", "Pour rounds and cook 2 minutes until bubbles form on top, then flip and cook 1 to 2 minutes more.", "Stack and top with fruit and a little syrup."],
    "Peanut butter smoothie": ["Put a cup of Greek yogurt, a cup of milk, one banana and a big spoon of peanut butter in a blender.", "Blend for about 30 seconds, until smooth.", "Pour into a cup or a travel bottle."],
    "Breakfast potato skillet": ["Dice the potatoes small and cook in a little oil over medium-high heat for about 10 minutes until golden and tender.", "Add diced onion or pepper if you have it and cook 2 more minutes.", "Make a few wells and crack in the eggs, then cover and cook 3 to 4 minutes until the whites set.", "Season with salt and pepper and serve from the pan."],
    "Cheese omelette and toast": ["Whisk the eggs with a pinch of salt. Put the bread on to toast.", "Melt a little butter in a non-stick pan over medium-low heat and pour in the eggs.", "As the edges set, tilt the pan and let the runny egg flow to the sides.", "When almost set, add cheese to one half, fold over, and slide onto the plate with the toast."],
    // --- Lunch ---
    "Chicken burrito bowl": ["Cook or warm the rice.", "Season the chicken with salt, pepper and cumin and cook in a little oil over medium-high heat 5 to 6 minutes a side until cooked through, then slice.", "Warm the beans and corn.", "Build the bowl: rice, beans, corn, chicken, then top with salsa or avocado."],
    "Turkey and hummus pita": ["Spread hummus inside the pita.", "Add the turkey slices, lettuce and tomato.", "Press gently and cut in half."],
    "Chickpea salad bowl": ["Drain and rinse the chickpeas.", "Chop the cucumber, tomato and any greens.", "Toss everything with olive oil, lemon, salt and pepper.", "Top with feta if you have it."],
    "Chicken Caesar wrap": ["Cook and slice the chicken, or use leftover chicken.", "Toss the chopped lettuce with a little Caesar dressing and parmesan.", "Lay it and the chicken on the tortilla.", "Fold in the sides and roll it up tight, then cut in half."],
    "Chicken sandwich and an apple": ["Cook and slice the chicken, or use leftover chicken.", "Spread your bread with mayo or mustard.", "Layer the chicken, lettuce and tomato and close the sandwich.", "Wash an apple and eat it on the side."],
    "Steak rice bowl": ["Cook or warm the rice.", "Season the steak and cook in a hot pan 3 to 4 minutes a side, then rest 5 minutes and slice thin across the grain.", "Pile the rice in a bowl and add any veg.", "Top with the steak and a drizzle of sauce."],
    "Black bean burrito bowl": ["Cook or warm the rice.", "Warm the black beans and corn with a pinch of cumin and salt.", "Build the bowl with rice, beans and corn.", "Top with salsa or avocado."],
    "Tuna melt": ["Mix the tuna with a little mayo, salt and pepper.", "Spread it on the bread and add a slice of cheese.", "Toast in a pan with a little butter over medium heat, or under the grill, until the cheese melts and the bread is golden."],
    "Turkey sandwich and lentil soup": ["Heat the lentil soup in a pan until steaming.", "Build the turkey sandwich with your bread, turkey, lettuce and a little mustard or mayo.", "Serve the sandwich with the soup on the side."],
    "Turkey and cheese wrap": ["Lay the tortilla flat and spread with a little mayo or mustard.", "Add the turkey, cheese and some lettuce.", "Fold in the sides and roll it up tight, then cut in half."],
    "Veggie hummus pita": ["Spread hummus inside the pita.", "Fill with cucumber, tomato, lettuce and any veg you like.", "Add a little salt and pepper and eat."],
    "Chicken pesto pasta": ["Boil the pasta in salted water until just tender, about 10 minutes, then drain and keep a splash of the water.", "Cook the chicken in a little oil 5 to 6 minutes until done, then slice.", "Toss the pasta with pesto and the chicken, loosening with a splash of pasta water.", "Top with parmesan."],
    "Egg salad sandwich": ["Boil the eggs for 9 minutes, then cool under cold water and peel.", "Chop the eggs and mix with a little mayo, salt and pepper.", "Spread on the bread, add lettuce, and close the sandwich."],
    "Greek chicken salad": ["Cook and slice the chicken, or use leftover chicken.", "Chop the cucumber, tomato and lettuce into a bowl.", "Add olives and feta, then dress with olive oil, lemon, salt and pepper.", "Top with the chicken."],
    "Lentil soup and toast": ["Heat the lentil soup in a pan until steaming, stirring now and then.", "Toast the bread.", "Serve the soup with the toast for dipping."],
    "Roast beef sandwich": ["Spread your bread with mustard or horseradish.", "Layer the roast beef, cheese and lettuce.", "Close the sandwich and cut in half."],
    "Shrimp rice bowl": ["Cook or warm the rice.", "Pat the shrimp dry and cook in a little oil over high heat 1 to 2 minutes a side until pink and opaque.", "Season with salt, garlic and a squeeze of lemon.", "Serve the shrimp over the rice with any veg."],
    "Chicken quesadilla": ["Cook and chop the chicken, or use leftover chicken.", "Lay a tortilla in a dry pan over medium heat and scatter on cheese and chicken.", "Fold it over and cook 2 minutes a side until golden and the cheese melts.", "Cut into wedges and serve with salsa."],
    "Tofu rice bowl": ["Cook or warm the rice.", "Press the tofu dry, cut into cubes, and cook in a little oil over medium-high heat until golden on all sides, about 8 minutes.", "Add a splash of soy sauce for the last minute.", "Serve over the rice with any veg."],
    "Pasta salad with chicken": ["Boil the pasta until just tender, then drain and rinse under cold water to cool.", "Cook and chop the chicken, or use leftover chicken.", "Toss the pasta and chicken with chopped veg and a little dressing.", "Chill until ready to eat."],
    "Turkey burger": ["Season the ground turkey with salt and pepper and shape into a patty.", "Cook in a little oil over medium-high heat 4 to 5 minutes a side until cooked through.", "Add cheese in the last minute to melt.", "Toast the bun and build with lettuce, tomato and sauce."],
    "Chicken noodles": ["Boil the noodles until just tender, then drain.", "Cook the chicken in a little oil until done, then slice.", "Toss the noodles and chicken with a little sauce and any veg over medium heat for a minute.", "Serve hot."],
    "Bean and corn wrap": ["Warm the beans and corn with a pinch of cumin and salt.", "Spread them down the middle of a warm tortilla.", "Add salsa or lettuce, fold in the sides, and roll up."],
    "Beef and bean burrito": ["Brown the ground beef in a pan over medium-high heat, breaking it up, for 5 to 6 minutes, then season with salt and cumin.", "Warm the beans and stir them in.", "Spoon down the middle of a warm tortilla with cheese and rice.", "Fold in the sides and roll it up tight."],
    "Tuna sandwich and yogurt": ["Mix the tuna with a little mayo, salt and pepper.", "Spread on the bread, add lettuce, and close the sandwich.", "Serve with a pot of yogurt on the side."],
    "BBQ chicken wrap": ["Cook and slice the chicken, or use leftover chicken, and toss it with a little BBQ sauce.", "Lay it on the tortilla with lettuce, cheese and a little more sauce.", "Fold in the sides and roll it up, then cut in half."],
    "Loaded sweet potato": ["Pierce the sweet potato a few times and microwave 6 to 8 minutes, or bake at 400 F (200 C) for 45 minutes, until soft.", "Split it open and fluff the inside with a fork.", "Top with warmed beans and any veg.", "Add a spoon of salsa."],
    "Cobb salad": ["Boil an egg for 9 minutes, then cool, peel and halve it.", "Cook and chop the chicken, or use leftover chicken.", "Lay chopped lettuce in a bowl and arrange the chicken, egg, tomato and avocado on top.", "Drizzle with dressing."],
    "Turkey club": ["Toast three slices of bread.", "Spread with mayo and layer turkey, lettuce and tomato on the first slice.", "Add the middle slice, then more turkey and toppings, and close with the last slice.", "Cut into quarters and hold with picks if you like."],
    "Quesadilla with beans": ["Warm and lightly mash the beans with a pinch of cumin.", "Lay a tortilla in a dry pan over medium heat and spread on the beans and cheese.", "Fold over and cook 2 minutes a side until golden.", "Cut into wedges and serve with salsa."],
    "Salmon rice bowl": ["Cook or warm the rice.", "Season the salmon with salt and pepper and cook skin-side down in a little oil over medium heat 4 minutes, then flip and cook 2 to 3 minutes more.", "Flake the salmon over the rice.", "Add any veg and a drizzle of soy or teriyaki."],
    "Meatball sub": ["Heat the meatballs in sauce over medium heat until hot through.", "Split the sub roll and add a little cheese.", "Spoon in the meatballs and sauce.", "Melt more cheese on top under the grill if you like."],
    "Chicken and bean soup": ["Warm a little oil in a pot and soften any onion or garlic for 2 minutes.", "Add the broth, beans and cooked chicken and bring to a simmer.", "Simmer 10 minutes so the flavors come together.", "Season with salt and pepper and serve."],
    "Chicken rice bowl": ["Cook or warm the rice.", "Season the chicken and cook in a little oil 5 to 6 minutes a side until done, then slice.", "Pile the rice in a bowl with any veg.", "Top with the chicken and a drizzle of sauce."],
    // --- Dinner ---
    "Beef chili": ["Brown the ground beef in a pot over medium-high heat, breaking it up, for 6 to 7 minutes.", "Add chopped onion and garlic and cook 2 minutes, then stir in chili powder and cumin.", "Add the beans, tomatoes and a little water, and bring to a simmer.", "Simmer 20 to 30 minutes, stirring now and then, until thick. Season with salt."],
    "Steak, potatoes and green beans": ["Boil or roast the potatoes until tender, about 20 minutes.", "Season the steak and cook in a hot pan 3 to 4 minutes a side, then rest 5 minutes.", "Steam or saute the green beans 4 to 5 minutes until bright and just tender.", "Slice the steak across the grain and serve with the potatoes and beans."],
    "Three bean chili": ["Soften chopped onion and garlic in a little oil in a pot for 3 minutes.", "Stir in chili powder and cumin for 30 seconds.", "Add all the beans, the tomatoes and a little water, and bring to a simmer.", "Simmer 20 minutes until thick, then season with salt."],
    "Chicken fajitas": ["Slice the chicken and peppers into strips.", "Cook the chicken in a little oil over high heat 5 to 6 minutes until done, seasoning with fajita spices, then set aside.", "Cook the peppers and onion in the same pan 4 to 5 minutes until charred at the edges.", "Return the chicken, toss together, and serve with warm tortillas."],
    "Chicken, rice and broccoli": ["Cook or warm the rice.", "Season the chicken and cook in a little oil 5 to 6 minutes a side until done.", "Steam the broccoli 4 to 5 minutes until bright green and just tender.", "Serve the sliced chicken with the rice and broccoli and a drizzle of sauce."],
    "Turkey meatballs and pasta": ["Mix the ground turkey with breadcrumbs, an egg, salt and pepper and roll into balls.", "Brown them in a little oil over medium heat, turning, for 6 to 8 minutes.", "Add the pasta sauce and simmer 10 minutes until the meatballs are cooked through.", "Boil the pasta until just tender, drain, and serve with the meatballs and sauce."],
    "Lemon chicken and sweet potato": ["Heat the oven to 400 F (200 C).", "Cut the sweet potato into chunks, toss with oil and salt, and roast 25 to 30 minutes.", "Season the chicken with salt, pepper and lemon, and add it to the tray for the last 20 minutes until cooked through.", "Squeeze over more lemon and serve."],
    "Tofu stir-fry": ["Press the tofu dry, cube it, and cook in a little oil over medium-high heat until golden, about 8 minutes, then set aside.", "Stir-fry the chopped veg over high heat 3 to 4 minutes until bright and just tender.", "Return the tofu, add a splash of soy sauce and garlic, and toss for a minute.", "Serve over rice."],
    "Shrimp fried rice": ["Use cold, cooked rice if you can. Scramble the eggs in a little oil and set aside.", "Cook the shrimp over high heat 1 to 2 minutes a side until pink, then set aside.", "Stir-fry any veg, then add the rice and press it down to crisp a little.", "Return the eggs and shrimp, add soy sauce, and toss everything together."],
    "Spaghetti with meat sauce": ["Brown the ground beef in a pan over medium-high heat, breaking it up, for 6 minutes.", "Add chopped onion and garlic, cook 2 minutes, then pour in the pasta sauce and simmer 15 minutes.", "Boil the spaghetti in salted water until just tender, then drain.", "Toss the spaghetti with the sauce and top with parmesan."],
    "Beef and broccoli": ["Slice the beef thin across the grain and cook in a little oil over high heat 2 minutes until browned, then set aside.", "Stir-fry the broccoli 3 to 4 minutes, adding a splash of water to steam it.", "Return the beef, add soy sauce, garlic and a little cornstarch slurry, and toss until glossy.", "Serve over rice."],
    "BBQ chicken and corn": ["Season the chicken and cook in a little oil over medium-high heat 5 to 6 minutes a side, brushing with BBQ sauce near the end.", "Boil or grill the corn until tender, about 5 minutes.", "Let the chicken rest a couple of minutes, then serve with the corn and extra sauce."],
    "Chickpea curry": ["Soften chopped onion and garlic in a little oil for 3 minutes.", "Stir in curry powder for 30 seconds, then add the chickpeas and tomatoes or coconut milk.", "Simmer 15 minutes until thick, stirring now and then.", "Season with salt and serve over rice."],
    "Baked fish tacos": ["Heat the oven to 400 F (200 C). Season the fish and bake 12 to 15 minutes until it flakes.", "Warm the tortillas.", "Flake the fish into the tortillas.", "Top with shredded cabbage, a squeeze of lime and a drizzle of sauce."],
    "Beef or turkey tacos": ["Brown the ground beef or turkey over medium-high heat, breaking it up, for 6 minutes.", "Season with taco spices and a splash of water, and simmer 2 minutes.", "Warm the taco shells or tortillas.", "Fill with the meat, cheese, lettuce and salsa."],
    "Chicken curry and rice": ["Cook or warm the rice.", "Cook the chopped chicken in a little oil until browned, then set aside.", "Soften onion and garlic, stir in curry powder, then add tomatoes or coconut milk.", "Return the chicken and simmer 15 minutes until cooked through. Serve over the rice."],
    "Turkey stuffed peppers": ["Heat the oven to 375 F (190 C). Halve the peppers and remove the seeds.", "Brown the ground turkey, then stir in cooked rice, tomato and seasoning.", "Fill the peppers with the mix and top with cheese.", "Bake 25 to 30 minutes until the peppers are tender."],
    "Black bean tacos": ["Warm the black beans with cumin and a pinch of salt, mashing some of them.", "Warm the tortillas.", "Spoon the beans into the tortillas.", "Top with lettuce, salsa and avocado."],
    "Teriyaki salmon bowl": ["Cook or warm the rice.", "Cook the salmon skin-side down in a little oil over medium heat 4 minutes, flip, brush with teriyaki, and cook 2 to 3 minutes more.", "Flake the salmon over the rice.", "Add steamed veg and extra teriyaki."],
    "Baked salmon and potatoes": ["Heat the oven to 400 F (200 C). Toss chopped potatoes with oil and salt and roast 25 minutes.", "Add the seasoned salmon to the tray and bake 12 to 15 minutes more until it flakes.", "Add a squeeze of lemon and serve with a green veg."],
    "Chicken parmesan": ["Heat the oven to 400 F (200 C). Coat the chicken in flour and breadcrumbs, pressing so they stick.", "Brown it in a little oil 2 to 3 minutes a side.", "Top with pasta sauce and cheese and bake 15 minutes until cooked through and bubbling.", "Serve with pasta or salad."],
    "Beef noodle stir-fry": ["Boil the noodles until just tender, then drain.", "Slice the beef thin and cook in a little oil over high heat 2 minutes, then set aside.", "Stir-fry the veg 3 to 4 minutes, then return the beef and add the noodles.", "Add soy sauce and toss everything together over high heat for a minute."],
    "Spinach tomato pasta": ["Boil the pasta in salted water until just tender, then drain and keep a splash of water.", "Soften garlic in a little oil, add tomatoes, and simmer 5 minutes.", "Stir in a big handful of spinach until it wilts.", "Toss with the pasta, loosening with a splash of pasta water, and top with parmesan."],
    "Chicken kebabs and pita": ["Cut the chicken into chunks, toss with oil, lemon and spices, and thread onto skewers.", "Grill or pan-cook over medium-high heat 10 to 12 minutes, turning, until charred and cooked through.", "Warm the pita.", "Serve the chicken in the pita with salad and a drizzle of sauce."],
    "Homemade pizza and salad": ["Heat the oven as hot as it goes, about 475 F (245 C).", "Stretch the dough onto a tray, spread with sauce, and add cheese and toppings.", "Bake 10 to 12 minutes until the crust is golden and the cheese bubbles.", "Toss a simple salad with oil and lemon to serve alongside."],
    "Meatloaf and mashed potatoes": ["Heat the oven to 375 F (190 C). Mix the ground beef with breadcrumbs, an egg, onion and seasoning, and press into a loaf tin.", "Bake 45 to 50 minutes until cooked through, topping with a little ketchup near the end.", "Boil the potatoes until soft, then mash with butter, milk and salt.", "Rest the meatloaf 5 minutes, slice, and serve with the mash."],
    "Garlic shrimp pasta": ["Boil the pasta until just tender, then drain and keep a splash of water.", "Cook the shrimp in a little oil and garlic over medium-high heat 1 to 2 minutes a side until pink.", "Toss the pasta with the shrimp, a squeeze of lemon and a splash of pasta water.", "Finish with parsley and parmesan."],
    "Bean stuffed peppers": ["Heat the oven to 375 F (190 C). Halve the peppers and remove the seeds.", "Mix warmed beans with cooked rice, tomato and seasoning.", "Fill the peppers with the mix.", "Bake 25 to 30 minutes until tender."],
    "Turkey taco bowl": ["Cook or warm the rice.", "Brown the ground turkey, then season with taco spices and a splash of water.", "Build the bowl with rice, turkey and beans.", "Top with lettuce, salsa and avocado."],
    "Burgers and oven fries": ["Heat the oven to 425 F (220 C). Cut the potatoes into fries, toss with oil and salt, and bake 25 to 30 minutes, turning once.", "Season the ground beef and shape into patties.", "Cook the burgers in a hot pan 3 to 4 minutes a side, adding cheese to melt at the end.", "Toast the buns and build with your toppings. Serve with the fries."],
    "Roast chicken and carrots": ["Heat the oven to 400 F (200 C). Toss the carrots with oil and salt in a roasting tray.", "Season the chicken and sit it on the carrots.", "Roast until the chicken is cooked through and the juices run clear, about 35 to 40 minutes for pieces.", "Rest 5 minutes and serve."],
    "Cheeseburger bowl": ["Cook or warm the rice if using.", "Brown the ground beef over medium-high heat, breaking it up, and season with salt and pepper.", "Add cheese and let it melt into the beef.", "Build the bowl with the beef over rice or lettuce, then top with tomato, pickle and a little burger sauce."],
    "Sweet potato and bean bowl": ["Heat the oven to 400 F (200 C). Cube the sweet potato, toss with oil and salt, and roast 25 to 30 minutes.", "Warm the beans with cumin and salt.", "Build the bowl with the sweet potato and beans over rice or greens.", "Top with avocado or salsa."],
    "White fish, rice and spinach": ["Cook or warm the rice.", "Season the white fish and cook in a little oil over medium heat 3 to 4 minutes a side until it flakes.", "Wilt a big handful of spinach in the same pan with a little garlic.", "Serve the fish over the rice with the spinach and a squeeze of lemon."],
    "Chicken vegetable stir-fry": ["Cook or warm the rice.", "Slice the chicken and cook in a little oil over high heat 5 to 6 minutes until done, then set aside.", "Stir-fry the chopped veg 3 to 4 minutes until bright and just tender.", "Return the chicken, add soy sauce and garlic, toss for a minute, and serve over the rice."],
    // --- Snacks ---
    "String cheese and almonds": ["Grab a string cheese and a small handful of almonds.", "Eat together for a quick protein hit."],
    "Hard-boiled eggs": ["Put the eggs in a pot, cover with water, and bring to a boil.", "Boil 9 minutes, then cool under cold water.", "Peel and sprinkle with a little salt."],
    "Fruit bowl": ["Wash the fruit.", "Cut any big pieces into bite-size chunks.", "Mix in a bowl and eat."],
    "Cottage cheese and berries": ["Scoop the cottage cheese into a bowl.", "Top with a handful of berries.", "Add a drizzle of honey if you want."],
    "Apple and peanut butter": ["Slice the apple into wedges.", "Serve with a spoon of peanut butter for dipping."],
    "Beef jerky and an apple": ["Open the jerky.", "Wash an apple and eat the two together."],
    "Edamame": ["Boil or microwave the edamame 3 to 4 minutes until hot.", "Drain and sprinkle with a little salt.", "Squeeze the beans out of the pods to eat."],
    "Crispy chickpeas": ["Heat the oven to 400 F (200 C). Drain, rinse and dry the chickpeas well.", "Toss with a little oil and salt and spread on a tray.", "Roast 25 to 30 minutes, shaking once, until crisp."],
    "Yogurt and a banana": ["Spoon the yogurt into a bowl.", "Slice the banana on top and eat."],
    "Hummus and carrots": ["Cut the carrots into sticks.", "Scoop the hummus into a small bowl and dip."],
    "Turkey and cheese roll-ups": ["Lay out the turkey slices.", "Put a strip of cheese on each and roll them up."],
    "Greek yogurt and honey": ["Spoon the Greek yogurt into a bowl.", "Drizzle with honey and add seeds if you like."],
    "Carrots and cucumber sticks": ["Cut the carrots and cucumber into sticks.", "Serve with a little dip or a pinch of salt."],
    "Cheese and crackers": ["Slice the cheese.", "Lay it on the crackers and eat."],
    "Tuna and crackers": ["Mix the tuna with a little mayo, salt and pepper.", "Spoon onto the crackers."],
    "Chocolate milk and a banana": ["Pour a glass of chocolate milk.", "Eat a banana alongside it."],
    "Trail mix": ["Mix the nuts, seeds and dried fruit in a bowl or bag.", "Grab a small handful at a time."]
  };
  for (const slot of Object.values(MEALS)) for (const m of slot) if (DETAIL[m.name]) m.steps = DETAIL[m.name];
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
  const api = { HIGH, WORKOUTS, MEALS, EASY, AISLES, AMOUNTS, STAGES, CRAVING_STEPS, MILESTONES, DETAIL };
  root.PlanData = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
