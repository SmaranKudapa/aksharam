// Short readings. Each opens once its unit is reached. lines: [text, English]
// Verses are traditional and in the public domain.
export const READERS = {
  te: [
    { id: 'te-home', unit: 6, title: 'మా ఇల్లు', en: 'Our house', lines: [
      ['ఇది మా ఇల్లు.', 'This is our house.'], ['మా ఇల్లు చిన్నది.', 'Our house is small.'], ['అమ్మ వంటగదిలో ఉంది.', 'Mother is in the kitchen.'], ['నాన్న ఇక్కడ ఉన్నారు.', 'Father is here.'], ['బల్ల మీద ఒక పండు ఉంది.', 'There is a fruit on the table.'], ['నాకు పండు కావాలి.', 'I want the fruit.']] },
    { id: 'te-mango', unit: 12, title: 'మామిడి చెట్టు', en: 'The mango tree', lines: [
      ['మా ఊరిలో ఒక పెద్ద మామిడి చెట్టు ఉంది.', 'There is a big mango tree in our village.'], ['నిన్న నేను, తమ్ముడు అక్కడికి వెళ్ళాం.', 'Yesterday my younger brother and I went there.'], ['చెట్టు కింద తాత కూర్చున్నారు.', 'Grandfather was sitting under the tree.'], ['తాత ఒక కథ చెప్పారు.', 'Grandfather told a story.'], ['మేము రెండు పండ్లు తిన్నాం.', 'We ate two fruits.'], ['సాయంత్రం ఇంటికి వచ్చాం.', 'In the evening we came home.']] },
    { id: 'te-market', unit: 13, title: 'సంతలో', en: 'At the market', lines: [
      ['ఈ మామిడి పండ్లు ఎంత?', 'How much are these mangoes?'], ['కిలో వంద రూపాయలు.', 'A hundred rupees a kilo.'], ['చాలా ఎక్కువ! కొంచెం తగ్గించండి.', 'Too much! Bring it down a little.'], ['సరే, ఎనభై ఇవ్వండి.', 'All right, give eighty.'], ['రెండు కిలోలు ఇవ్వండి.', 'Give me two kilos.'], ['తీసుకోండి. మళ్ళీ రండి!', 'Here you are. Come again!']] },
    { id: 'te-crow', unit: 16, title: 'దాహం వేసిన కాకి', en: 'The thirsty crow', lines: [
      ['ఒక కాకికి చాలా దాహం వేసింది.', 'A crow was very thirsty.'], ['ఒక కుండలో కొంచెం నీళ్ళు ఉన్నాయి.', 'There was a little water in a pot.'], ['నీళ్ళు చాలా కింద ఉన్నాయి.', 'The water was very low.'], ['కాకి చిన్న రాళ్ళు తెచ్చింది.', 'The crow brought small stones.'], ['రాళ్ళను కుండలో వేసింది.', 'It dropped the stones into the pot.'], ['నీళ్ళు పైకి వచ్చాయి.', 'The water came up.'], ['కాకి నీళ్ళు తాగింది.', 'The crow drank the water.']] },
    { id: 'te-lion', unit: 20, title: 'సింహం, చిట్టెలుక', en: 'The lion and the mouse', lines: [
      ['ఒక అడవిలో ఒక సింహం ఉండేది.', 'In a forest there lived a lion.'], ['ఒక రోజు ఒక చిట్టెలుక దాన్ని నిద్ర లేపింది.', 'One day a little mouse woke it from sleep.'], ['సింహానికి కోపం వచ్చింది.', 'The lion got angry.'], ['“నన్ను వదిలేయండి, ఒక రోజు మీకు సహాయం చేస్తాను” అని ఎలుక చెప్పింది.', '“Let me go, and one day I will help you,” said the mouse.'], ['సింహం నవ్వి వదిలేసింది.', 'The lion laughed and let it go.'], ['కొన్ని రోజుల తర్వాత సింహం వలలో చిక్కుకుంది.', 'Some days later the lion was caught in a net.'], ['ఎలుక వలను కొరికి సింహాన్ని కాపాడింది.', 'The mouse bit through the net and saved the lion.'], ['చిన్నవాళ్ళు కూడా పెద్ద సహాయం చేయగలరు.', 'Even the small can give great help.']] },
    { id: 'te-vemana', unit: 20, title: 'వేమన పద్యం', en: 'A verse by Vemana', lines: [
      ['ఉప్పు కప్పురంబు నొక్కపోలిక నుండు', 'Salt and camphor look alike;'], ['చూడ చూడ రుచుల జాడ వేరు', 'look closer, and the taste differs.'], ['పురుషులందు పుణ్యపురుషులు వేరయ', 'Among people, the truly good stand apart.'], ['విశ్వదాభిరామ వినుర వేమ', 'Beloved of the Giver of all, listen, Vema.']] },
  ],
  sa: [
    { id: 'sa-home', unit: 6, title: 'मम गृहम्', en: 'My house', lines: [
      ['एतत् मम गृहम्।', 'This is my house.'], ['मम गृहं लघु अस्ति।', 'My house is small.'], ['माता पाकशालायाम् अस्ति।', 'Mother is in the kitchen.'], ['पिता अत्र अस्ति।', 'Father is here.'], ['उत्पीठिकायाः उपरि फलम् अस्ति।', 'There is a fruit on the table.'], ['मम फलम् आवश्यकम्।', 'I need the fruit.']] },
    { id: 'sa-mango', unit: 12, title: 'आम्रवृक्षः', en: 'The mango tree', lines: [
      ['मम ग्रामे एकः विशालः आम्रवृक्षः अस्ति।', 'In my village there is a big mango tree.'], ['ह्यः अहं भ्रात्रा सह तत्र गतवान्।', 'Yesterday I went there with my brother.'], ['वृक्षस्य अधः पितामहः आसीत्।', 'Grandfather was under the tree.'], ['पितामहः एकां कथाम् उक्तवान्।', 'Grandfather told a story.'], ['अहं द्वे फले खादितवान्।', 'I ate two fruits.'], ['सायम् अहं गृहम् आगतवान्।', 'In the evening I came home.']] },
    { id: 'sa-market', unit: 13, title: 'आपणे', en: 'In the shop', lines: [
      ['एतेषां फलानां मूल्यं कियत्?', 'What is the price of these fruits?'], ['शतं रूप्यकाणि।', 'A hundred rupees.'], ['मूल्यम् अधिकम् अस्ति। किञ्चित् न्यूनं करोतु।', 'The price is high. Bring it down a little.'], ['अस्तु, नवतिः रूप्यकाणि।', 'All right, ninety rupees.'], ['पञ्च फलानि ददातु।', 'Give me five fruits.'], ['स्वीकरोतु। पुनः आगच्छतु।', 'Here you are. Come again.']] },
    { id: 'sa-crow', unit: 16, title: 'तृषितः काकः', en: 'The thirsty crow', lines: [
      ['एकः काकः आसीत्।', 'There was a crow.'], ['सः बहु तृषितः आसीत्।', 'He was very thirsty.'], ['सः एकं घटं दृष्टवान्।', 'He saw a pot.'], ['घटे अल्पं जलम् आसीत्।', 'In the pot there was little water.'], ['काकः शिलाखण्डान् घटे क्षिप्तवान्।', 'The crow threw pebbles into the pot.'], ['जलम् उपरि आगतम्।', 'The water came up.'], ['काकः जलं पीत्वा गतवान्।', 'Having drunk the water, the crow left.']] },
    { id: 'sa-vidya', unit: 17, title: 'विद्या ददाति विनयम्', en: 'What learning gives', lines: [
      ['विद्या ददाति विनयं', 'Learning gives humility;'], ['विनयाद् याति पात्रताम्।', 'from humility one becomes worthy.'], ['पात्रत्वाद् धनम् आप्नोति', 'From worthiness one gains wealth;'], ['धनाद् धर्मं ततः सुखम्॥', 'from wealth, right action; from that, happiness.']] },
    { id: 'sa-udyama', unit: 20, title: 'उद्यमः', en: 'Effort', lines: [
      ['उद्यमेन हि सिध्यन्ति', 'By effort alone'], ['कार्याणि न मनोरथैः।', 'do tasks succeed, not by wishes.'], ['न हि सुप्तस्य सिंहस्य', 'Into a sleeping lion’s'], ['प्रविशन्ति मुखे मृगाः॥', 'mouth, deer do not walk.']] },
  ],
};

