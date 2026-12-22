// Telugu course. Romanization is generated from the script, so never type it here.
// words:     [Telugu, English, optional note]
// sentences: [Telugu, English]
// grammar:   { t: title, b: explanation, d: [[sentence with ___, answer, [wrong, wrong], English], ...] }

export default [
  { title: 'Hello, my name is…',
    words: [
      ['నమస్కారం', 'hello (respectful)'], ['నేను', 'I'], ['మీరు', 'you (respectful, or several people)', 'Use this with elders and strangers.'],
      ['నువ్వు', 'you (close friends, younger people)'], ['నా', 'my'], ['మీ', 'your (respectful)'], ['పేరు', 'name'],
      ['ఏమిటి', 'what'], ['అవును', 'yes'], ['కాదు', 'no, it is not'], ['ధన్యవాదాలు', 'thank you'],
    ],
    sentences: [
      ['నా పేరు రవి.', 'My name is Ravi.'], ['మీ పేరు ఏమిటి?', 'What is your name?'],
      ['మీరు ఎలా ఉన్నారు?', 'How are you?'], ['నేను బాగున్నాను.', 'I am well.'], ['అవును, నేను రవి.', 'Yes, I am Ravi.'],
    ],
    grammar: { t: 'Telugu skips “is”', b: 'To say that one thing is another, put them side by side. నా పేరు రవి is literally “my name Ravi”. The question word sits where the answer will go: మీ పేరు ఏమిటి, “your name what?”',
      d: [['నా ___ రవి.', 'పేరు', ['మీరు', 'అవును'], 'My name is Ravi.'], ['మీ పేరు ___?', 'ఏమిటి', ['నేను', 'కాదు'], 'What is your name?'], ['___ బాగున్నాను.', 'నేను', ['మీరు', 'పేరు'], 'I am well.']] } },

  { title: 'Family',
    words: [
      ['అమ్మ', 'mother'], ['నాన్న', 'father'], ['అన్న', 'elder brother'], ['తమ్ముడు', 'younger brother'], ['అక్క', 'elder sister'],
      ['చెల్లెలు', 'younger sister'], ['అమ్మమ్మ', 'maternal grandmother', 'Literally “mother’s mother”: అమ్మ said twice.'], ['తాత', 'grandfather'], ['స్నేహితుడు', 'friend (male)'], ['ఇల్లు', 'house'],
    ],
    sentences: [
      ['ఆమె మా అమ్మ.', 'She is my mother.'], ['ఆయన మా నాన్న.', 'He is my father.'], ['మీ అక్క పేరు ఏమిటి?', 'What is your elder sister’s name?'],
      ['నాకు ఒక తమ్ముడు ఉన్నాడు.', 'I have a younger brother.'], ['మా ఇల్లు చిన్నది.', 'Our house is small.'],
    ],
    grammar: { t: '“Our” mother, not “my” mother', b: 'For family and home, Telugu says మా (our) where English says “my”: మా అమ్మ, మా ఇల్లు. నా (my) is for personal things: నా పేరు, నా పుస్తకం.',
      d: [['ఆమె ___ అమ్మ.', 'మా', ['నేను', 'మీరు'], 'She is my mother.'], ['___ పేరు రవి.', 'నా', ['నేను', 'నాకు'], 'My name is Ravi.'], ['___ మా నాన్న.', 'ఆయన', ['ఆమె', 'అక్క'], 'He is my father.']] } },

  { title: 'This, that, what',
    words: [
      ['ఇది', 'this (thing)'], ['అది', 'that (thing)'], ['ఏది', 'which one'], ['ఎవరు', 'who'], ['పుస్తకం', 'book'], ['కలం', 'pen'],
      ['నీళ్ళు', 'water', 'Always plural in Telugu.'], ['కుర్చీ', 'chair'], ['బల్ల', 'table'], ['తలుపు', 'door'],
    ],
    sentences: [
      ['ఇది పుస్తకం.', 'This is a book.'], ['అది నా కలం.', 'That is my pen.'], ['ఇది ఏమిటి?', 'What is this?'],
      ['ఆయన ఎవరు?', 'Who is he?'], ['ఇది కుర్చీ కాదు.', 'This is not a chair.'],
    ],
    grammar: { t: 'ఇ is near, అ is far, ఎ asks', b: 'One pattern unlocks dozens of words. ఇ- points near, అ- points far, ఎ- or ఏ- asks. ఇది, అది, ఏది: this, that, which. ఇక్కడ, అక్కడ, ఎక్కడ: here, there, where. ఇప్పుడు, అప్పుడు, ఎప్పుడు: now, then, when.',
      d: [['___ నా కలం. (far)', 'అది', ['ఇది', 'ఏది'], 'That is my pen.'], ['___ పుస్తకం. (near)', 'ఇది', ['అది', 'ఎవరు'], 'This is a book.'], ['ఇది కుర్చీ ___.', 'కాదు', ['అవును', 'ఎవరు'], 'This is not a chair.']] } },

  { title: 'Counting to ten',
    words: [
      ['ఒకటి', 'one'], ['రెండు', 'two'], ['మూడు', 'three'], ['నాలుగు', 'four'], ['అయిదు', 'five', 'Also written ఐదు.'],
      ['ఆరు', 'six'], ['ఏడు', 'seven'], ['ఎనిమిది', 'eight'], ['తొమ్మిది', 'nine'], ['పది', 'ten'], ['ఎన్ని', 'how many (things)'],
    ],
    sentences: [
      ['ఎన్ని పుస్తకాలు?', 'How many books?'], ['నాకు రెండు కళ్ళు ఉన్నాయి.', 'I have two eyes.'], ['మూడు పుస్తకాలు ఇవ్వండి.', 'Please give three books.'],
      ['నాకు ఇద్దరు అన్నలు ఉన్నారు.', 'I have two elder brothers.'], ['బల్ల మీద ఆరు పండ్లు ఉన్నాయి.', 'There are six fruits on the table.'],
    ],
    grammar: { t: 'People get their own numbers', b: 'Count things with రెండు, మూడు. Count people with ఒకరు, ఇద్దరు, ముగ్గురు, నలుగురు: one, two, three, four people. రెండు పుస్తకాలు, but ఇద్దరు అన్నలు.',
      d: [['నాకు ___ అన్నలు ఉన్నారు.', 'ఇద్దరు', ['రెండు', 'రెండవ'], 'I have two elder brothers.'], ['___ పుస్తకాలు ఇవ్వండి.', 'మూడు', ['ముగ్గురు', 'ఎవరు'], 'Please give three books.'], ['___ పుస్తకాలు?', 'ఎన్ని', ['ఎవరు', 'ఏది'], 'How many books?']] } },

  { title: 'Food and wanting',
    words: [
      ['అన్నం', 'cooked rice; a meal'], ['పప్పు', 'dal, lentils'], ['కూర', 'curry'], ['పెరుగు', 'yogurt'], ['పాలు', 'milk'],
      ['పండు', 'fruit'], ['ఉప్పు', 'salt'], ['నాకు', 'to me, for me'], ['కావాలి', 'want, need'], ['వద్దు', 'don’t want; don’t'],
    ],
    sentences: [
      ['నాకు నీళ్ళు కావాలి.', 'I want water.'], ['నాకు అన్నం వద్దు.', 'I don’t want rice.'], ['మీకు పెరుగు కావాలా?', 'Do you want yogurt?'],
      ['పప్పు చాలా బాగుంది.', 'The dal is very good.'], ['కొంచెం కూర ఇవ్వండి.', 'Please give a little curry.'],
    ],
    grammar: { t: 'Wanting happens “to me”', b: 'The person who wants takes -కు or -కి: నాకు కావాలి, “to me it is needed”. మీకు is “to you”. To turn any statement into a yes/no question, stretch the last vowel to ా: కావాలి becomes కావాలా?',
      d: [['___ నీళ్ళు కావాలి.', 'నాకు', ['నేను', 'నా'], 'I want water.'], ['మీకు పెరుగు ___?', 'కావాలా', ['కావాలి', 'వద్దు'], 'Do you want yogurt?'], ['నాకు అన్నం ___.', 'వద్దు', ['కావాలా', 'ఉంది'], 'I don’t want rice.']] } },

  { title: 'Where things are',
    words: [
      ['గది', 'room'], ['వంటగది', 'kitchen', 'వంట (cooking) + గది (room).'], ['కిటికీ', 'window'], ['ఎక్కడ', 'where'], ['ఇక్కడ', 'here'], ['అక్కడ', 'there'],
      ['మీద', 'on, on top of'], ['కింద', 'under, below'], ['లోపల', 'inside'], ['ఉంది', 'is, exists (one thing, or a woman)'],
    ],
    sentences: [
      ['పుస్తకం బల్ల మీద ఉంది.', 'The book is on the table.'], ['అమ్మ వంటగదిలో ఉంది.', 'Mother is in the kitchen.'], ['మీ ఇల్లు ఎక్కడ ఉంది?', 'Where is your house?'],
      ['కలం కుర్చీ కింద ఉంది.', 'The pen is under the chair.'], ['ఇక్కడ నీళ్ళు లేవు.', 'There is no water here.'],
    ],
    grammar: { t: 'Location words come after', b: 'English says “on the table”. Telugu says “table on”: బల్ల మీద. The ending -లో means “in” and sticks to the noun: గదిలో, వంటగదిలో. ఉంది is “there is”, and లేదు is “there isn’t”. For plurals use ఉన్నాయి and లేవు.',
      d: [['పుస్తకం బల్ల ___ ఉంది.', 'మీద', ['ఎక్కడ', 'ఇక్కడ'], 'The book is on the table.'], ['ఇక్కడ నీళ్ళు ___.', 'లేవు', ['ఉంది', 'వద్దు'], 'There is no water here.'], ['మీ ఇల్లు ___ ఉంది?', 'ఎక్కడ', ['ఏమిటి', 'మీద'], 'Where is your house?']] } },

  { title: 'What I am doing',
    words: [
      ['వెళ్తున్నాను', 'I am going'], ['వస్తున్నాను', 'I am coming'], ['తింటున్నాను', 'I am eating'], ['తాగుతున్నాను', 'I am drinking'], ['చదువుతున్నాను', 'I am reading, studying'],
      ['రాస్తున్నాను', 'I am writing'], ['చూస్తున్నాను', 'I am watching, looking'], ['మాట్లాడుతున్నాను', 'I am speaking'], ['చేస్తున్నాను', 'I am doing'], ['వింటున్నాను', 'I am listening'],
    ],
    sentences: [
      ['నేను ఇంటికి వెళ్తున్నాను.', 'I am going home.'], ['మీరు ఏం చేస్తున్నారు?', 'What are you doing?'], ['నేను పుస్తకం చదువుతున్నాను.', 'I am reading a book.'],
      ['అక్క పాలు తాగుతోంది.', 'Elder sister is drinking milk.'], ['నాన్న ఉత్తరం రాస్తున్నారు.', 'Father is writing a letter.'],
    ],
    grammar: { t: 'The verb ends the sentence and names the doer', b: 'Order is subject, object, verb. The verb’s ending says who: -ాను I, -ావు you (familiar), -ారు you or they (respectful), -ాడు he, -ోంది she or it. So the pronoun can be dropped: చదువుతున్నాను already means “I am reading”.',
      d: [['నేను పుస్తకం ___.', 'చదువుతున్నాను', ['చదువుతున్నారు', 'చదువుతోంది'], 'I am reading a book.'], ['మీరు ఏం ___?', 'చేస్తున్నారు', ['చేస్తున్నాను', 'చేస్తోంది'], 'What are you doing?'], ['అక్క పాలు ___.', 'తాగుతోంది', ['తాగుతున్నాను', 'తాగుతున్నారు'], 'Elder sister is drinking milk.']] } },

  { title: 'Colors and describing',
    words: [
      ['ఎరుపు', 'red'], ['తెలుపు', 'white'], ['నలుపు', 'black'], ['పసుపు', 'yellow; turmeric'], ['ఆకుపచ్చ', 'green', 'ఆకు (leaf) + పచ్చ: leaf-green.'], ['నీలం', 'blue'],
      ['పెద్ద', 'big'], ['చిన్న', 'small'], ['మంచి', 'good'], ['కొత్త', 'new'],
    ],
    sentences: [
      ['ఇది పెద్ద ఇల్లు.', 'This is a big house.'], ['నాకు కొత్త పుస్తకం కావాలి.', 'I want a new book.'], ['ఆయన మంచి మనిషి.', 'He is a good man.'],
      ['ఆకాశం నీలంగా ఉంది.', 'The sky is blue.'], ['ఈ పువ్వు ఎర్రగా ఉంది.', 'This flower is red.'],
    ],
    grammar: { t: 'Adjectives never change', b: 'Before a noun, an adjective stays the same for one or many, male or female: పెద్ద ఇల్లు, పెద్ద ఇళ్ళు. To say how something looks or feels, add -గా and use ఉంది: నీలంగా ఉంది, “it is blue-ly”.',
      d: [['ఇది ___ ఇల్లు.', 'పెద్ద', ['పెద్దగా', 'పెద్దది'], 'This is a big house.'], ['ఆకాశం ___ ఉంది.', 'నీలంగా', ['నీలం', 'నీలమా'], 'The sky is blue.'], ['నాకు ___ పుస్తకం కావాలి.', 'కొత్త', ['కొత్తగా', 'కొత్తది'], 'I want a new book.']] } },

  { title: 'Body and health',
    words: [
      ['తల', 'head'], ['కన్ను', 'eye'], ['చెవి', 'ear'], ['ముక్కు', 'nose'], ['నోరు', 'mouth'], ['చెయ్యి', 'hand, arm'], ['కాలు', 'leg, foot'],
      ['కడుపు', 'stomach'], ['నొప్పి', 'pain'], ['మందు', 'medicine'],
    ],
    sentences: [
      ['నాకు తలనొప్పిగా ఉంది.', 'I have a headache.'], ['నా కాలు నొప్పిగా ఉంది.', 'My leg hurts.'], ['మందు తీసుకోండి.', 'Please take the medicine.'],
      ['చేతులు కడుక్కోండి.', 'Please wash your hands.'], ['మీ కళ్ళు చాలా అందంగా ఉన్నాయి.', 'Your eyes are very beautiful.'],
    ],
    grammar: { t: 'Making plurals', b: 'Add -లు. Words ending in -ం change to -ాలు: పుస్తకం, పుస్తకాలు. Common words bend: కాలు becomes కాళ్ళు, కన్ను becomes కళ్ళు, చెయ్యి becomes చేతులు, పండు becomes పండ్లు. Learn these as pairs.',
      d: [['రెండు ___', 'పుస్తకాలు', ['పుస్తకం', 'పుస్తకంలు'], 'two books'], ['___ కడుక్కోండి.', 'చేతులు', ['చెయ్యి', 'చెయ్యిలు'], 'Please wash your hands.'], ['మీ ___ చాలా అందంగా ఉన్నాయి.', 'కళ్ళు', ['కన్ను', 'కాళ్ళు'], 'Your eyes are very beautiful.']] } },

  { title: 'Time and days',
    words: [
      ['ఇప్పుడు', 'now'], ['ఈరోజు', 'today'], ['నిన్న', 'yesterday'], ['రేపు', 'tomorrow'], ['ఉదయం', 'morning'], ['సాయంత్రం', 'evening'], ['రాత్రి', 'night'],
      ['గంట', 'hour; bell'], ['వారం', 'week'], ['సమయం', 'time'],
    ],
    sentences: [
      ['ఇప్పుడు సమయం ఎంత?', 'What time is it now?'], ['ఈరోజు సోమవారం.', 'Today is Monday.'], ['రేపు ఉదయం రండి.', 'Please come tomorrow morning.'],
      ['సాయంత్రం ఆరు గంటలకు వస్తాను.', 'I will come at six in the evening.'], ['మీరు ఎప్పుడు వెళ్తారు?', 'When will you go?'],
    ],
    grammar: { t: 'Clock time and weekdays', b: 'Clock time is number + గంటలకు: ఆరు గంటలకు, “at six o’clock”. Weekdays end in వారం: సోమవారం, మంగళవారం, బుధవారం, గురువారం, శుక్రవారం, శనివారం, ఆదివారం, Monday to Sunday.',
      d: [['ఆరు ___ వస్తాను.', 'గంటలకు', ['గంట', 'వారం'], 'I will come at six.'], ['___ ఉదయం రండి.', 'రేపు', ['నిన్న', 'ఎప్పుడు'], 'Please come tomorrow morning.'], ['ఈరోజు ___.', 'సోమవారం', ['గంటలకు', 'ఎంత'], 'Today is Monday.']] } },

  { title: 'Outdoors',
    words: [
      ['చెట్టు', 'tree'], ['పువ్వు', 'flower'], ['ఆకు', 'leaf'], ['నది', 'river'], ['కొండ', 'hill'], ['ఆకాశం', 'sky'], ['సూర్యుడు', 'sun'],
      ['చంద్రుడు', 'moon'], ['వాన', 'rain'], ['గాలి', 'wind, air'],
    ],
    sentences: [
      ['వాన పడుతోంది.', 'It is raining.'], ['ఆకాశంలో చంద్రుడు ఉన్నాడు.', 'The moon is in the sky.'], ['చెట్టు కింద కూర్చోండి.', 'Please sit under the tree.'],
      ['నది చాలా పెద్దది.', 'The river is very big.'], ['ఈరోజు గాలి ఎక్కువగా ఉంది.', 'It is very windy today.'],
    ],
    grammar: { t: 'Two genders in the singular', b: 'Men and boys, and also the sun and moon, are “he” and take -ాడు: చంద్రుడు ఉన్నాడు. Everything else, women included, takes ఉంది: అమ్మ ఉంది, నది ఉంది. To show respect, use the plural ఉన్నారు: నాన్న ఉన్నారు.',
      d: [['ఆకాశంలో చంద్రుడు ___.', 'ఉన్నాడు', ['ఉంది', 'ఉన్నాయి'], 'The moon is in the sky.'], ['అమ్మ ఇక్కడ ___.', 'ఉంది', ['ఉన్నాడు', 'ఉన్నాయి'], 'Mother is here.'], ['వాన ___.', 'పడుతోంది', ['పడుతున్నాడు', 'పడుతున్నాను'], 'It is raining.']] } },

  { title: 'What happened',
    words: [
      ['వెళ్ళాను', 'I went'], ['వచ్చాను', 'I came'], ['తిన్నాను', 'I ate'], ['తాగాను', 'I drank'], ['చదివాను', 'I read (past)'], ['రాశాను', 'I wrote'],
      ['చూశాను', 'I saw, watched'], ['మాట్లాడాను', 'I spoke'], ['చేశాను', 'I did'], ['విన్నాను', 'I heard'],
    ],
    sentences: [
      ['నిన్న నేను సినిమా చూశాను.', 'I watched a movie yesterday.'], ['మీరు అన్నం తిన్నారా?', 'Have you eaten?'], ['అమ్మ ఊరికి వెళ్ళింది.', 'Mother went to our home town.'],
      ['ఎవరు వచ్చారు?', 'Who came?'], ['నేను ఉత్తరం రాశాను.', 'I wrote a letter.'],
    ],
    grammar: { t: 'Past tense', b: 'The past uses a short stem plus the same person endings: చూశాను I saw, చూశారు you saw, చూశాడు he saw. She and it take -ింది: చూసింది, వెళ్ళింది. మీరు అన్నం తిన్నారా? is also a warm everyday greeting.',
      d: [['నిన్న నేను సినిమా ___.', 'చూశాను', ['చూస్తాను', 'చూశారు'], 'I watched a movie yesterday.'], ['అమ్మ ఊరికి ___.', 'వెళ్ళింది', ['వెళ్ళాను', 'వెళ్ళాడు'], 'Mother went to our home town.'], ['ఎవరు ___?', 'వచ్చారు', ['వచ్చాను', 'వస్తాను'], 'Who came?']] } },

  { title: 'At the market',
    words: [
      ['డబ్బు', 'money'], ['ధర', 'price'], ['ఎంత', 'how much'], ['దుకాణం', 'shop'], ['కూరగాయలు', 'vegetables'], ['ఇరవై', 'twenty'], ['యాభై', 'fifty'],
      ['వంద', 'hundred'], ['వెయ్యి', 'thousand'], ['ఎక్కువ', 'more, too much'], ['తక్కువ', 'less, too little'],
    ],
    sentences: [
      ['ఇది ఎంత?', 'How much is this?'], ['ధర చాలా ఎక్కువ.', 'The price is too high.'], ['కొంచెం తగ్గించండి.', 'Please bring it down a little.'],
      ['రెండు కిలోలు ఇవ్వండి.', 'Please give two kilos.'], ['నా దగ్గర డబ్బు లేదు.', 'I don’t have money on me.'],
    ],
    grammar: { t: 'Two ways to “have”', b: 'For relatives and body parts, use నాకు: నాకు అక్క ఉంది. For things you carry or keep, use నా దగ్గర, “near me”: నా దగ్గర డబ్బు ఉంది. For bigger numbers, just join them: ఇరవై ఒకటి is 21.',
      d: [['నా ___ డబ్బు లేదు.', 'దగ్గర', ['నాకు', 'మీద'], 'I don’t have money on me.'], ['ఇది ___?', 'ఎంత', ['ఎన్ని', 'ఎవరు'], 'How much is this?'], ['___ ఒక అక్క ఉంది.', 'నాకు', ['నేను', 'నా దగ్గర'], 'I have an elder sister.']] } },

  { title: 'Feelings',
    words: [
      ['సంతోషం', 'happiness'], ['కోపం', 'anger'], ['భయం', 'fear'], ['బాధ', 'sorrow, hurt'], ['ప్రేమ', 'love'], ['ఇష్టం', 'liking'], ['ఆకలి', 'hunger'],
      ['దాహం', 'thirst'], ['నిద్ర', 'sleep'], ['అలసట', 'tiredness'],
    ],
    sentences: [
      ['నాకు ఆకలిగా ఉంది.', 'I am hungry.'], ['నాకు తెలుగు అంటే ఇష్టం.', 'I like Telugu.'], ['నాకు చాలా సంతోషంగా ఉంది.', 'I am very happy.'],
      ['భయపడకండి.', 'Don’t be afraid.'], ['నాకు నిద్ర వస్తోంది.', 'I am feeling sleepy.'],
    ],
    grammar: { t: 'Feelings come to you', b: 'Use నాకు + feeling + -గా ఉంది: నాకు ఆకలిగా ఉంది. To like something: నాకు ___ అంటే ఇష్టం. To say “don’t”, end the verb in -కండి: భయపడకండి, వెళ్ళకండి.',
      d: [['నాకు ___ ఉంది.', 'ఆకలిగా', ['ఆకలి కాదు', 'ఆకలా'], 'I am hungry.'], ['నాకు తెలుగు ___ ఇష్టం.', 'అంటే', ['మీద', 'కావాలి'], 'I like Telugu.'], ['___ నిద్ర వస్తోంది.', 'నాకు', ['నేను', 'నా'], 'I am feeling sleepy.']] } },

  { title: 'Finding the way',
    words: [
      ['దారి', 'way, path'], ['వీధి', 'street'], ['ఊరు', 'town, village'], ['బస్సు', 'bus'], ['రైలు', 'train'], ['కుడి', 'right (side)'], ['ఎడమ', 'left (side)'],
      ['నేరుగా', 'straight'], ['దూరం', 'distance, far'], ['దగ్గర', 'near, beside'],
    ],
    sentences: [
      ['స్టేషన్ ఎక్కడ ఉంది?', 'Where is the station?'], ['కుడి వైపు తిరగండి.', 'Turn right.'], ['నేరుగా వెళ్ళండి.', 'Go straight.'],
      ['ఊరు ఇక్కడి నుంచి దూరమా?', 'Is the town far from here?'], ['బస్సు ఎప్పుడు వస్తుంది?', 'When will the bus come?'],
    ],
    grammar: { t: 'Asking politely, going to and from', b: '-ండి makes a polite request: వెళ్ళండి, రండి, ఇవ్వండి. “To” is -కి or -కు: ఊరికి, to town. “From” is నుంచి: ఊరి నుంచి, from town.',
      d: [['నేరుగా ___.', 'వెళ్ళండి', ['వెళ్ళాను', 'వెళ్ళింది'], 'Go straight.'], ['ఊరు ఇక్కడి ___ దూరమా?', 'నుంచి', ['మీద', 'కింద'], 'Is the town far from here?'], ['___ వైపు తిరగండి.', 'కుడి', ['దూరం', 'దారి'], 'Turn right.']] } },

  { title: 'Plans and habits',
    words: [
      ['వెళ్తాను', 'I go; I will go'], ['వస్తాను', 'I come; I will come'], ['తింటాను', 'I eat; I will eat'], ['ఇస్తాను', 'I give; I will give'], ['తీసుకుంటాను', 'I take; I will take'],
      ['కలుస్తాను', 'I meet; I will meet'], ['నేర్చుకుంటాను', 'I learn; I will learn'], ['ఉంటాను', 'I stay, live; I will be'], ['నిద్రపోతాను', 'I sleep; I will sleep'], ['రోజూ', 'every day'],
    ],
    sentences: [
      ['రేపు మిమ్మల్ని కలుస్తాను.', 'I will meet you tomorrow.'], ['నేను హైదరాబాద్‌లో ఉంటాను.', 'I live in Hyderabad.'], ['నేను రోజూ తెలుగు నేర్చుకుంటాను.', 'I learn Telugu every day.'],
      ['వెళ్ళొస్తాను.', 'Bye, see you.'], ['మీరు ఎక్కడ ఉంటారు?', 'Where do you live?'],
    ],
    grammar: { t: 'One tense for habit and future', b: '-తాను covers “I do” and “I will do”. A time word tells you which: రోజూ (daily) or రేపు (tomorrow). The negative is short: వెళ్ళను I won’t go, రాను I won’t come, తినను I won’t eat. వెళ్ళొస్తాను means “I’ll go and come back”, because just saying “I’m going” sounds final.',
      d: [['రేపు మిమ్మల్ని ___.', 'కలుస్తాను', ['కలిశాను', 'కలుస్తారు'], 'I will meet you tomorrow.'], ['నేను ___ తెలుగు నేర్చుకుంటాను.', 'రోజూ', ['నిన్న', 'ఎక్కడ'], 'I learn Telugu every day.'], ['నేను రేపు ___. (won’t)', 'రాను', ['వస్తాను', 'వచ్చాను'], 'I won’t come tomorrow.']] } },

  { title: 'Study and work',
    words: [
      ['బడి', 'school'], ['చదువు', 'studies, education'], ['పని', 'work'], ['ఉద్యోగం', 'job'], ['విద్యార్థి', 'student'], ['ఉపాధ్యాయుడు', 'teacher (male)'],
      ['ప్రశ్న', 'question'], ['జవాబు', 'answer'], ['భాష', 'language'], ['అక్షరం', 'letter, syllable'],
    ],
    sentences: [
      ['నేను విద్యార్థిని.', 'I am a student.'], ['మీరు ఏం పని చేస్తారు?', 'What work do you do?'], ['తెలుగు అందమైన భాష.', 'Telugu is a beautiful language.'],
      ['నాకు ఒక ప్రశ్న ఉంది.', 'I have a question.'], ['ఈ అక్షరం రాయండి.', 'Please write this letter.'],
    ],
    grammar: { t: '“I am a…” marks the noun', b: 'When you say what you are, the noun itself takes an “I” ending, usually -ని: నేను విద్యార్థిని. “You are” takes -రు: మీరు విద్యార్థులు. “He is a student” takes nothing: అతను విద్యార్థి.',
      d: [['నేను ___.', 'విద్యార్థిని', ['విద్యార్థి', 'విద్యార్థులు'], 'I am a student.'], ['తెలుగు అందమైన ___.', 'భాష', ['బడి', 'పని'], 'Telugu is a beautiful language.'], ['మీరు ఏం పని ___?', 'చేస్తారు', ['చేస్తాను', 'చేసింది'], 'What work do you do?']] } },

  { title: 'In the kitchen',
    words: [
      ['వంట', 'cooking'], ['నిప్పు', 'fire'], ['గిన్నె', 'bowl, pot'], ['కారం', 'chili heat, spice'], ['తీపి', 'sweet'], ['పులుపు', 'sour'],
      ['వేడి', 'heat, hot'], ['చల్లని', 'cold'], ['కోయండి', 'please cut'], ['వేయండి', 'please put, add'],
    ],
    sentences: [
      ['ఉల్లిపాయ కోయండి.', 'Please cut the onion.'], ['కొంచెం ఉప్పు వేయండి.', 'Please add a little salt.'], ['టీ చాలా వేడిగా ఉంది.', 'The tea is very hot.'],
      ['కూరలో కారం ఎక్కువ.', 'There is too much chili in the curry.'], ['చల్లని నీళ్ళు ఇవ్వండి.', 'Please give cold water.'],
    ],
    grammar: { t: 'Marking the object', b: 'Things usually need no marker: సినిమా చూశాను, “I watched a movie”. People do, with -ని or -ను: రవిని చూశాను, “I saw Ravi”. Pronouns have their own forms: నన్ను me, మిమ్మల్ని you, అతన్ని him.',
      d: [['నేను ___ చూశాను.', 'రవిని', ['రవి', 'రవికి'], 'I saw Ravi.'], ['కొంచెం ఉప్పు ___.', 'వేయండి', ['వేడి', 'కోయండి'], 'Please add a little salt.'], ['రేపు ___ కలుస్తాను.', 'మిమ్మల్ని', ['మీరు', 'మీకు'], 'I will meet you tomorrow.']] } },

  { title: 'Can, must, understand',
    words: [
      ['తెలుసు', 'known; I know (with నాకు)'], ['తెలియదు', 'not known; I don’t know (with నాకు)'], ['అర్థమైంది', 'understood, got it'], ['అర్థం కాలేదు', 'didn’t understand'], ['చదవగలను', 'I can read'],
      ['వెళ్ళాలి', 'must go'], ['చెప్పండి', 'please say, tell'], ['సహాయం', 'help'], ['మళ్ళీ', 'again'], ['నెమ్మదిగా', 'slowly'],
    ],
    sentences: [
      ['నాకు తెలియదు.', 'I don’t know.'], ['నెమ్మదిగా మాట్లాడండి.', 'Please speak slowly.'], ['మళ్ళీ చెప్పండి.', 'Please say it again.'],
      ['నేను తెలుగు చదవగలను.', 'I can read Telugu.'], ['నేను ఇప్పుడు వెళ్ళాలి.', 'I have to go now.'],
    ],
    grammar: { t: 'Can, must, may', b: 'Take the bare verb and add one piece. -గలను is “I can”: చదవగలను. -ాలి is “must”: వెళ్ళాలి. -వచ్చు is “may”: వెళ్ళవచ్చు, “you may go”.',
      d: [['నేను తెలుగు ___.', 'చదవగలను', ['చదవాలా', 'చదవండి'], 'I can read Telugu.'], ['నేను ఇప్పుడు ___.', 'వెళ్ళాలి', ['వెళ్ళాను', 'వెళ్ళండి'], 'I have to go now.'], ['నాకు ___.', 'తెలియదు', ['చెప్పండి', 'మళ్ళీ'], 'I don’t know.']] } },

  { title: 'Joining thoughts',
    words: [
      ['కానీ', 'but'], ['ఎందుకు', 'why'], ['ఎందుకంటే', 'because'], ['కూడా', 'also, too'], ['లేదా', 'or'], ['తర్వాత', 'after, later'], ['ముందు', 'before; in front'],
      ['ప్రతి', 'every'], ['కథ', 'story'], ['అయితే', 'if so, then'],
    ],
    sentences: [
      ['మీరు ఎందుకు నవ్వుతున్నారు?', 'Why are you laughing?'], ['నేను కూడా వస్తాను.', 'I will come too.'], ['వాన వస్తే, నేను రాను.', 'If it rains, I won’t come.'],
      ['తిన్న తర్వాత వెళ్దాం.', 'Let’s go after eating.'], ['నాకు ఇష్టం, కానీ సమయం లేదు.', 'I’d like to, but there is no time.'],
    ],
    grammar: { t: 'If, and then, let’s', b: '-తే means “if”: వస్తే, if it comes. To chain actions, put all but the last verb in the -ి form: తిని వెళ్ళాను, “having eaten, I went”. -దాం is “let’s”: వెళ్దాం, let’s go.',
      d: [['వాన ___, నేను రాను.', 'వస్తే', ['వచ్చి', 'వస్తాను'], 'If it rains, I won’t come.'], ['తిన్న ___ వెళ్దాం.', 'తర్వాత', ['ముందు', 'కానీ'], 'Let’s go after eating.'], ['నేను ___ వస్తాను.', 'కూడా', ['లేదా', 'ఎందుకు'], 'I will come too.']] } },
];
