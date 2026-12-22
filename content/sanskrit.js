// Sanskrit course: simple spoken Sanskrit first, following the conversational ("sambhāṣaṇa") tradition.
// Same format as telugu.js. Romanization (IAST) is generated from the script.

export default [
  { title: 'Hello, my name is…',
    words: [
      ['नमस्ते', 'hello', 'नमः + ते: “a bow to you”.'], ['अहम्', 'I'], ['भवान्', 'you (respectful, to a man)', 'Takes the same verb forms as “he”.'], ['भवती', 'you (respectful, to a woman)'], ['त्वम्', 'you (familiar)'],
      ['मम', 'my'], ['नाम', 'name', 'A distant cousin of the English word.'], ['किम्', 'what'], ['आम्', 'yes'], ['न', 'no, not'], ['धन्यवादः', 'thank you'],
    ],
    sentences: [
      ['मम नाम रविः।', 'My name is Ravi.'], ['भवतः नाम किम्?', 'What is your name? (to a man)'], ['भवत्याः नाम किम्?', 'What is your name? (to a woman)'],
      ['भवान् कथम् अस्ति?', 'How are you? (to a man)'], ['अहं कुशली अस्मि।', 'I am well. (a man speaking)'],
    ],
    grammar: { t: 'Polite “you” acts like “he” or “she”', b: 'भवान् (to a man) and भवती (to a woman) take third-person verbs: भवान् अस्ति, literally “your honour is”. That is good news: learn one verb form and you can speak about others and to them. “Is” can be left out: मम नाम रविः.',
      d: [['मम ___ रविः।', 'नाम', ['किम्', 'आम्'], 'My name is Ravi.'], ['भवान् कथम् ___?', 'अस्ति', ['अस्मि', 'नाम'], 'How are you? (to a man)'], ['अहं कुशली ___।', 'अस्मि', ['अस्ति', 'किम्'], 'I am well.']] } },

  { title: 'Family',
    words: [
      ['माता', 'mother'], ['पिता', 'father'], ['भ्राता', 'brother', 'Compare the English word.'], ['भगिनी', 'sister'], ['पुत्रः', 'son'], ['पुत्री', 'daughter'],
      ['मित्रम्', 'friend'], ['पितामहः', 'paternal grandfather'], ['मातामही', 'maternal grandmother'], ['गृहम्', 'house'],
    ],
    sentences: [
      ['एषा मम माता।', 'This is my mother.'], ['एषः मम पिता।', 'This is my father.'], ['सा मम भगिनी।', 'She is my sister.'],
      ['मम एकः भ्राता अस्ति।', 'I have a brother.'], ['एतत् मम गृहम्।', 'This is my house.'],
    ],
    grammar: { t: 'Three genders for “this” and “that”', b: 'This: एषः (masculine), एषा (feminine), एतत् (neuter). That: सः, सा, तत्. Match the noun: एषः पिता, एषा माता, एतत् गृहम्. सः and सा also mean “he” and “she”.',
      d: [['___ मम माता।', 'एषा', ['एषः', 'एतत्'], 'This is my mother.'], ['___ मम गृहम्।', 'एतत्', ['एषः', 'एषा'], 'This is my house.'], ['___ मम पिता।', 'एषः', ['एषा', 'सा'], 'This is my father.']] } },

  { title: 'This, that, what',
    words: [
      ['एतत्', 'this (neuter)'], ['तत्', 'that (neuter)'], ['कः', 'who (man), which (masculine)'], ['का', 'who (woman), which (feminine)'], ['पुस्तकम्', 'book'],
      ['लेखनी', 'pen'], ['जलम्', 'water'], ['आसन्दः', 'chair'], ['उत्पीठिका', 'table'], ['द्वारम्', 'door'],
    ],
    sentences: [
      ['एतत् पुस्तकम्।', 'This is a book.'], ['तत् किम्?', 'What is that?'], ['एषा मम लेखनी।', 'This is my pen.'], ['सः कः?', 'Who is he?'], ['एषः आसन्दः न अस्ति।', 'This is not a chair.'],
    ],
    grammar: { t: 'Endings tell you the gender', b: 'Most nouns show it in the last sound. -ः is masculine: आसन्दः. -आ or -ई is feminine: उत्पीठिका, लेखनी. -म् is neuter: पुस्तकम्. The question word matches too: कः, का, किम्.',
      d: [['सः ___?', 'कः', ['का', 'किम्'], 'Who is he?'], ['तत् ___?', 'किम्', ['कः', 'का'], 'What is that?'], ['एषा मम ___।', 'लेखनी', ['पुस्तकम्', 'आसन्दः'], 'This is my pen.']] } },

  { title: 'Counting to ten',
    words: [
      ['एकम्', 'one'], ['द्वे', 'two'], ['त्रीणि', 'three'], ['चत्वारि', 'four'], ['पञ्च', 'five'], ['षट्', 'six'], ['सप्त', 'seven', 'Compare “septem” in Latin.'],
      ['अष्ट', 'eight'], ['नव', 'nine'], ['दश', 'ten'], ['कति', 'how many'],
    ],
    sentences: [
      ['कति पुस्तकानि सन्ति?', 'How many books are there?'], ['त्रीणि पुस्तकानि सन्ति।', 'There are three books.'], ['मम द्वे नेत्रे स्तः।', 'I have two eyes.'],
      ['पञ्च फलानि ददातु।', 'Please give five fruits.'], ['गृहे दश जनाः सन्ति।', 'There are ten people in the house.'],
    ],
    grammar: { t: 'One, two, many', b: 'Sanskrit has a special form for exactly two. One fruit: फलम् अस्ति. Two fruits: फले स्तः. Three or more: फलानि सन्ति. Both the noun and the verb change.',
      d: [['त्रीणि पुस्तकानि ___।', 'सन्ति', ['अस्ति', 'स्तः'], 'There are three books.'], ['मम द्वे नेत्रे ___।', 'स्तः', ['अस्ति', 'सन्ति'], 'I have two eyes.'], ['___ पुस्तकानि सन्ति?', 'कति', ['कः', 'किम्'], 'How many books are there?']] } },

  { title: 'Food and wanting',
    words: [
      ['अन्नम्', 'food, cooked rice'], ['सूपः', 'dal, soup'], ['शाकम्', 'vegetable, curry'], ['दधि', 'yogurt'], ['क्षीरम्', 'milk'], ['फलम्', 'fruit'], ['लवणम्', 'salt'],
      ['मधुरम्', 'sweet'], ['आवश्यकम्', 'needed'], ['मास्तु', 'no thanks; let it not be'],
    ],
    sentences: [
      ['मम जलम् आवश्यकम्।', 'I need water.'], ['क्षीरं मास्तु।', 'No milk, thanks.'], ['किञ्चित् शाकं ददातु।', 'Please give a little curry.'], ['फलं मधुरम् अस्ति।', 'The fruit is sweet.'], ['भवतः किम् आवश्यकम्?', 'What do you need? (to a man)'],
    ],
    grammar: { t: 'म् turns into a dot', b: 'When a word ends in म् and the next one starts with a consonant, write a dot: फलम् + मधुरम् is फलं मधुरम्. Before a vowel it stays: जलम् आवश्यकम्. At the end of a sentence it stays too.',
      d: [['___ मास्तु।', 'क्षीरं', ['क्षीरः', 'क्षीरे'], 'No milk, thanks.'], ['मम ___ आवश्यकम्।', 'जलम्', ['जले', 'जलः'], 'I need water.'], ['फलं ___ अस्ति।', 'मधुरम्', ['मास्तु', 'ददातु'], 'The fruit is sweet.']] } },

  { title: 'Where things are',
    words: [
      ['प्रकोष्ठः', 'room'], ['पाकशाला', 'kitchen', 'पाक (cooking) + शाला (hall).'], ['वातायनम्', 'window', 'वात (wind) + अयनम् (path): the wind’s way in.'], ['कुत्र', 'where'], ['अत्र', 'here'], ['तत्र', 'there'],
      ['अस्ति', 'is'], ['उपरि', 'on, above'], ['अधः', 'under, below'], ['अन्तः', 'inside'],
    ],
    sentences: [
      ['पुस्तकं कुत्र अस्ति?', 'Where is the book?'], ['पुस्तकम् उत्पीठिकायाः उपरि अस्ति।', 'The book is on the table.'], ['माता पाकशालायाम् अस्ति।', 'Mother is in the kitchen.'],
      ['लेखनी आसन्दस्य अधः अस्ति।', 'The pen is under the chair.'], ['अहम् अत्र अस्मि।', 'I am here.'],
    ],
    grammar: { t: '“In” and “of” are endings', b: 'In: गृहम् becomes गृहे (in the house), पाकशाला becomes पाकशालायाम् (in the kitchen). Of: आसन्दः becomes आसन्दस्य, उत्पीठिका becomes उत्पीठिकायाः. “On” and “under” need the “of” form: आसन्दस्य अधः, “below of the chair”.',
      d: [['माता ___ अस्ति।', 'पाकशालायाम्', ['पाकशाला', 'पाकशालायाः'], 'Mother is in the kitchen.'], ['लेखनी ___ अधः अस्ति।', 'आसन्दस्य', ['आसन्दः', 'आसन्दे'], 'The pen is under the chair.'], ['पुस्तकं ___ अस्ति?', 'कुत्र', ['कः', 'तत्र'], 'Where is the book?']] } },

  { title: 'What I am doing',
    words: [
      ['गच्छामि', 'I go'], ['आगच्छामि', 'I come', 'आ- reverses “go” into “come”.'], ['खादामि', 'I eat'], ['पिबामि', 'I drink'], ['पठामि', 'I read, study'], ['लिखामि', 'I write'],
      ['पश्यामि', 'I see'], ['वदामि', 'I speak'], ['करोमि', 'I do'], ['शृणोमि', 'I listen'],
    ],
    sentences: [
      ['अहं गृहं गच्छामि।', 'I am going home.'], ['भवान् किं करोति?', 'What are you doing? (to a man)'], ['अहं पुस्तकं पठामि।', 'I am reading a book.'], ['भगिनी क्षीरं पिबति।', 'Sister is drinking milk.'], ['पिता पत्रं लिखति।', 'Father is writing a letter.'],
    ],
    grammar: { t: 'Verb endings', b: 'पठामि I read, पठसि you read (familiar), पठति he, she or polite-you reads. More than two: पठामः we read, पठन्ति they read. The thing acted on takes -म्: ग्रामः becomes ग्रामम्. Word order is free, but the verb usually comes last.',
      d: [['अहं पुस्तकं ___।', 'पठामि', ['पठति', 'पठन्ति'], 'I am reading a book.'], ['भगिनी क्षीरं ___।', 'पिबति', ['पिबामि', 'पिबसि'], 'Sister is drinking milk.'], ['भवान् किं ___?', 'करोति', ['करोमि', 'करोषि'], 'What are you doing? (to a man)']] } },

  { title: 'Colors and describing',
    words: [
      ['रक्तः', 'red'], ['श्वेतः', 'white'], ['कृष्णः', 'black'], ['पीतः', 'yellow'], ['हरितः', 'green'], ['नीलः', 'blue'], ['विशालः', 'big, vast'], ['लघु', 'small, light'], ['उत्तमः', 'excellent, very good'], ['नूतनः', 'new'],
    ],
    sentences: [
      ['एतत् विशालं गृहम्।', 'This is a big house.'], ['मम नूतनं पुस्तकम् आवश्यकम्।', 'I need a new book.'], ['आकाशः नीलः अस्ति।', 'The sky is blue.'], ['पुष्पं रक्तम् अस्ति।', 'The flower is red.'], ['सः उत्तमः पुरुषः।', 'He is a very good man.'],
    ],
    grammar: { t: 'Adjectives copy the noun', b: 'An adjective takes the gender, number and case of its noun: नीलः आकाशः, नीला लेखनी, नीलं पुष्पम्. This is why word order can be free: matching endings show what belongs together.',
      d: [['आकाशः ___ अस्ति।', 'नीलः', ['नीला', 'नीलम्'], 'The sky is blue.'], ['पुष्पं ___ अस्ति।', 'रक्तम्', ['रक्तः', 'रक्ता'], 'The flower is red.'], ['एषा लेखनी ___ अस्ति।', 'नूतना', ['नूतनः', 'नूतनम्'], 'This pen is new.']] } },

  { title: 'Body and health',
    words: [
      ['शिरः', 'head'], ['नेत्रम्', 'eye'], ['कर्णः', 'ear'], ['नासिका', 'nose'], ['मुखम्', 'mouth, face'], ['हस्तः', 'hand'], ['पादः', 'foot'], ['उदरम्', 'stomach'], ['वेदना', 'pain'], ['औषधम्', 'medicine'],
    ],
    sentences: [
      ['मम शिरोवेदना अस्ति।', 'I have a headache.'], ['मम पादे वेदना अस्ति।', 'My foot hurts.'], ['औषधं स्वीकरोतु।', 'Please take the medicine.'], ['हस्तौ प्रक्षालयतु।', 'Please wash your hands.'], ['भवतः नेत्रे सुन्दरे स्तः।', 'Your eyes are beautiful. (to a man)'],
    ],
    grammar: { t: 'Pairs use the dual', b: 'Hands, eyes and feet come in twos, so the dual is everyday grammar. Masculine -ः becomes -औ: हस्तः, हस्तौ. Neuter -म् becomes -ए: नेत्रम्, नेत्रे. The matching verb is स्तः.',
      d: [['___ प्रक्षालयतु।', 'हस्तौ', ['हस्तः', 'हस्तस्य'], 'Please wash your hands.'], ['भवतः ___ सुन्दरे स्तः।', 'नेत्रे', ['नेत्रम्', 'नेत्राणि'], 'Your eyes are beautiful.'], ['मम ___ वेदना अस्ति।', 'पादे', ['पादः', 'पादौ'], 'My foot hurts.']] } },

  { title: 'Time and days',
    words: [
      ['इदानीम्', 'now'], ['अद्य', 'today'], ['ह्यः', 'yesterday'], ['श्वः', 'tomorrow'], ['प्रातः', 'in the morning'], ['सायम्', 'in the evening'], ['रात्रिः', 'night'], ['घण्टा', 'hour; bell'], ['सप्ताहः', 'week', 'सप्त (seven) + अहः (day).'], ['समयः', 'time'],
    ],
    sentences: [
      ['इदानीं कः समयः?', 'What time is it now?'], ['अद्य सोमवासरः।', 'Today is Monday.'], ['श्वः प्रातः आगच्छतु।', 'Please come tomorrow morning.'], ['अहं सायं षड्वादने आगच्छामि।', 'I am coming at six in the evening.'], ['भवान् कदा गच्छति?', 'When are you going? (to a man)'],
    ],
    grammar: { t: 'Words that never change', b: 'अद्य, श्वः, ह्यः, इदानीम्, अत्र and कदा are indeclinable: no endings to learn. Clock time is number + वादने: षड्वादने, at six. Weekdays end in वासरः: सोम, मङ्गल, बुध, गुरु, शुक्र, शनि, भानु, Monday to Sunday.',
      d: [['___ सोमवासरः।', 'अद्य', ['कदा', 'समयः'], 'Today is Monday.'], ['___ प्रातः आगच्छतु।', 'श्वः', ['ह्यः', 'कदा'], 'Please come tomorrow morning.'], ['भवान् ___ गच्छति?', 'कदा', ['अद्य', 'कः'], 'When are you going?']] } },

  { title: 'Outdoors',
    words: [
      ['वृक्षः', 'tree'], ['पुष्पम्', 'flower'], ['पत्रम्', 'leaf; letter'], ['नदी', 'river'], ['पर्वतः', 'mountain'], ['आकाशः', 'sky'], ['सूर्यः', 'sun'], ['चन्द्रः', 'moon'], ['वृष्टिः', 'rain'], ['वायुः', 'wind, air'],
    ],
    sentences: [
      ['वृष्टिः भवति।', 'It is raining.'], ['आकाशे चन्द्रः अस्ति।', 'The moon is in the sky.'], ['वृक्षस्य अधः उपविशतु।', 'Please sit under the tree.'], ['नदी विशाला अस्ति।', 'The river is vast.'], ['सूर्यः उदेति।', 'The sun is rising.'],
    ],
    grammar: { t: 'Noun families', b: 'Nouns follow a pattern set by their last sound. Learn one model and you know hundreds: रामः for -अ masculine, फलम् for -अ neuter, माला for -आ feminine, नदी for -ई feminine. “Of” in each family: रामस्य, फलस्य, मालायाः, नद्याः.',
      d: [['___ अधः उपविशतु।', 'वृक्षस्य', ['वृक्षः', 'वृक्षे'], 'Please sit under the tree.'], ['___ चन्द्रः अस्ति।', 'आकाशे', ['आकाशः', 'आकाशस्य'], 'The moon is in the sky.'], ['नदी ___ अस्ति।', 'विशाला', ['विशालः', 'विशालम्'], 'The river is vast.']] } },

  { title: 'What happened',
    words: [
      ['गतवान्', 'went (a man)', 'A woman says गतवती.'], ['आगतवान्', 'came (a man)'], ['खादितवान्', 'ate (a man)'], ['पीतवान्', 'drank (a man)'], ['पठितवान्', 'read (a man, past)'], ['लिखितवान्', 'wrote (a man)'], ['दृष्टवान्', 'saw (a man)'], ['उक्तवान्', 'said (a man)'], ['कृतवान्', 'did (a man)'], ['श्रुतवान्', 'heard (a man)'],
    ],
    sentences: [
      ['ह्यः अहं चलच्चित्रं दृष्टवान्।', 'I saw a movie yesterday. (a man speaking)'], ['भवान् भोजनं कृतवान् किम्?', 'Have you eaten? (to a man)'], ['माता ग्रामं गतवती।', 'Mother went to the village.'], ['कः आगतवान्?', 'Who came?'], ['अहं पत्रं लिखितवान्।', 'I wrote a letter. (a man speaking)'],
    ],
    grammar: { t: 'An easy past tense', b: 'Spoken Sanskrit uses one form for I, you and he: -तवान् for a man, -तवती for a woman. अहं गतवान्, सः गतवान्, सा गतवती. In books you will also meet अगच्छत्, “he went”, with अ- in front.',
      d: [['माता ग्रामं ___।', 'गतवती', ['गतवान्', 'गच्छामि'], 'Mother went to the village.'], ['कः ___?', 'आगतवान्', ['आगतवती', 'आगच्छामि'], 'Who came?'], ['___ अहं चलच्चित्रं दृष्टवान्।', 'ह्यः', ['श्वः', 'कदा'], 'I saw a movie yesterday.']] } },

  { title: 'At the market',
    words: [
      ['धनम्', 'money, wealth'], ['मूल्यम्', 'price'], ['कियत्', 'how much'], ['आपणः', 'shop'], ['वस्तु', 'thing, item'], ['विंशतिः', 'twenty'], ['पञ्चाशत्', 'fifty'], ['शतम्', 'hundred'], ['सहस्रम्', 'thousand'], ['अधिकम्', 'more, too much'], ['अल्पम्', 'little, few'],
    ],
    sentences: [
      ['एतस्य मूल्यं कियत्?', 'How much does this cost?'], ['मूल्यम् अधिकम् अस्ति।', 'The price is high.'], ['किञ्चित् न्यूनं करोतु।', 'Please bring it down a little.'], ['द्वे फले ददातु।', 'Please give two fruits.'], ['मम समीपे धनं नास्ति।', 'I don’t have money on me.'],
    ],
    grammar: { t: 'Words that melt together: sandhi', b: 'When vowels meet, they merge. न + अस्ति is नास्ति, “is not”. अ or आ + अ or आ gives आ. अ + इ gives ए, and अ + उ gives ओ: सूर्य + उदयः is सूर्योदयः, sunrise. Spoken Sanskrit keeps words apart; books join them.',
      d: [['मम समीपे धनं ___।', 'नास्ति', ['नअस्ति', 'सन्ति'], 'I don’t have money on me.'], ['एतस्य मूल्यं ___?', 'कियत्', ['कति', 'कः'], 'How much does this cost?'], ['सूर्य + उदयः = ___', 'सूर्योदयः', ['सूर्यौदयः', 'सूर्यादयः'], 'sunrise']] } },

  { title: 'Feelings',
    words: [
      ['आनन्दः', 'joy'], ['कोपः', 'anger'], ['भयम्', 'fear'], ['दुःखम्', 'sorrow'], ['प्रेम', 'love'], ['रोचते', 'is pleasing, is liked'], ['बुभुक्षा', 'hunger'], ['पिपासा', 'thirst'], ['निद्रा', 'sleep'], ['श्रान्तः', 'tired (a man)'],
    ],
    sentences: [
      ['मम बुभुक्षा अस्ति।', 'I am hungry.'], ['मह्यं संस्कृतं रोचते।', 'I like Sanskrit.'], ['मम महान् आनन्दः।', 'I am very happy.'], ['भयं मास्तु।', 'Don’t be afraid.'], ['अहं श्रान्तः अस्मि।', 'I am tired. (a man speaking)'],
    ],
    grammar: { t: 'Liking: “to me it shines”', b: 'With रोचते, the person takes the “to” form and the liked thing is the subject: मह्यं संस्कृतं रोचते, “to me Sanskrit is pleasing”. To you: भवते (to a man), भवत्यै (to a woman). Telugu నాకు ఇష్టం works the same way.',
      d: [['___ संस्कृतं रोचते।', 'मह्यं', ['अहं', 'मम'], 'I like Sanskrit.'], ['___ बुभुक्षा अस्ति।', 'मम', ['अहं', 'मह्यं'], 'I am hungry.'], ['अहं ___ अस्मि।', 'श्रान्तः', ['निद्रा', 'भयम्'], 'I am tired. (a man speaking)']] } },

  { title: 'Finding the way',
    words: [
      ['मार्गः', 'road, way'], ['वीथी', 'street'], ['ग्रामः', 'village'], ['नगरम्', 'city'], ['यानम्', 'vehicle'], ['दक्षिणतः', 'to the right'], ['वामतः', 'to the left'], ['सरलम्', 'straight; simple'], ['दूरम्', 'far'], ['समीपम्', 'near'],
    ],
    sentences: [
      ['मन्दिरं कुत्र अस्ति?', 'Where is the temple?'], ['दक्षिणतः गच्छतु।', 'Go right.'], ['सरलं गच्छतु।', 'Go straight.'], ['नगरम् इतः दूरम् अस्ति किम्?', 'Is the city far from here?'], ['यानं कदा आगच्छति?', 'When does the vehicle come?'],
    ],
    grammar: { t: 'Polite requests and “from”', b: 'Swap -ति for -तु to ask politely: गच्छति he goes, गच्छतु please go. -तः means “from” or “on the side of”: इतः from here, ग्रामतः from the village, वामतः on the left. To ask yes or no, add किम् at the end.',
      d: [['सरलं ___।', 'गच्छतु', ['गच्छति', 'गच्छामि'], 'Go straight.'], ['नगरम् ___ दूरम् अस्ति किम्?', 'इतः', ['कुत्र', 'कदा'], 'Is the city far from here?'], ['___ गच्छतु।', 'दक्षिणतः', ['मार्गः', 'दूरम्'], 'Go right.']] } },

  { title: 'Plans and habits',
    words: [
      ['गमिष्यामि', 'I will go'], ['आगमिष्यामि', 'I will come'], ['खादिष्यामि', 'I will eat'], ['दास्यामि', 'I will give'], ['पठिष्यामि', 'I will read, study'], ['करिष्यामि', 'I will do'], ['वसामि', 'I live, reside'], ['प्रतिदिनम्', 'every day'], ['पुनः', 'again'], ['मिलामः', 'we meet; see you'],
    ],
    sentences: [
      ['अहं श्वः गमिष्यामि।', 'I will go tomorrow.'], ['अहं नगरे वसामि।', 'I live in the city.'], ['अहं प्रतिदिनं संस्कृतं पठामि।', 'I study Sanskrit every day.'], ['पुनः मिलामः।', 'See you again.'], ['भवान् कुत्र वसति?', 'Where do you live? (to a man)'],
    ],
    grammar: { t: 'Future: slip in -ष्य-', b: 'Put -स्य- or -इष्य- before the usual endings. पठामि becomes पठिष्यामि; करोति becomes करिष्यति. Some stems shift: गच्छामि becomes गमिष्यामि. The endings are the ones you already know.',
      d: [['अहं श्वः ___।', 'गमिष्यामि', ['गतवान्', 'गच्छतु'], 'I will go tomorrow.'], ['अहं नगरे ___।', 'वसामि', ['वसति', 'मिलामः'], 'I live in the city.'], ['अहं ___ संस्कृतं पठामि।', 'प्रतिदिनं', ['ह्यः', 'कुत्र'], 'I study Sanskrit every day.']] } },

  { title: 'Study and work',
    words: [
      ['विद्यालयः', 'school', 'विद्या (knowledge) + आलयः (home).'], ['अध्ययनम्', 'study'], ['कार्यम्', 'work, task'], ['उद्योगः', 'job, industry'], ['छात्रः', 'student (male)'], ['शिक्षकः', 'teacher (male)'], ['प्रश्नः', 'question'], ['उत्तरम्', 'answer'], ['भाषा', 'language'], ['अक्षरम्', 'letter, syllable', 'Literally “that which does not perish”.'],
    ],
    sentences: [
      ['अहं छात्रः अस्मि।', 'I am a student. (a man speaking)'], ['भवान् किं कार्यं करोति?', 'What work do you do? (to a man)'], ['संस्कृतं सुन्दरी भाषा।', 'Sanskrit is a beautiful language.'], ['मम एकः प्रश्नः अस्ति।', 'I have a question.'], ['एतत् अक्षरं लिखतु।', 'Please write this letter.'],
    ],
    grammar: { t: 'Compounds: building long words', b: 'Sanskrit glues stems together, and only the last one takes an ending. विद्या + आलयः is विद्यालयः, home of knowledge. राज + पुत्रः is राजपुत्रः, king’s son. Read a long word from the right: the last part says what it is.',
      d: [['विद्या + आलयः = ___', 'विद्यालयः', ['विद्यायालयः', 'विद्यौलयः'], 'school'], ['राज + पुत्रः = ___', 'राजपुत्रः', ['राजःपुत्रः', 'पुत्रराजः'], 'king’s son'], ['मम एकः ___ अस्ति।', 'प्रश्नः', ['उत्तरम्', 'भाषा'], 'I have a question.']] } },

  { title: 'In the kitchen',
    words: [
      ['पाकः', 'cooking'], ['अग्निः', 'fire', 'Compare “ignite”.'], ['पात्रम्', 'pot, vessel'], ['शर्करा', 'sugar', 'English “sugar” traces back to this word.'], ['आम्लम्', 'sour'], ['उष्णम्', 'hot'], ['शीतलम्', 'cold, cool'], ['स्वादु', 'tasty'], ['कर्तयतु', 'please cut'], ['योजयतु', 'please add'],
    ],
    sentences: [
      ['शाकं कर्तयतु।', 'Please cut the vegetable.'], ['किञ्चित् लवणं योजयतु।', 'Please add a little salt.'], ['जलम् उष्णम् अस्ति।', 'The water is hot.'], ['भोजनं स्वादु अस्ति।', 'The meal is tasty.'], ['शीतलं जलं ददातु।', 'Please give cold water.'],
    ],
    grammar: { t: '“With” and “by”', b: 'The tool takes -एन or -या: हस्तः becomes हस्तेन (by hand), लेखनी becomes लेखन्या (with a pen). For company, add सह, “together with”: मित्रेण सह, with a friend.',
      d: [['अहं ___ खादामि।', 'हस्तेन', ['हस्तः', 'हस्ते'], 'I eat with my hand.'], ['मित्रेण ___ गच्छामि।', 'सह', ['उपरि', 'अधः'], 'I go with a friend.'], ['किञ्चित् लवणं ___।', 'योजयतु', ['कर्तयतु', 'उष्णम्'], 'Please add a little salt.']] } },

  { title: 'Can, want, understand',
    words: [
      ['शक्नोमि', 'I can'], ['इच्छामि', 'I want, wish'], ['जानामि', 'I know'], ['अवगतम्', 'understood'], ['कृपया', 'please, kindly'], ['साहाय्यम्', 'help'], ['मन्दम्', 'slowly'], ['वक्तुम्', 'to speak'], ['पठितुम्', 'to read'], ['गन्तुम्', 'to go'],
    ],
    sentences: [
      ['अहं न जानामि।', 'I don’t know.'], ['कृपया मन्दं वदतु।', 'Please speak slowly.'], ['पुनः वदतु।', 'Please say it again.'], ['अहं संस्कृतं पठितुं शक्नोमि।', 'I can read Sanskrit.'], ['अहं गृहं गन्तुम् इच्छामि।', 'I want to go home.'],
    ],
    grammar: { t: '“To do” ends in -तुम्', b: 'Pair the -तुम् form with शक्नोमि (I can) or इच्छामि (I want): पठितुं शक्नोमि, गन्तुम् इच्छामि. With polite you, he or she: शक्नोति, इच्छति.',
      d: [['अहं संस्कृतं ___ शक्नोमि।', 'पठितुं', ['पठामि', 'पठति'], 'I can read Sanskrit.'], ['अहं गृहं गन्तुम् ___।', 'इच्छामि', ['जानामि', 'वदतु'], 'I want to go home.'], ['कृपया ___ वदतु।', 'मन्दं', ['गन्तुम्', 'साहाय्यम्'], 'Please speak slowly.']] } },

  { title: 'Joining thoughts',
    words: [
      ['च', 'and', 'Comes after the words it joins: रामः सीता च.'], ['परन्तु', 'but'], ['किमर्थम्', 'why, for what purpose'], ['यतः', 'because, since'], ['अपि', 'also, even'], ['वा', 'or', 'Comes after the word, like च.'], ['अनन्तरम्', 'after'], ['पूर्वम्', 'before'], ['यदि', 'if'], ['तर्हि', 'then, in that case'],
    ],
    sentences: [
      ['भवान् किमर्थं हसति?', 'Why are you laughing? (to a man)'], ['अहम् अपि आगच्छामि।', 'I am coming too.'], ['यदि वृष्टिः भवति तर्हि अहं न आगच्छामि।', 'If it rains, then I am not coming.'], ['भोजनस्य अनन्तरं गच्छामः।', 'We go after the meal.'], ['रामः सीता च वनं गच्छतः।', 'Rama and Sita go to the forest.'],
    ],
    grammar: { t: 'Having done this, he does that', b: 'To chain actions, use -त्वा for all but the last: पठित्वा having read, गत्वा having gone, खादित्वा having eaten. खादित्वा गच्छामि, “having eaten, I go”. With a prefix, use -य: आगत्य, having come.',
      d: [['अहं ___ गच्छामि।', 'खादित्वा', ['खादामि', 'खादतु'], 'Having eaten, I go.'], ['यदि वृष्टिः भवति ___ अहं न आगच्छामि।', 'तर्हि', ['यतः', 'वा'], 'If it rains, then I am not coming.'], ['रामः सीता ___ वनं गच्छतः।', 'च', ['वा', 'न'], 'Rama and Sita go to the forest.']] } },
];