// Words the two languages share. [Telugu, Sanskrit, English, what to notice]
export const TWINS = [
  ['పుస్తకం', 'पुस्तकम्', 'book'], ['ఆకాశం', 'आकाशः', 'sky'], ['సూర్యుడు', 'सूर्यः', 'sun', '-ः on a “he” word often becomes -ుడు'],
  ['చంద్రుడు', 'चन्द्रः', 'moon', '-ः becomes -ుడు again'], ['నది', 'नदी', 'river', 'final long ī shortens in Telugu'], ['సమయం', 'समयः', 'time', '-ः on a thing becomes -ం'],
  ['భాష', 'भाषा', 'language', 'final long ā shortens'], ['అక్షరం', 'अक्षरम्', 'letter'], ['ప్రశ్న', 'प्रश्नः', 'question'], ['కోపం', 'कोपः', 'anger'], ['భయం', 'भयम्', 'fear'],
  ['ప్రేమ', 'प्रेम', 'love'], ['నిద్ర', 'निद्रा', 'sleep'], ['రాత్రి', 'रात्रिः', 'night'], ['నీలం', 'नीलः', 'blue'], ['సహాయం', 'साहाय्यम्', 'help'],
  ['దూరం', 'दूरम्', 'far, distance'], ['కథ', 'कथा', 'story'], ['ఔషధం', 'औषधम्', 'medicine'], ['ముఖం', 'मुखम्', 'face'], ['సంతోషం', 'सन्तोषः', 'contentment'],
  ['విద్యార్థి', 'विद्यार्थी', 'student'], ['వృక్షం', 'वृक्षः', 'tree', 'formal Telugu; చెట్టు is everyday'], ['పుష్పం', 'पुष्पम्', 'flower', 'formal Telugu; పువ్వు is everyday'],
  ['ఫలం', 'फलम्', 'fruit', 'formal Telugu; పండు is everyday'], ['గృహం', 'गृहम्', 'house', 'formal Telugu; ఇల్లు is everyday'], ['ధనం', 'धनम्', 'wealth'], ['నగరం', 'नगरम्', 'city'],
];
