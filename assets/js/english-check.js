// "My sentence": finds the mistakes that learners make most, by fixed rules. It knows common mistakes only,
// so "nothing found" never means that a sentence is perfect. Each rule is [pattern, correction, reason, condition].

// ---------- verbs: V1 V2 V3 ----------
const IRREGULAR = 'go went gone|come came come|eat ate eaten|drink drank drunk|see saw seen|write wrote written|speak spoke spoken|give gave given|take took taken|make made made|do did done|get got got|buy bought bought|bring brought brought|think thought thought|teach taught taught|catch caught caught|sleep slept slept|keep kept kept|leave left left|meet met met|feel felt felt|tell told told|say said said|sell sold sold|find found found|lose lost lost|win won won|sit sat sat|stand stood stood|understand understood understood|run ran run|begin began begun|sing sang sung|swim swam swum|ring rang rung|know knew known|grow grew grown|fly flew flown|draw drew drawn|throw threw thrown|break broke broken|steal stole stolen|choose chose chosen|forget forgot forgotten|drive drove driven|ride rode ridden|rise rose risen|fall fell fallen|wear wore worn|send sent sent|spend spent spent|build built built|lend lent lent|pay paid paid|hear heard heard|hold held held|become became become|wake woke woken|bite bit bitten|hide hid hidden|shake shook shaken|feed fed fed|fight fought fought|read read read|put put put|cut cut cut|hit hit hit|shine shone shone|have had had';
const REGULAR = 'play work study help ask want need like love live open close cook watch wash walk talk call listen look wait finish start stop visit travel try use learn clean dance laugh cry smile enjoy carry marry reach return arrive answer complete decide agree believe remember follow move join change turn plan pass push pull jump climb paint save thank enter belong own prefer hate practise invite discuss explain rain bark shout fail happen cross knock kick collect arrange borrow repair drop check count earn cover offer order guess gather kill land last lift mix obey pack park pick pour pray prepare press print promise protect punish receive refuse remove reply report respect rest rush search seem serve share sign spell stay suggest supply support suppose taste test tie touch trust waste wish wonder worry appear attend celebrate describe disappear discover improve increase decrease mention produce provide repeat reduce solve succeed telephone phone warn';
const NOUNISH = new Set('play work help love like call talk walk look drink run sleep visit travel try use need dance laugh smile cry answer change turn plan pass start stop finish return catch break ride drive fall rise fight hold feel stand close open clean wash cook study watch wait wake bite hide shake feed paint save push pull jump climb move find win get thank cut put read see do show want live have think ring rain shine hit bark shout fail cross knock kick drop check count cover offer order guess kill land last lift mix pack park pick press print promise reply report respect rest rush search share sign spell stay supply support taste test tie touch trust waste wish wonder worry attend increase decrease mention produce reduce telephone phone'.split(' '));
const DOUBLE = /^(get|put|cut|hit|sit|run|begin|swim|stop|plan|win|travel|forget|drop|control)$/;
const s_ = v => v === 'have' ? 'has' : /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
const g_ = v => DOUBLE.test(v) && v !== 'forget' ? v + v.at(-1) + 'ing' : v === 'forget' ? 'forgetting' : /[^eo]e$/.test(v) ? v.slice(0, -1) + 'ing' : v + 'ing';
const ed_ = v => DOUBLE.test(v) ? v + v.at(-1) + 'ed' : /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : v + 'ed';
const VERB = {}, KIND = {};                                     // form → verb, form → which forms it can be
const add = (v1, v2, v3) => { const V = { 1: v1, 2: v2, 3: v3, s: s_(v1), g: g_(v1) }; for (const k in V) { VERB[V[k]] ||= V; (KIND[V[k]] ||= new Set()).add(k); } };
IRREGULAR.split('|').forEach(x => add(...x.split(' '))); REGULAR.split(' ').forEach(v => add(v, ed_(v), ed_(v)));
const kind = (w, k) => !!KIND[w]?.has(k), to = (w, k) => VERB[w]?.[k] || w;

// ---------- other words ----------
const set = s => new Set(s.split(' '));
const PLURAL = { man: 'men', woman: 'women', child: 'children', tooth: 'teeth', foot: 'feet', mouse: 'mice', person: 'people' }, SINGLE = {};
for (const n of 'friend brother sister boy girl student teacher book pen day hour year month week minute room tree dog cat cow question mark word car house phone shop village river city country school bag shirt mango apple egg cup glass bottle chair table picture player doctor farmer uncle aunt cousin neighbour member reason place exam lesson ticket bus train bird flower letter rupee subject language story hobby problem test page film movie song game match idea thing job box time college office bank hospital temple hotel bike computer laptop mobile shoe key door window leg hand eye ear finger toy gift vegetable animal star road street pencil notebook plate spoon'.split(' ')) PLURAL[n] = s_(n);
for (const k in PLURAL) SINGLE[PLURAL[k]] = k;
const WRONG = {};                                               // a plural that does not exist → [the right word, reason]
'furniture information advice equipment homework luggage baggage scenery machinery knowledge music rice milk jewellery'.split(' ').forEach(w => { WRONG[s_(w)] = [w, 'unc']; });
'hairs hair|childrens children|childs children|mans men|womans women|womens women|mens men|peoples people|foots feet|feets feet|tooths teeth|teeths teeth|mouses mice|mices mice|sheeps sheep|deers deer|leafs leaves|knifes knives|wifes wives|thiefs thieves|wolfs wolves|shelfs shelves|citys cities|babys babies|ladys ladies|storys stories|countrys countries|boxs boxes|tomatos tomatoes|potatos potatoes|heros heroes|photoes photos'.split('|').forEach(x => { const [a, b] = x.split(' '); WRONG[a] = [b, 'plu']; });
'recieve receive|tommorow tomorrow|tommorrow tomorrow|tomorow tomorrow|freind friend|becuase because|becouse because|beautifull beautiful|grammer grammar|untill until|writting writing|comming coming|goverment government|happend happened|begining beginning|beleive believe|neccessary necessary|occured occurred|seperate separate|definately definitely|collage college|sucess success|succesful successful|successfull successful|usefull useful|carefull careful|wich which|thier their|whther whether|libary library|febuary February|wensday Wednesday|adress address|enviroment environment|maintainance maintenance|resturant restaurant|recomend recommend|diffrent different|intresting interesting|knowlege knowledge|speach speech|truely truly|wellcome welcome|eigth eighth|ninty ninety|fourty forty|buisness business|calender calendar|mispell misspell|greatful grateful|pronounciation pronunciation|goto go to|alot a lot|eventhough even though|infront in front|fastly fast|beautyful beautiful|beutiful beautiful|faithfull faithful|amn\'t am not|inspite in spite|childrens\' children\'s|pls please|plz please|gud good|ur your|u you|r are'.split('|').forEach(x => { const [a, ...b] = x.split(' '); WRONG[a] = [b.join(' '), 'spell']; });
delete WRONG.collage;                                           // "collage" is a word too
for (const x of IRREGULAR.split('|')) { const [a, b] = x.split(' '), w = ed_(a); if (!/^(seed|singed|ringed|leaved|waked|putted|payed)$/.test(w)) WRONG[w] = [b, 'irr']; }
const COMPARE = {}, MOST = {};
for (const x of 'tall taller tallest|big bigger biggest|small smaller smallest|old older oldest|young younger youngest|good better best|bad worse worst|fast faster fastest|high higher highest|cheap cheaper cheapest|rich richer richest|poor poorer poorest|strong stronger strongest|weak weaker weakest|long longer longest|short shorter shortest|easy easier easiest|hard harder hardest|happy happier happiest|hot hotter hottest|cold colder coldest|heavy heavier heaviest|pretty prettier prettiest|near nearer nearest|great greater greatest|clever cleverer cleverest|busy busier busiest|early earlier earliest'.split('|')) { const [a, b, c] = x.split(' '); COMPARE[b] = a; MOST[c] = a; }
const C = {
  sub: set('i you he she it we they'), subx: set('i he she we they'), sg3: set('he she it'), hs: set('he she'), wt: set('we they'), iwt: set('i we they'), obj: set('me him her us them'), be: set('am is are was were'), bep: set('am is are'), bew: set('was were'), wh: set('what where why how when who whom which'),
  mod: set('can could will would shall should must might can\'t cannot couldn\'t won\'t wouldn\'t shouldn\'t mustn\'t'), did: set('did didn\'t'), does: set('does doesn\'t'), dos: set('do does don\'t doesn\'t'), have: set('have has had haven\'t hasn\'t hadn\'t'), hv: set('have has'), adv: set('always never often usually sometimes also still only really already just ever'),
  det: set('my your his her our their the a an this that'), poss: set('my your his her our their the'), prep: set('with from by to of about near beside behind between without'), unit: set('hour hours day days week weeks month months year years minute minutes'), num: set('two three four five six seven eight nine ten eleven twelve fifteen twenty thirty forty fifty hundred'),
  many: set('many few several both these those various'), week: set('monday tuesday wednesday thursday friday saturday sunday'), mon: set('january february march april june july august september october november december'), kin: set('father mother brother sister uncle aunt son daughter wife husband friend teacher'), mass: set('money water milk rice sugar work information furniture homework salt oil tea bread love knowledge patience luck advice'),
  nois: set('news furniture information homework money mathematics physics luggage advice equipment'), crowd: set('people children men women police'), all1: set('everyone everybody someone somebody nobody anyone anybody everything'), adj: set('happy sad ready late tired sick ill hungry thirsty angry poor rich tall sorry absent busy afraid'),
  job: set('teacher doctor farmer student nurse driver engineer clerk lawyer shopkeeper player officer policeman soldier'), food: set('rice tea water milk food bread fish cricket football tv books english odia hindi'), place: set('school college office market hospital temple'), person: set('man boy girl woman person people student teacher friend child children men women boys girls students'), game: set('cricket football hockey chess volleyball kabaddi badminton tennis'), freq: set('always never often usually'), object: set('bag book pen house phone father mother brother sister friend name car bike shirt school village room'),
  tired: set('weak tired heavy young old short small hot poor dark far difficult slow busy'), to: set('want wants wanted need needs needed hope hopes decide decided able going try tried plan planned'), want: set('want wants wanted'), state: set('knowing wanting liking needing believing belonging owning hating preferring loving understanding'), mine: set('car bike house brother sister brothers sisters phone mobile dog cat pen money fever cold headache'),
  drinks: set('water tea coffee milk juice'), lamp: set('light lights fan fans tv radio ac'), topic: set('english maths mathematics science cricket drawing football dancing singing cooking hindi odia'), name: set('ravi sita gita gopal anil rina mina kabita sunita rahul bikash amit hari raju maya'), part: set('morning afternoon evening'), goes: set('go goes went going gone come comes came coming return returned returning'), not: set('not never')
};
const NUMBER = w => C.num.has(w) || /^\d+$/.test(w) && +w > 1;
// Classes used in the patterns, written with a colon
const CLASS = { v1: w => kind(w, '1'), safe: w => kind(w, '1') && !NOUNISH.has(w), v2: w => kind(w, '2') && !kind(w, '1') && !kind(w, '3'), past: w => (kind(w, '2') || kind(w, '3')) && !kind(w, '1'), v2v: w => kind(w, '2') && !kind(w, '1'), vs: w => kind(w, 's'), ing: w => kind(w, 'g'), v3: w => kind(w, '3'), bad: w => (kind(w, '2') || kind(w, '3') || kind(w, 's')) && !kind(w, '1'), badg: w => (kind(w, '2') || kind(w, '3') || kind(w, 's') || kind(w, 'g')) && !kind(w, '1'), one: w => !!PLURAL[w], plu: w => !!SINGLE[w], comp: w => !!COMPARE[w], sup: w => !!MOST[w], numb: NUMBER, w: () => true, year: w => /^(19|20)\d\d$/.test(w), clock: w => /^\d{1,2}([:.]\d\d)?(am|pm)?$/.test(w) || C.num.has(w) };
for (const k in C) CLASS[k] ||= w => C[k].has(w);

// ---------- the reasons, in Odia and Hindi ----------
export const WHY = {
  be: ['I ସହ am, He / She / It ସହ is, We / You / They ସହ are ଆସେ।', 'I के साथ am, He / She / It के साथ is, We / You / They के साथ are आता है।'],
  was: ['I, He, She, It ସହ was; We, You, They ସହ were ଆସେ।', 'I, He, She, It के साथ was; We, You, They के साथ were आता है।'],
  has: ['He, She, It ସହ has; I, We, You, They ସହ have ଆସେ।', 'He, She, It के साथ has; I, We, You, They के साथ have आता है।'],
  does: ['He, She, It ସହ does; I, We, You, They ସହ do ଆସେ।', 'He, She, It के साथ does; I, We, You, They के साथ do आता है।'],
  s: ['Simple present ରେ He, She, It ସହ କ୍ରିୟାରେ s କିମ୍ବା es ଲାଗେ।', 'Simple present में He, She, It के साथ क्रिया में s या es लगता है।'],
  nos: ['I, We, You, They ସହ କ୍ରିୟାରେ s ଲାଗେ ନାହିଁ।', 'I, We, You, They के साथ क्रिया में s नहीं लगता।'],
  did: ['did ପରେ କ୍ରିୟାର ପ୍ରଥମ ରୂପ (V1) ଆସେ।', 'did के बाद क्रिया का पहला रूप (V1) आता है।'],
  do: ['do / does ପରେ V1 ଆସେ, s ଲାଗେ ନାହିଁ।', 'do / does के बाद V1 आता है, s नहीं लगता।'],
  modal: ['can, will, must, should ପରେ ସିଧା V1 ଆସେ।', 'can, will, must, should के बाद सीधा V1 आता है।'],
  ing: ['am / is / are ସହ ସାଧା କ୍ରିୟା ଆସେ ନାହିଁ: I go କିମ୍ବା I am going ଲେଖନ୍ତୁ।', 'am / is / are के साथ सादी क्रिया नहीं आती: I go या I am going लिखिए।'],
  be0: ['ଏଠାରେ am / is / are ଦରକାର ନାହିଁ।', 'यहाँ am / is / are नहीं चाहिए।'],
  need: ['ଇଂରାଜୀରେ am / is / are ଛାଡ଼ିଲେ ବାକ୍ୟ ଅଧା ରହେ।', 'अंग्रेज़ी में am / is / are छोड़ने से वाक्य अधूरा रहता है।'],
  v3: ['have / has / had ପରେ V3 ଆସେ।', 'have / has / had के बाद V3 आता है।'],
  pas: ['ଏଠାରେ କାମଟି ଅନ୍ୟ ଦ୍ୱାରା ହୋଇଛି (passive), ତେଣୁ be ପରେ V3 ଆସେ।', 'यहाँ काम किसी और के द्वारा हुआ है (passive), इसलिए be के बाद V3 आता है।'],
  past: ['yesterday, last, ago ଥିଲେ Simple past (V2) ଲେଖନ୍ତୁ।', 'yesterday, last, ago हो तो Simple past (V2) लिखिए।'],
  fut: ['tomorrow, next ଥିଲେ will ସହ ଲେଖନ୍ତୁ।', 'tomorrow, next हो तो will के साथ लिखिए।'],
  habit: ['ପ୍ରତିଦିନର କାମ ପାଇଁ Simple present ଲେଖନ୍ତୁ।', 'रोज़ के काम के लिए Simple present लिखिए।'],
  for: ['କେତେ ସମୟ ହେଲା: for (for two hours)। କେବେଠାରୁ: since (since morning)।', 'कितना समय हुआ: for (for two hours)। कब से: since (since morning)।'],
  then: ['ତୁଳନା ପାଇଁ than ଲେଖନ୍ତୁ। then ର ଅର୍ଥ “ତା’ପରେ”।', 'तुलना के लिए than लिखिए। then का अर्थ “उसके बाद” है।'],
  more: ['er / est ଥିବା ଶବ୍ଦ ସହ more / most ଆସେ ନାହିଁ।', 'er / est वाले शब्द के साथ more / most नहीं आता।'],
  senior: ['senior, junior, prefer ପରେ than ନୁହେଁ, to ଆସେ।', 'senior, junior, prefer के बाद than नहीं, to आता है।'],
  the: ['“ସବୁଠାରୁ” ଅର୍ଥର ଶବ୍ଦ (est) ଆଗରେ the ଲାଗେ।', '“सबसे” अर्थ वाले शब्द (est) से पहले the लगता है।'],
  asas: ['as … as ମଝିରେ ସାଧା ଶବ୍ଦ ଆସେ: as tall as।', 'as … as के बीच सादा शब्द आता है: as tall as।'],
  the2: ['market, bank, station ଆଗରେ the ଲାଗେ: go to the market।', 'market, bank, station से पहले the लगता है: go to the market।'],
  an: ['a, e, i, o, u ର ଧ୍ୱନି ଆଗରେ an, ଅନ୍ୟ ଧ୍ୱନି ଆଗରେ a ଆସେ।', 'a, e, i, o, u की आवाज़ से पहले an, बाकी आवाज़ों से पहले a आता है।'],
  unc: ['ଏହି ଶବ୍ଦଟି ଗଣାଯାଏ ନାହିଁ, ତେଣୁ ଏଥିରେ s ଲାଗେ ନାହିଁ।', 'यह शब्द गिना नहीं जाता, इसलिए इसमें s नहीं लगता।'],
  piece: ['advice, news, furniture ଆଗରେ a ଆସେ ନାହିଁ: a piece of advice।', 'advice, news, furniture से पहले a नहीं आता: a piece of advice।'],
  plu: ['ଏହି ଶବ୍ଦର ବହୁବଚନ ଅଲଗା।', 'इस शब्द का बहुवचन अलग है।'],
  many: ['ଏକରୁ ଅଧିକ ହେଲେ ବହୁବଚନ ଲେଖନ୍ତୁ।', 'एक से ज़्यादा हो तो बहुवचन लिखिए।'],
  one: ['a, one, each, every ପରେ ଏକବଚନ ଆସେ।', 'a, one, each, every के बाद एकवचन आता है।'],
  these: ['ଗୋଟିଏ ପାଇଁ this / that, ଅନେକ ପାଇଁ these / those।', 'एक के लिए this / that, बहुत के लिए these / those।'],
  oneof: ['one of ପରେ ବହୁବଚନ ଆସେ: one of my friends।', 'one of के बाद बहुवचन आता है: one of my friends।'],
  oneis: ['one of … ର ଅର୍ଥ “ଜଣେ” କିମ୍ବା “ଗୋଟିଏ”, ତେଣୁ is / has ଆସେ।', 'one of … का अर्थ “एक” है, इसलिए is / has आता है।'],
  much: ['ଗଣାଯାଉଥିବା ଜିନିଷ ପାଇଁ many, ନ ଗଣାଯାଉଥିବା ପାଇଁ much।', 'गिनी जाने वाली चीज़ के लिए many, न गिनी जाने वाली के लिए much।'],
  people: ['people, children, police ବହୁବଚନ, ତେଣୁ are / have ଆସେ।', 'people, children, police बहुवचन हैं, इसलिए are / have आता है।'],
  news: ['ଏହି ଶବ୍ଦଟି ଏକବଚନ, ତେଣୁ is / has ଆସେ।', 'यह शब्द एकवचन है, इसलिए is / has आता है।'],
  every: ['everyone, each, every ସହ is / has ଆସେ।', 'everyone, each, every के साथ is / has आता है।'],
  there: ['ଗୋଟିଏ ପାଇଁ There is, ଅନେକ ପାଇଁ There are।', 'एक के लिए There is, बहुत के लिए There are।'],
  thave: ['“ସେଠାରେ ଅଛି” କହିବାକୁ There is / There are ଲେଖନ୍ତୁ।', '“वहाँ है” कहने के लिए There is / There are लिखिए।'],
  noprep: ['ଏହି କ୍ରିୟା ପରେ preposition ଆସେ ନାହିଁ।', 'इस क्रिया के बाद preposition नहीं आता।'],
  home: ['home, here, there ଆଗରେ to ଆସେ ନାହିଁ।', 'home, here, there से पहले to नहीं आता।'],
  prep: ['ଏଠାରେ preposition ଭୁଲ ଅଛି। ଏହି ଯୋଡ଼ି ମନେ ରଖନ୍ତୁ।', 'यहाँ preposition गलत है। यह जोड़ी याद रखिए।'],
  want: ['ଏହି କ୍ରିୟା ପରେ preposition ଦରକାର: listen to, wait for, look at।', 'इस क्रिया के बाद preposition चाहिए: listen to, wait for, look at।'],
  tell: ['କାହାକୁ କିଛି କହିବା = tell: tell me। say ପରେ to ଲାଗେ: say to me।', 'किसी को कुछ बताना = tell: tell me। say के बाद to लगता है: say to me।'],
  twice: ['ଏହି ଅର୍ଥ ଆଗରୁ ଅଛି, ତେଣୁ ଦୁଇ ଥର ଲେଖନ୍ତୁ ନାହିଁ।', 'यह अर्थ पहले से है, इसलिए दो बार मत लिखिए।'],
  day: ['ଦିନ ଆଗରେ on, ମାସ ଓ ବର୍ଷ ଆଗରେ in, ଘଣ୍ଟା ସମୟ ଆଗରେ at ଆସେ।', 'दिन से पहले on, महीने और साल से पहले in, घड़ी के समय से पहले at आता है।'],
  part: ['in the morning, in the evening, କିନ୍ତୁ at night।', 'in the morning, in the evening, लेकिन at night।'],
  last: ['last, next, every, yesterday, today, tomorrow ଆଗରେ in, on, at ଆସେ ନାହିଁ।', 'last, next, every, yesterday, today, tomorrow से पहले in, on, at नहीं आता।'],
  this: ['ଇଂରାଜୀରେ this morning, this evening, last night କୁହାଯାଏ।', 'अंग्रेज़ी में this morning, this evening, last night कहते हैं।'],
  self: ['ପରିଚୟ ଦେବାକୁ I am … କିମ୍ବା My name is … କୁହନ୍ତୁ।', 'परिचय देने के लिए I am … या My name is … कहिए।'],
  age: ['ବୟସ କହିବାକୁ am / is / are ଆସେ, have ନୁହେଁ।', 'उम्र बताने के लिए am / is / are आता है, have नहीं।'],
  own: ['“ପାଖରେ ଅଛି” ଅର୍ଥରେ have / has ଲେଖନ୍ତୁ, having ନୁହେଁ।', '“पास है” के अर्थ में have / has लिखिए, having नहीं।'],
  state: ['know, want, like, need ପରି କ୍ରିୟାରେ -ing ଲାଗେ ନାହିଁ।', 'know, want, like, need जैसी क्रियाओं में -ing नहीं लगता।'],
  neg: ['ଗୋଟିଏ ବାକ୍ୟରେ ଦୁଇଟି “ନା” ଲେଖନ୍ତୁ ନାହିଁ।', 'एक वाक्य में दो बार “नहीं” मत लिखिए।'],
  pair: ['although ସହ but, because ସହ so ଆସେ ନାହିଁ।', 'although के साथ but, because के साथ so नहीं आता।'],
  ifw: ['if, when, until ଥିବା ଅଂଶରେ will ନୁହେଁ, Simple present ଆସେ।', 'if, when, until वाले हिस्से में will नहीं, Simple present आता है।'],
  nor: ['ଏହି ଶବ୍ଦ ଯୋଡ଼ିରେ ଆସେ: neither … nor, either … or, no sooner … than, hardly … when।', 'ये शब्द जोड़ी में आते हैं: neither … nor, either … or, no sooner … than, hardly … when।'],
  so: ['ଯୋଡ଼ି ମନେ ରଖନ୍ତୁ: so … that, too … to।', 'जोड़ी याद रखिए: so … that, too … to।'],
  ask: ['ପ୍ରଶ୍ନରେ helping verb କର୍ତ୍ତା ଆଗରେ ଆସେ: What are you doing?', 'सवाल में helping verb कर्ता से पहले आता है: What are you doing?'],
  askdo: ['ପ୍ରଶ୍ନରେ do / does / did ଦରକାର: What do you want?', 'सवाल में do / does / did चाहिए: What do you want?'],
  obj: ['ଏଠାରେ me, him, her, us, them ଆସେ।', 'यहाँ me, him, her, us, them आता है।'],
  subj: ['କର୍ତ୍ତା ପାଇଁ I, he, she, we, they ଆସେ।', 'कर्ता के लिए I, he, she, we, they आता है।'],
  poss: ['“ମୋର, ତା’ର, ଆମର” ପାଇଁ my, his / her, our ଆସେ।', '“मेरा, उसका, हमारा” के लिए my, his / her, our आता है।'],
  mistake: ['mistake ସହ make ଆସେ: make a mistake।', 'mistake के साथ make आता है: make a mistake।'],
  lamp: ['ଲାଇଟ୍, ଫ୍ୟାନ୍, ଟିଭି ପାଇଁ turn on / turn off କୁହନ୍ତୁ।', 'लाइट, पंखा, टीवी के लिए turn on / turn off कहिए।'],
  drink: ['ପାଣି, ଚା, କ୍ଷୀର ପାଇଁ drink କୁହନ୍ତୁ, eat ନୁହେଁ।', 'पानी, चाय, दूध के लिए drink कहिए, eat नहीं।'],
  tv: ['ଟିଭି ପାଇଁ watch କୁହନ୍ତୁ।', 'टीवी के लिए watch कहिए।'],
  born: ['ଜନ୍ମ ଅତୀତର କଥା, ତେଣୁ was / were born।', 'जन्म बीती बात है, इसलिए was / were born।'],
  to: ['want, need, hope, decide ପରେ to + V1 ଆସେ।', 'want, need, hope, decide के बाद to + V1 आता है।'],
  enjoy: ['enjoy, finish, avoid, mind ପରେ -ing ଆସେ।', 'enjoy, finish, avoid, mind के बाद -ing आता है।'],
  let: ['let ଓ make ପରେ to ଆସେ ନାହିଁ।', 'let और make के बाद to नहीं आता।'],
  fwd: ['look forward to ପରେ -ing ଆସେ।', 'look forward to के बाद -ing आता है।'],
  been: ['have been / has been ପରେ -ing ଆସେ।', 'have been / has been के बाद -ing आता है।'],
  able: ['will ଓ can ଏକାଠି ଆସେ ନାହିଁ: will be able to।', 'will और can एक साथ नहीं आते: will be able to।'],
  irr: ['ଏହି କ୍ରିୟାର ଅତୀତ ରୂପ ଅଲଗା: go, went, gone।', 'इस क्रिया का भूतकाल रूप अलग है: go, went, gone।'],
  did2: ['did କେବଳ ପ୍ରଶ୍ନ ଓ “ନା” ବାକ୍ୟରେ ଆସେ: Did she write? She did not write।', 'did केवल सवाल और “नहीं” वाले वाक्य में आता है: Did she write? She did not write।'],
  not: ['not ସବୁବେଳେ am / is / are ପରେ ଆସେ: He is not here।', 'not हमेशा am / is / are के बाद आता है: He is not here।'],
  dont: ['“କର ନାହିଁ” କହିବାକୁ Do not ସହ ଆରମ୍ଭ କରନ୍ତୁ: Do not run।', '“मत करो” कहने के लिए Do not से शुरू कीजिए: Do not run।'],
  job: ['କାମ କିମ୍ବା ପେସା ଆଗରେ a / an ଲାଗେ: He is a teacher।', 'काम या पेशे से पहले a / an लगता है: He is a teacher।'],
  own2: ['“ରବିର ବ୍ୟାଗ୍” = Ravi’s bag।', '“रवि का बैग” = Ravi’s bag।'],
  order: ['ଇଂରାଜୀରେ କ୍ରମ: କର୍ତ୍ତା + କ୍ରିୟା + କର୍ମ। I eat rice।', 'अंग्रेज़ी में क्रम: कर्ता + क्रिया + कर्म। I eat rice।'],
  very: ['very ବିଶେଷଣ ଆଗରେ ଆସେ (very good)। କ୍ରିୟା ପାଇଁ really କିମ୍ବା very much।', 'very विशेषण से पहले आता है (very good)। क्रिया के लिए really या very much।'],
  well: ['କାମ କେମିତି ହେଲା କହିବାକୁ adverb ଆସେ: sings well, drives carefully।', 'काम कैसे हुआ बताने के लिए adverb आता है: sings well, drives carefully।'],
  hard: ['hardly ର ଅର୍ଥ “ପ୍ରାୟ ନୁହେଁ”। ପରିଶ୍ରମ ପାଇଁ hard।', 'hardly का अर्थ “मुश्किल से” है। मेहनत के लिए hard।'],
  smell: ['smell, taste, look, feel ପରେ ବିଶେଷଣ ଆସେ: smells sweet।', 'smell, taste, look, feel के बाद विशेषण आता है: smells sweet।'],
  freq: ['always, never, often ମୁଖ୍ୟ କ୍ରିୟା ଆଗରେ ଆସେ: He always comes।', 'always, never, often मुख्य क्रिया से पहले आता है: He always comes।'],
  i: ['ନିଜକୁ ଶେଷରେ ଓ I ଭାବେ ଲେଖନ୍ତୁ: Ravi and I।', 'खुद को बाद में और I के रूप में लिखिए: Ravi and I।'],
  goto: ['ଯିବା ସ୍ଥାନ ଆଗରେ to ଲାଗେ: go to school।', 'जाने की जगह से पहले to लगता है: go to school।'],
  forto: ['“କରିବା ପାଇଁ” = to + V1: to buy rice।', '“करने के लिए” = to + V1: to buy rice।'],
  clock: ['o’clock କେବଳ ପୂରା ଘଣ୍ଟା ସହ ଆସେ: five o’clock।', 'o’clock केवल पूरे घंटे के साथ आता है: five o’clock।'],
  since: ['ଆଗରୁ ଆରମ୍ଭ ହୋଇ ଏବେ ବି ଚାଲୁଥିଲେ have / has been ଆସେ।', 'पहले से शुरू होकर अब भी चल रहा हो तो have / has been आता है।'],
  game: ['ଖେଳର ନାମ ଆଗରେ the ଲାଗେ ନାହିଁ।', 'खेल के नाम से पहले the नहीं लगता।'],
  sun: ['sun, moon, earth ଆଗରେ the ଲାଗେ।', 'sun, moon, earth से पहले the लगता है।'],
  any: ['“ନା” ବାକ୍ୟରେ some ନୁହେଁ, any ଆସେ।', '“नहीं” वाले वाक्य में some नहीं, any आता है।'],
  ind: ['ବାକ୍ୟ ଭିତରର ପ୍ରଶ୍ନରେ ସାଧା କ୍ରମ ଆସେ: where he is।', 'वाक्य के अंदर के सवाल में सादा क्रम आता है: where he is।'],
  were: ['ଯାହା ସତ ନୁହେଁ, ତାହା ପାଇଁ were କିମ୍ବା V2: If I were you, I wish I were।', 'जो सच नहीं है, उसके लिए were या V2: If I were you, I wish I were।'],
  unless: ['unless ର ଅର୍ଥ “ଯଦି ନୁହେଁ”, ତେଣୁ ଆଉ not ଲାଗେ ନାହିଁ।', 'unless का अर्थ “अगर नहीं” है, इसलिए not फिर से नहीं लगता।'],
  its: ['its = ତାହାର। it’s = it is।', 'its = उसका। it’s = it is।'],
  both: ['both ପ୍ରଥମେ ଆସେ: both my hands।', 'both पहले आता है: both my hands।'],
  who: ['ଲୋକ ପାଇଁ who, ଜିନିଷ ପାଇଁ which।', 'लोगों के लिए who, चीज़ों के लिए which।'],
  used: ['“ଆଗେ କରୁଥିଲି” = used to + V1।', '“पहले करता था” = used to + V1।'],
  hardly: ['Hardly, No sooner ଆଗରେ ଥିଲେ had / did କର୍ତ୍ତା ଆଗରେ ଆସେ।', 'Hardly, No sooner शुरू में हो तो had / did कर्ता से पहले आता है।'],
  cap: ['ନାମ, ଦିନ, ମାସ, ଭାଷା, “I” ଓ ବାକ୍ୟର ପ୍ରଥମ ଅକ୍ଷର ବଡ଼ ହାତରେ ଲେଖନ୍ତୁ।', 'नाम, दिन, महीना, भाषा, “I” और वाक्य का पहला अक्षर बड़ा (capital) लिखिए।'],
  mark: ['ବାକ୍ୟ ଶେଷରେ . ଲେଖନ୍ତୁ, ପ୍ରଶ୍ନ ହେଲେ ?', 'वाक्य के अंत में . लिखिए, सवाल हो तो ?'],
  spell: ['ବନାନ ଭୁଲ ଅଛି।', 'वर्तनी (spelling) गलत है।'],
  now: ['now, at present, Look! ଥିଲେ କାମଟି ଚାଲିଛି: am / is / are + -ing ଲେଖନ୍ତୁ।', 'now, at present, Look! हो तो काम चल रहा है: am / is / are + -ing लिखिए।'],
  s1: ['ଜଣେ ଲୋକ କିମ୍ବା ଗୋଟିଏ ଜିନିଷ (Ravi, my father, the bus) ସହ କ୍ରିୟାରେ s କିମ୍ବା es ଲାଗେ।', 'एक व्यक्ति या एक चीज़ (Ravi, my father, the bus) के साथ क्रिया में s या es लगता है।'],
  nop: ['ଅନେକ ଲୋକ କିମ୍ବା ଜିନିଷ (my friends, the boys) ସହ କ୍ରିୟାରେ s ଲାଗେ ନାହିଁ।', 'एक से ज़्यादा लोगों या चीज़ों (my friends, the boys) के साथ क्रिया में s नहीं लगता।'],
  num: ['ଜଣେ କିମ୍ବା ଗୋଟିଏ ପାଇଁ is, was, has, does; ଅନେକ ପାଇଁ are, were, have, do।', 'एक के लिए is, was, has, does; बहुत के लिए are, were, have, do।'],
  two: ['“Ravi and Gopal” ର ଅର୍ଥ ଦୁଇ ଜଣ, ତେଣୁ are, were, have, do ଆସେ ଓ କ୍ରିୟାରେ s ଲାଗେ ନାହିଁ।', '“Ravi and Gopal” का मतलब दो लोग है, इसलिए are, were, have, do आता है और क्रिया में s नहीं लगता।'],
  no: ['“ନା” କହିବାକୁ do not, does not କିମ୍ବା did not ପରେ V1 ଲେଖନ୍ତୁ।', '“नहीं” कहने के लिए do not, does not या did not के बाद V1 लिखिए।'],
  and: ['and ପରେ ମଧ୍ୟ ସେହି Tense ରଖନ୍ତୁ: He came and ate।', 'and के बाद भी वही Tense रखिए: He came and ate।'],
  had: ['had + V3 ଦୁଇଟି ଅତୀତ କାମରୁ ଆଗ କାମ ପାଇଁ ଆସେ। ଗୋଟିଏ କାମ ହେଲେ V2 ଲେଖନ୍ତୁ।', 'had + V3 दो बीते कामों में से पहले वाले के लिए आता है। एक ही काम हो तो V2 लिखिए।'],
  ago: ['“ଦୁଇ ଦିନ ଆଗରୁ” = two days ago।', '“दो दिन पहले” = two days ago।'],
  past2: ['ଦୁଇଟି କାମ ଅତୀତର, ତେଣୁ ଦୁଇଟିଯାକ କ୍ରିୟା ଅତୀତ ରୂପରେ ଲେଖନ୍ତୁ: When I reached home, my mother was cooking।', 'दोनों काम बीते समय के हैं, इसलिए दोनों क्रियाएँ भूतकाल में लिखिए: When I reached home, my mother was cooking।'],
  willbe: ['will ପରେ ସିଧା V1 ଆସେ: will go। be ଦରକାର ନାହିଁ।', 'will के बाद सीधा V1 आता है: will go। be की ज़रूरत नहीं।'],
  who1: ['Who ସହ କ୍ରିୟାରେ s ଲାଗେ: Who wants tea?', 'Who के साथ क्रिया में s लगता है: Who wants tea?'],
  story: ['one day, once, long ago ସହ ପୁରୁଣା କଥା କୁହାଯାଏ, ତେଣୁ Simple past (V2) କିମ୍ବା was / were ଲେଖନ୍ତୁ।', 'one day, once, long ago के साथ पुरानी बात कही जाती है, इसलिए Simple past (V2) या was / were लिखिए।'],
  said: ['said, told ପରେ that ସହ କଥା କହିଲେ is ସ୍ଥାନରେ was, will ସ୍ଥାନରେ would, can ସ୍ଥାନରେ could ଆସେ।', 'said, told के बाद that के साथ बात कहें तो is की जगह was, will की जगह would, can की जगह could आता है।'],
  have3: ['“କରିସାରିଛି” କହିବାକୁ am / is / are ନୁହେଁ, have / has + V3 ଆସେ: I have finished my work।', '“कर चुका हूँ” कहने के लिए am / is / are नहीं, have / has + V3 आता है: I have finished my work।'],
  whfirst: ['ପ୍ରଶ୍ନ ଶବ୍ଦ (where, what, why) ପ୍ରଥମେ ଆସେ: Where are you going?', 'सवाल वाला शब्द (where, what, why) सबसे पहले आता है: Where are you going?'],
  timep: ['yesterday, today, tomorrow ବାକ୍ୟର ଆରମ୍ଭରେ କିମ୍ବା ଶେଷରେ ଆସେ: Yesterday I went କିମ୍ବା I went yesterday।', 'yesterday, today, tomorrow वाक्य के शुरू में या अंत में आता है: Yesterday I went या I went yesterday।'],
  able2: ['can ଓ able to ଏକା ସାଙ୍ଗରେ ଆସେ ନାହିଁ: I can do it କିମ୍ବା I am able to do it।', 'can और able to एक साथ नहीं आते: I can do it या I am able to do it।'],
  work: ['“କାମ” ଅର୍ଥରେ work ଗଣାଯାଏ ନାହିଁ: some work, a lot of work।', '“काम” के अर्थ में work गिना नहीं जाता: some work, a lot of work।'],
  afraid: ['“ଡର ଲାଗେ” = I am afraid of dogs।', '“डर लगता है” = I am afraid of dogs।'],
  elder: ['elder କେବଳ ନାମ ଆଗରୁ ଆସେ: my elder brother। than ସହ older ଆସେ: older than me।', 'elder केवल संज्ञा से पहले आता है: my elder brother। than के साथ older आता है: older than me।'],
  ingafter: ['in, at, of ପରି ଛୋଟ ଶବ୍ଦ ପରେ କ୍ରିୟାରେ -ing ଲାଗେ: interested in learning, good at singing।', 'in, at, of जैसे छोटे शब्दों के बाद क्रिया में -ing लगता है: interested in learning, good at singing।'],
  dbl: ['କର୍ତ୍ତା ଥରେ ମାତ୍ର ଲେଖନ୍ତୁ: My sister is a nurse। ସେଠାରେ she ଦରକାର ନାହିଁ।', 'कर्ता एक ही बार लिखिए: My sister is a nurse। वहाँ she की ज़रूरत नहीं।'],
  verymuch: ['ବିଶେଷଣ ଆଗରୁ କେବଳ very ଆସେ: very beautiful।', 'विशेषण से पहले केवल very आता है: very beautiful।'],
  cook: ['cook = ରାନ୍ଧୁଥିବା ଲୋକ, cooker = ରାନ୍ଧିବା ପାତ୍ର।', 'cook = खाना बनाने वाला, cooker = खाना बनाने का बर्तन।'],
  ofq: ['ମାପ ଓ ଜିନିଷ ମଝିରେ of ଆସେ: two kilos of rice, a cup of tea।', 'माप और चीज़ के बीच of आता है: two kilos of rice, a cup of tea।'],
  wantto: ['“ମୁଁ ଚାହେଁ ତୁମେ ଆସ” = I want you to come।', '“मैं चाहता हूँ कि तुम आओ” = I want you to come।'],
  art: ['ଗୋଟିଏ ଜିନିଷ କିମ୍ବା ଜଣେ ଲୋକ ଆଗରୁ a / an ଲାଗେ: I have a car, He is a good boy।', 'एक चीज़ या एक व्यक्ति से पहले a / an लगता है: I have a car, He is a good boy।'],
  goshop: ['go shopping, go swimming, go on a picnic କୁହାଯାଏ।', 'go shopping, go swimming, go on a picnic कहते हैं।'],
  ache: ['“ମୁଣ୍ଡ ବିନ୍ଧୁଛି” = My head hurts କିମ୍ବା I have a headache।', '“सिर दर्द कर रहा है” = My head hurts या I have a headache।'],
  dohw: ['homework ଓ exercise ସହ do ଆସେ: I do my homework।', 'homework और exercise के साथ do आता है: I do my homework।'],
  lie: ['“ମିଛ କହିବା” = tell a lie, “ସତ କହିବା” = tell the truth।', '“झूठ बोलना” = tell a lie, “सच बोलना” = tell the truth।'],
  grad: ['“ପଢ଼ା ଶେଷ କଲି” = I completed my diploma, I graduated from college।', '“पढ़ाई पूरी की” = I completed my diploma, I graduated from college।'],
  goodname: ['ଇଂରାଜୀରେ କେବଳ name କୁହାଯାଏ: What is your name?', 'अंग्रेज़ी में केवल name कहते हैं: What is your name?'],
  jobdo: ['“ଚାକିରି କରେ” = work: I work in a bank।', '“नौकरी करता हूँ” = work: I work in a bank।'],
  study: ['“ଦଶମ ଶ୍ରେଣୀରେ ପଢ଼େ” = I study in class ten। read ଅର୍ଥ ବହି ପଢ଼ିବା।', '“दसवीं में पढ़ता हूँ” = I study in class ten। read का अर्थ किताब पढ़ना है।'],
  class10: ['class ପରେ ସିଧା ସଂଖ୍ୟା ଆସେ: class ten।', 'class के बाद सीधी संख्या आती है: class ten।'],
  less: ['ଗଣିହେଉଥିବା ଜିନିଷ ପାଇଁ few / fewer, ଗଣିହେଉନଥିବା ଜିନିଷ ପାଇଁ little / less।', 'गिनी जाने वाली चीज़ के लिए few / fewer, न गिनी जाने वाली के लिए little / less।'],
  half: ['“ଦେଢ଼ ଘଣ୍ଟା” = one and a half hours।', '“डेढ़ घंटा” = one and a half hours।'],
  that2: ['where, what, why ପରି ପ୍ରଶ୍ନ ଶବ୍ଦ ଆଗରୁ that ଆସେ ନାହିଁ।', 'where, what, why जैसे सवाल वाले शब्द से पहले that नहीं आता।'],
  suggest: ['suggest ପରେ that + କର୍ତ୍ତା + V1 ଆସେ: I suggest that you rest।', 'suggest के बाद that + कर्ता + V1 आता है: I suggest that you rest।'],
  mean: ['“ଅର୍ଥ” = meaning: What is the meaning of this word?', '“अर्थ” = meaning: What is the meaning of this word?'],
  pairw: ['trousers, scissors, clothes ସବୁବେଳେ ବହୁବଚନ, ତେଣୁ are / were ଆସେ।', 'trousers, scissors, clothes हमेशा बहुवचन होते हैं, इसलिए are / were आता है।'],
  placename: ['ସହର, ରାଜ୍ୟ, ଦେଶ ଓ ଭାଷାର ନାମ ଆଗରୁ the ଲାଗେ ନାହିଁ।', 'शहर, राज्य, देश और भाषा के नाम से पहले the नहीं लगता।'],
  numberof: ['The number of … ଅର୍ଥ ଗୋଟିଏ ସଂଖ୍ୟା, ତେଣୁ is / has ଆସେ।', 'The number of … का अर्थ एक संख्या है, इसलिए is / has आता है।'],
  between: ['between ସହ and ଆସେ: between 5 and 6।', 'between के साथ and आता है: between 5 and 6।'],
  east: ['ଦିଗ ଆଗରୁ the ଲାଗେ: in the east।', 'दिशा से पहले the लगता है: in the east।'],
  living: ['“ପୁରୀରେ ରହେ” = live in Puri।', '“पुरी में रहता हूँ” = live in Puri।'],
  until: ['until ସହ not ଆସେ ନାହିଁ: Wait until I come।', 'until के साथ not नहीं आता: Wait until I come।'],
  fever: ['“ଜ୍ୱର ହୋଇଛି” = I have a fever।', '“बुखार है” = I have a fever।'],
  hungry: ['hungry, thirsty, tired ସହ am / is / are ଆସେ: I am hungry।', 'hungry, thirsty, tired के साथ am / is / are आता है: I am hungry।'],
  more2: ['than ସହ er କିମ୍ବା more ଆସେ: taller than, more beautiful than।', 'than के साथ er या more आता है: taller than, more beautiful than।'],
  veryp: ['very much ବାକ୍ୟର ଶେଷରେ ଆସେ: I like cricket very much।', 'very much वाक्य के अंत में आता है: I like cricket very much।'],
  howto: ['“ଚଲାଇ ଜାଣେ” = I know how to drive।', '“चलाना आता है” = I know how to drive।'],
  gotpass: ['“ପାସ୍ କଲି” = I passed, “ଫେଲ୍ ହେଲି” = I failed।', '“पास हुआ” = I passed, “फेल हुआ” = I failed।'],
  near: ['near, behind, beside ପରେ ସିଧା ସ୍ଥାନର ନାମ ଆସେ: near my house।', 'near, behind, beside के बाद सीधे जगह का नाम आता है: near my house।'],
  closed: ['“ବନ୍ଦ” = closed, “ଖୋଲା” = open।', '“बंद” = closed, “खुला” = open।'],
  whodid: ['Who କର୍ତ୍ତା ହେଲେ did ଆସେ ନାହିଁ: Who told you?', 'Who कर्ता हो तो did नहीं आता: Who told you?'],
  apos: ['ଛୋଟ କରି ଲେଖିଲେ ’ ଚିହ୍ନ ଦିଅନ୍ତୁ: don’t, can’t, I’m।', 'छोटा करके लिखें तो ’ का निशान लगाइए: don’t, can’t, I’m।'],
  edfeel: ['ମଣିଷର ଅନୁଭବ ପାଇଁ -ed ଆସେ: I am bored, I am excited। ଜିନିଷ ପାଇଁ -ing: The film is boring।', 'इंसान के एहसास के लिए -ed आता है: I am bored, I am excited। चीज़ के लिए -ing: The film is boring।'],
  the3: ['army, police, navy ଆଗରୁ the ଲାଗେ: in the army।', 'army, police, navy से पहले the लगता है: in the army।']
};

// ---------- the rules ----------
// Pattern: words; a|b choices; :class; ? after a word = may be missing; ^ = first in the sentence, ~ = first in a part of it; $ = nothing more follows in this part.
// Correction: $1 is the first word of the pattern, and $2>3 is the second word in its V3 form (1 2 3 s g, p plural, q singular, b plain adjective).
const BE = { i: 'am', he: 'is', she: 'is', it: 'is', we: 'are', you: 'are', they: 'are' }, WAS = { i: 'was', he: 'was', she: 'was', it: 'was', we: 'were', you: 'were', they: 'were' };
const OBJ = { i: 'me', he: 'him', she: 'her', we: 'us', they: 'them' }, SUB = { me: 'I', him: 'he', her: 'she', us: 'we', them: 'they' }, POSS = { i: 'my', he: 'his', she: 'her', we: 'our', they: 'their', you: 'your', me: 'my' };
const three = w => /^(he|she|it)$/.test(w), past = s => s.some((w, i) => w === 'yesterday' || w === 'ago' || w === 'last' && /^(night|week|month|year|sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.test(s[i + 1] || '')), next = s => s.some((w, i) => w === 'tomorrow' && !/^(for|until|till|by|after)$/.test(s[i - 1] || '') || w === 'next' && /^(week|month|year|sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/.test(s[i + 1] || ''));
const daily = s => s.includes('daily') || s.some((w, i) => w === 'every' && s[i + 1] === 'day');
const sinceTime = s => { const f = s.indexOf('from'); if (f > 0 && (NUMBER(s[f + 1] || '') || s[f + 1] === 'many') && C.unit.has(s[f + 2]) && !/^(now|ago|to|before)$/.test(s[f + 3] || '')) return true; const i = s.indexOf('since'), w = s[i + 1] || ''; return i > 0 && (NUMBER(w) || C.week.has(w) || C.mon.has(w) || /^(january|february|morning|evening|yesterday|last|childhood|many|several|some|a|the|my|(19|20)\d\d|\d+)$/.test(w)); };
// "Ravi and he" is two people, but in "Ravi sings and he dances" a new part starts after "and"
const alone = ({ b, s, i }) => b !== 'and' || !['name', 'kin', 'sub', 'obj'].some(k => C[k].has(s[i - 2])) && s.slice(0, i - 1).some(x => VERB[x] || C.be.has(x));
const lasting = s => s.some((w, i) => C.hv.has(w) && /^(been|not|lived|worked|known|studied|taught|waited|stayed|learnt|learned|had|used|played|loved)$/.test(s[i + 1] || '')), told = s => s.some(w => kind(w, '2') && !kind(w, '1') || C.bew.has(w) || w === 'did' || w === 'didn\'t');
const vowel = (w, raw) => /^(lan|ram|rom|sim|nasa|nato|saarc|radar|laser|neet|man|wan|sarpanch)s?$/.test(w) ? false : /^[A-Z]{2,}s?$/.test(raw) ? /^[AEFHILMNORSX]/.test(raw) : /^(hour|honest|honou?r|heir|x-?ray)/.test(w) || /^[aeiou]/.test(w) && !/^(uni(?![nm])|unanim|u-|us[aeu]|util|ur[ai]|ubiq|eu|one$|one-|once|uk$|ufo$)/.test(w);
const HERS = ({ w, n }) => w[1] !== 'her' || !n || /^(the|a|an|that|how|why|what|where|when|who|if|about|to|in|on|at|and|but|again|everything|something|nothing|not|very|everyday|yesterday|today)$/.test(n);   // "explain her", but "explain her problem"
const AFTER = /^(of|by|for|with|from|to|than|about)$/;
const RULES = [
  // spelling and plurals that do not exist
  [':w', ({ w }) => WRONG[w[0]]?.[0], ({ w }) => WRONG[w[0]][1], ({ w, raw, b, n, label }) => !!WRONG[w[0]] && !(raw[0] === 'U' && label) && !(w[0] === 'r' && (label || !/^(how|where|what|who|why|when|we|you|they|u)$/.test(b) && !/^(u|you|we|they)$/.test(n)))],
  // words in the wrong place
  [':sub not :be', '$1 $3 not', 'not'], ['^not :v1', 'do not $2', 'dont'], ['^no :safe', 'do not $2', 'dont'], ['please to :v1', 'please $3', 'let'], ['let\'s|lets to :v1', 'let\'s $3', 'let'], ['let\'s :ing', 'let\'s $2>1', 'let'], ['my|your|his|her|our|their both', 'both $1', 'both'], [':sub very like|love|enjoy|want', '$1 really $3', 'very'],
  ['~:sub :food :v1|:vs|:v2v', '$1 $3 $2', 'order', ({ n }) => !n || C.adv.has(n) || /^(every|in|at|with|and)$/.test(n)], ['~:sub :place go|goes|went|going', ({ w }) => `${w[0]} ${w[2]} to ${/^(market|hospital|temple)$/.test(w[1]) ? 'the ' : ''}${w[1]}`, 'order'], ['~:sub home go|goes|went|come|came', '$1 $3 $2', 'order'], ['~:sub :v1|:vs :freq', '$1 $3 $2', 'freq', ({ w, n }) => !HELP.has(w[1]) && !(w[1] === 'say' || w[1] === 'says') && n !== 'again'],
  ['^^me and :w', '$3 and I', 'i', ({ w }) => !C.det.has(w[2])], ['^^me and my|his|her :one|:kin|:plu', 'my $4 and I', 'i', ({ w }) => w[2] === 'my'], ['^^:w and me :v1|:vs|:v2v|:be|:mod', '$1 and I $4', 'i'], [':goes :place', ({ w }) => `${w[0]} to ${/^(market|hospital|temple)$/.test(w[1]) ? 'the ' : ''}${w[1]}`, 'goto', ({ n }) => !PLURAL[n] && !SINGLE[n]], [':goes to market|bank|shop|station|river|office', '$1 to the $3', 'the2', ({ n }) => !PLURAL[n] && !SINGLE[n]], ['by foot', 'on foot', 'prep'], ['despite of', 'despite', 'prep'], ['please kindly', 'please', 'twice'], ['yours faithful|sincere', ({ w }) => `yours ${w[1] === 'sincere' ? 'sincerely' : 'faithfully'}`, 'well'],
  // introducing oneself, age
  ['my|his|her age is :numb years|year? old?', ({ w }) => `${{ my: 'I am', his: 'he is', her: 'she is' }[w[0]]} ${w[3]} years old`, 'age'],
  ['^myself is?', 'I am', 'self'], ['i have :numb year|years old', 'I am $3 $4>p $5', 'age'], ['he|she has :numb year|years old', '$1 is $3 $4>p $5', 'age'], ['i have :numb years $', 'I am $3 years old', 'age'],
  // subject and helping verb
  ['i is|are', 'I am', 'be', m => !/^(or|nor)$/.test(m.b) && alone(m)], ['he|she am|are', '$1 is', 'be', alone], ['~it am|are', 'it is', 'be'], [':wt am|is', '$1 are', 'be'], ['~you am|is', 'you are', 'be'],
  ['i|he|she were', '$1 was', 'was', m => alone(m) && !m.s.some(w => /^(if|wish|though)$/.test(w))], [':wt was', '$1 were', 'was'], ['~you was', 'you were', 'was'],
  ['^are|am|were he|she|it', ({ w }) => `${w[0] === 'were' ? 'was' : 'is'} ${w[1]}`, ({ w }) => w[0] === 'were' ? 'was' : 'be'], ['^is|am|was we|you|they', ({ w }) => `${w[0] === 'was' ? 'were' : 'are'} ${w[1]}`, ({ w }) => w[0] === 'was' ? 'was' : 'be'],
  [':iwt has', '$1 have', 'has'], ['~you has', 'you have', 'has'], ['he|she have', '$1 has', 'has', ({ b }) => !HELP.has(b)], ['~it have', 'it has', 'has', ({ b }) => !HELP.has(b)],
  ['he|she do|don\'t', ({ w }) => `${w[0]} ${w[1] === 'do' ? 'does' : 'doesn\'t'}`, 'does', ({ b }) => !HELP.has(b)], ['~it do|don\'t', ({ w }) => `it ${w[1] === 'do' ? 'does' : 'doesn\'t'}`, 'does'], [':iwt does|doesn\'t', ({ w }) => `${w[0]} ${w[1] === 'does' ? 'do' : 'don\'t'}`, 'does'], ['~you does|doesn\'t', ({ w }) => `you ${w[1] === 'does' ? 'do' : 'don\'t'}`, 'does'],
  ['do he|she|it', 'does $2', 'does', ({ b }) => !b || C.wh.has(b)], ['does i|we|you|they', 'do $2', 'does'],
  // one person or thing by name
  ['my|your|his|her|our|their|the :kin|boy|girl|man|woman|child|dog|bus are|were|have|do|don\'t', ({ w }) => `${w[0]} ${w[1]} ${{ are: 'is', were: 'was', have: 'has', do: 'does', 'don\'t': 'doesn\'t' }[w[2]]}`, ({ w }) => ({ are: 'be', were: 'was', have: 'has' })[w[2]] || 'does', ({ b, s }) => !HELP.has(b) && b !== 'and' && b !== 'or' && !AFTER.test(b) && !s.some(w => /^(if|wish|though)$/.test(w))],
  ['~:name are|were|have|don\'t', ({ w }) => `${w[0]} ${{ are: 'is', were: 'was', have: 'has', 'don\'t': 'doesn\'t' }[w[1]]}`, ({ w }) => ({ are: 'be', were: 'was', have: 'has' })[w[1]] || 'does', ({ b }) => b !== 'and' && !HELP.has(b)],
  ['~my|your|his|her|our|their|the :kin|boy|girl|man|woman|child :adv? :v1', '$1 $2 $3 $4>s', 's', ({ b, w, s }) => !HELP.has(b) && b !== 'and' && !HELP.has(w[3]) && !kind(w[3], '2') && !past(s)], ['~:name :adv? :safe', '$1 $2 $3>s', 's', ({ b, w, s }) => !HELP.has(b) && b !== 'and' && !kind(w[2], '2') && !past(s)],
  ['this|that are', ({ w }) => `${w[0] === 'this' ? 'these' : 'those'} are`, 'these', ({ b }) => !b], ['^these|those is', '$1 are', 'these'], ['~:sub|:name is|am|are|was|were :job', ({ w }) => `${w[0]} ${w[1]} ${vowel(w[2], w[2]) ? 'an' : 'a'} ${w[2]}`, 'job', ({ w, n }) => !/^(we|they|are|were)$/.test(w[0]) && w[1] !== 'are' && w[1] !== 'were' && (!n || C.prep.has(n) || n === 'in' || n === 'and')], ['my|your|his|her :kin is|was :job', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${vowel(w[3], w[3]) ? 'an' : 'a'} ${w[3]}`, 'job', ({ n }) => !n || C.prep.has(n) || n === 'in' || n === 'and'], [':name :object', ({ raw, w }) => `${w[0]}'s ${w[1]}`, 'own2', ({ b }) => b !== 'and'], ['it\'s tail|name|head|leg|legs|colour|color|mouth|own|food|eyes|body|owner|children', 'its $2', 'its'],
  ['each|either|neither of the|my|them|these|those|us :plu? have|are|were', ({ w }) => `${w.slice(0, 4).filter(Boolean).join(' ')} ${{ are: 'is', were: 'was', have: 'has' }[w[4]]}`, 'every'],
  // do, does, did
  ['^what|where|why|how|when :sub did|do|does not? :v1', '$1 $3 $2 $4 $5', 'ask', ({ q }) => q], ['^yesterday is', 'yesterday was', 'past'], ['~i|he|she|we|they|you|:name did :v2v', '$1 $3', 'did2'],
  [':did not? :sub|:name? :adv? :badg', '$1 $2 $3 $4 $5>1', 'did', ({ w }) => !/^(left|lost)$/.test(w[4]) || !!w[1] || !!w[2] || w[0] === 'didn\'t'], ['did the|my|your|his|her :one|:kin :bad', '$1 $2 $3 $4>1', 'did'],
  ['^do|does :sub :ing', ({ w }) => `${BE[w[1]]} ${w[1]} ${w[2]}`, 'be0x'], ['^do|does|did :sub are|is|am', ({ w }) => `${BE[w[1]]} ${w[1]}`, 'be0x'], [':dos not? :sub|:name? :bad', '$1 $2 $3 $4>1', 'do', ({ w }) => !!w[1] || !!w[2] || /n't$/.test(w[0])], ['does my|your|his|her|the :one|:kin :bad', '$1 $2 $3 $4>1', 'do'],
  // will, can, must ...
  ['will|shall not? can|must', ({ w }) => `will ${w[1]} ${w[2] === 'can' ? 'be able to' : 'have to'}`, 'able'], [':mod not? :sub? to :v1', '$1 $2 $3 $5', 'modal', ({ b }) => !C.det.has(b) && b !== 'no'], [':mod not? :sub? :badg', '$1 $2 $3 $4>1', 'modal', ({ b, w }) => !C.det.has(b) && !(w[0] === 'will' && b === 'free')], [':mod not? :sub? is|am|are|was|were', '$1 $2 $3 be', 'modal', ({ b }) => !C.det.has(b)],
  [':be can|will|must|should|could', '$2', 'be0', ({ w, b }) => C.sub.has(b)], ['will|would|may|might be :safe', '$1 $3', 'willbe', ({ n, w }) => n !== 'by' && (!ADJVERB.has(w[2]) || OBJECT(n))],
  // am, is, are with a wrong form
  ['i|he|she|we|you|they :bep not want|know|have|need|think|understand|like|believe|remember', ({ w }) => `${w[0]} ${three(w[0]) ? 'does' : 'do'} not ${w[3]}`, 'be0'], [':be not? build|write|make|speak|sell|give|teach|steal|break|grow|clean|wash|paint|cook in|by|at|on|with|from', '$1 $2 $3>3 $4', 'pas', ({ b }) => b && !C.sub.has(b) && !C.kin.has(b) && !C.name.has(b) && !C.person.has(b) && b !== 'and'],
  [':be born', ({ w, p }) => `${w[0] === 'are' ? 'were' : 'was'} born`, 'born', ({ w, s, b }) => C.bep.has(w[0]) && (w[0] !== 'are' || /^(we|you)$/.test(b) || s.some(x => CLASS.year(x) || x === 'ago' || x === 'yesterday') && b !== 'who' && b !== 'that')], ['i|he|she|we|you|they :bep not? agree', ({ w }) => w[2] ? `${w[0]} ${three(w[0]) ? 'does' : 'do'} not agree` : `${w[0]} ${three(w[0]) ? 'agrees' : 'agree'}`, 'be0'], [':sub :bep come from', ({ w }) => `${w[0]} ${three(w[0]) ? 'comes' : 'come'} from`, 'be0'],
  [':be not? :v1|:v2 by', '$1 $2 $3>3 by', 'pas'], [':be :v2', '$2', 'be0'], ['i|he|she|we|you|they :bep want|know|have|need|think|understand|belong|hope|believe', ({ w }) => `${w[0]} ${three(w[0]) ? to(w[2], 's') : w[2]}`, 'be0'], ['i|he|she|we|they :bep live in|at|with|here|near', ({ w }) => `${w[0]} ${three(w[0]) ? 'lives' : 'live'} ${w[3]}`, 'be0'],
  ['he|she|it is :vs', '$1 $3', 'be0', ({ w }) => !PLURAL[to(w[2], '1')]], ['^are|is you|we|they|he|she like|know|want|have|need|understand|speak|live', ({ w }) => `${three(w[1]) ? 'does' : 'do'} ${w[1]} ${w[2]}`, 'askdo'], ['^is|are|am :sub :vs', ({ w }) => `${three(w[1]) ? 'does' : 'do'} ${w[1]} ${to(w[2], '1')}`, 'askdo'],
  [':be :sub? not? :safe', '$1 $2 $3 $4>g', 'ing', ({ w, n }) => !ADJVERB.has(w[3]) || OBJECT(n)], ['i|he|she|we|they :be not? play|work|read|see|sleep|cook|study|wait|watch|listen|talk|walk|learn|wash|clean|drink|run', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${to(w[3], 'g')}`, 'ing', ({ w }) => !(C.bew.has(w[1]) && w[3] === 'read')], [':hv been :state', '$1 $3>3', 'state'],
  // have and the third form
  [':have not? :sub? :adv? :v2', '$1 $2 $3 $4 $5>3', 'v3'], [':hv not? :sub? :adv? :safe', '$1 $2 $3 $4 $5>3', 'v3', ({ w }) => !kind(w[4], '3')], [':hv been :safe', '$1 $2 $3>g', 'been'], ['i|we|they|you have already|just|never|not see|play|finish|watch|read|do|work|visit', '$1 $2 $3 $4>3', 'v3', ({ w }) => !kind(w[3], '3')],
  ['i|we|they|you|he|she have|has play|watch|finish|visit|complete|learn|start|call|open|close|clean|wash|cook', '$1 $2 $3>3', 'v3', ({ n }) => !!n],
  // tense and time words
  [':hv :sub :adv? :v3', ({ w }) => `did ${w[1]} ${to(w[3], '1')}`, 'past', ({ s }) => past(s) && !s.includes('since') && !s.includes('until')], [':hv not :v3', ({ w }) => `did not ${to(w[2], '1')}`, 'past', ({ s }) => past(s) && !s.includes('since') && !s.includes('until')], [':hv already|just? :v3', '$3>2', 'past', ({ s, n }) => past(s) && !s.includes('since') && !s.includes('until') && !HELP.has(n)], ['i|you|he|she|it|we|they have|has been', ({ w, n }) => `${w[0]} ${n === 'to' ? 'went' : WAS[w[0]]}`, 'past', ({ s, n }) => past(s) && !s.includes('since') && !s.includes('for') && !kind(n, 'g')],
  ['~:iwt|you :v1', '$1 $2>2', 'past', ({ s, b, w }) => past(s) && !told(s) && !HELP.has(b) && !HELP.has(w[1]) && !kind(w[1], '2') && !s.some(x => /^(before|since|to|if|when|what|that|who)$/.test(x) && x !== 'to')], ['~he|she :vs', '$1 $2>2', 'past', ({ s }) => past(s) && !told(s) && !s.some(x => /^(since|if|when|what|that|who)$/.test(x))],
  [':sub :bep', ({ w }) => `${w[0]} ${WAS[w[0]]}`, 'past', ({ s, n }) => past(s) && !told(s) && !s.some(x => /^(since|if|when|what|that|who|because|going)$/.test(x)) && n !== 'been'], ['~:sub :v2v', '$1 will $2>1', 'fut', ({ s, w }) => next(s) && !past(s) && !/^(said|told|asked|thought|knew|promised|decided|wanted|planned|hoped|had|agreed)$/.test(w[1]) && s.filter(x => kind(x, '2') && !kind(x, '1')).length === 1], [':sub :bew', '$1 will be', 'fut', ({ s, n }) => next(s) && !past(s) && !kind(n, 'g')],
  [':sub :bep :ing', ({ w }) => `${w[0]} ${to(w[2], three(w[0]) ? 's' : '1')}`, 'habit', ({ s }) => daily(s) && !s.some(x => /^(these|nowadays|this|getting)$/.test(x)) && !s.includes('going') || daily(s) && s.join(' ').match(/going to (school|college|office|work|the)/)],
  ['^when :hv :sub :v3', ({ w }) => `when did ${w[2]} ${to(w[3], '1')}`, 'past'], [':hv :v3 in :year', '$2>2 in $4', 'past', ({ s }) => !s.includes('since')],
  // since and for
  [':sub :bep :ing', ({ w }) => `${w[0]} ${three(w[0]) ? 'has' : 'have'} been ${w[2]}`, 'since', ({ s }) => sinceTime(s) && !daily(s)], [':sub :bep :adj|ill|absent|sick|here|there|unwell|free since', ({ w }) => `${w[0]} ${three(w[0]) ? 'has' : 'have'} been ${w[2]} since`, 'since', ({ s }) => sinceTime(s)],
  ['since a|some|many|several|:numb :unit|long', 'for $2 $3', 'for', ({ n }) => n !== 'ago'], ['since last|past :numb|few :unit', 'for the $2 $3 $4', 'for'], ['from :numb|many :unit', 'for $2 $3', 'for', ({ n }) => !/^(now|ago|to|before)$/.test(n)], ['for :year|morning|yesterday|childhood|:week|:mon', 'since $2', 'for', ({ s }) => lasting(s)], ['for last :week|week|month|year', 'since $2 $3', 'for', ({ s, w }) => lasting(s) && C.week.has(w[2])], ['since from', 'since', 'for'], ['from since', 'since', 'for'],
  // comparing
  ['more|most :comp|:sup', '$2', 'more'], [':comp then', '$1 than', 'then'], ['more :w then', 'more $2 than', 'then', ({ e, n }) => !!n], [':comp from|to me|him|her|us|them|you|:name|my|your|his', '$1 than $3', 'then', ({ b }) => b !== 'the'], ['senior|junior|superior|inferior than', '$1 to', 'senior'], ['prefer|prefers|preferred :w than', '$1 $2 to', 'senior'], ['prefer|prefers|preferred :w :w than', '$1 $2 $3 to', 'senior'], ['as :comp as', 'as $2>b as', 'asas'], ['as :w than', 'as $2 as', 'asas'], [':be :sup :one|river|building|state|team', '$1 the $2 $3', 'the'],
  // a, an, one, many
  ['a|an :w', ({ w, raw }) => `${vowel(w[1], raw[1]) ? 'an' : 'a'} ${w[1]}`, 'an', ({ w, raw, i, label }) => !(raw[0] === 'A' && (i || label)) && !/^(alone|and|or|is|are|was|in|of|to|at|on|the|with|for|from|by|as)$/.test(w[1]) && /^([a-z'’-]+|[A-Z][a-z'’-]+|[A-Z]{2,}s?)$/.test(raw[1]) && /^[a-z]/.test(w[1]) && (/[aeiouy]/.test(w[1]) || /^[A-Z]{2,}$/.test(raw[1])) && !C.hv.has(w[1]) && !C.be.has(w[1]) && (vowel(w[1], raw[1]) ? 'an' : 'a') !== w[0]], ['a|an advice|information|furniture|news|homework|luggage|equipment', ({ w }) => w[1] === 'homework' ? 'homework' : `a piece of ${w[1]}`, 'piece', ({ n }) => !n || /^(for|about|to|on|from|of|in|that|which|and|but|is|was|please|with|at|yesterday|today|when|because|so|by|last|this|every|here|there|now)$/.test(n)],
  ['one of my|the|his|her|our|their|your|these|those :w? :one', '$1 $2 $3 $4 $5>p', 'oneof', ({ n, raw }) => !PLURAL[n] && !SINGLE[n] && !/^[A-Z]/.test(raw[4])], ['one of my|the|his|her|our|their|your|these|those :w? :plu are|were|have', ({ w }) => `${w.slice(0, 5).filter(Boolean).join(' ')} ${{ are: 'is', were: 'was', have: 'has' }[w[5]]}`, 'oneis'],
  [':numb|:many :one', '$1 $2>p', 'many', ({ n, b, raw }) => !/^[A-Z]/.test(raw[1]) && !PLURAL[n] && !SINGLE[n] && NOUN[n] !== 'p' && !(/[a-z]{2}[^su]s$/.test(n) && !VERB[n] && !/^(always|sometimes|does|this|has|was|is|perhaps|besides|as)$/.test(n)) && !/^(old|long|high|note|coin|trip|story|walk|drive|break|leave|holiday|journey|meeting|rupee)$/.test(n) && !/^(class|room|level|chapter|page|number|no|platform|section|grade|rank|lesson|question|a|an|the)$/.test(b)], ['each|every|a|an|another|one :plu', '$1 $2>q', 'one', ({ w, n }) => w[1] !== 'people' && w[1] !== 'glasses'], ['this :plu', 'these $2', 'these', ({ w, n }) => !/^(hours|days|weeks|months|years|minutes)$/.test(w[1])], ['^that :plu', 'those $2', 'these', ({ w }) => w[1] !== 'people'],
  ['much :plu', 'many $2', 'much'], ['many :mass', 'much $2', 'much', ({ n }) => !/^(bottles|bags|cups|glasses|shops|books)$/.test(n)], [':crowd is|was|has', ({ w }) => `${w[0]} ${{ is: 'are', was: 'were', has: 'have' }[w[1]]}`, 'people', ({ b, s, i }) => !AFTER.test(b) && !AFTER.test(s[i - 2] || '') && !(s[i - 2] === 'how' && AFTER.test(s[i - 3] || ''))], [':nois are|were|have', ({ w }) => `${w[0]} ${{ are: 'is', were: 'was', have: 'has' }[w[1]]}`, 'news', ({ b, s, i }) => b !== 'and' && !AFTER.test(b) && !AFTER.test(s[i - 2] || '')], [':all1 are|were|have', ({ w }) => `${w[0]} ${{ are: 'is', were: 'was', have: 'has' }[w[1]]}`, 'every', ({ b }) => !HELP.has(b)], ['every|each :one are|were|have', ({ w }) => `${w[0]} ${w[1]} ${{ are: 'is', were: 'was', have: 'has' }[w[2]]}`, 'every'],
  // there is, there are
  ['there is|was many|several|:numb|few', ({ w }) => `there ${w[1] === 'is' ? 'are' : 'were'} ${w[2]}`, 'there'], ['there is|was some|no|any|:num :plu', ({ w }) => `there ${w[1] === 'is' ? 'are' : 'were'} ${w[2]} ${w[3]}`, 'there'], ['there are|were a|an|one :one', ({ w }) => `there ${w[1] === 'are' ? 'is' : 'was'} ${w[2]} ${w[3]}`, 'there'], ['there have|has', ({ n }) => `there ${NUMBER(n) || C.many.has(n) ? 'are' : 'is'}`, 'thave', ({ n }) => n !== 'been' && !C.adv.has(n) && n !== 'not'],
  // small words
  ['discuss|discusses|discussed|discussing about', '$1', 'noprep'], ['reach|reached|reaches|reaching to|at', '$1', 'noprep'], ['enter|entered|enters into|in the|a|my|his|her|our', '$1 $3', 'noprep', ({ n }) => !/^(agreement|contract|partnership|deal|conversation|discussion|treaty|marriage)$/.test(n)], ['marry|marries with', '$1', 'noprep'], ['married with', 'married to', 'prep'], [':goes to home|here|there', '$1 $3', 'home'], ['good|bad in :topic', '$1 at $3', 'prep'], ['afraid|scared from', '$1 of', 'prep'], ['angry on|upon', 'angry with', 'prep'], ['similar with', 'similar to', 'prep'], ['depend|depends|depended in|of|from', '$1 on', 'prep'], ['interested for|at|on', 'interested in', 'prep'], ['proud for|on|from', 'proud of', 'prep'], ['fond in|for|with', 'fond of', 'prep'], ['full with', 'full of', 'prep'], ['capable to|for', 'capable of', 'prep', ({ w }) => w[1] === 'for'], ['suffer|suffers|suffering|suffered with|by|of|in', '$1 from', 'prep', ({ w, b, n }) => (w[0] !== 'suffering' || C.be.has(b) || b === 'been') && !(w[1] === 'in' && /^(silence|the|this|that|a|january|february|march|april|may|june|july|august|september|october|november|december|\d+)$/.test(n))], ['arrive|arrives|arrived to', '$1 at', 'prep'], ['belong|belongs from', '$1 to', 'prep'], ['consist|consists|consisted in|with', '$1 of', 'prep'], ['comprise|comprises|comprised of', '$1', 'noprep', ({ b }) => !C.be.has(b)],
  ['listen|listens|listening|listened me|him|her|us|them|music|the|my|your|his', '$1 to $2', 'want'], ['wait|waits|waiting|waited me|him|her|us|them|you|the', '$1 for $2', 'want'], ['look|looking|looked me|him|her|them|my|your', '$1 at $2', 'want', HERS], ['explain|explained|explains :obj', '$1 to $2', 'want', HERS], ['say|says|said :obj', ({ w }) => `${{ say: 'tell', says: 'tells', said: 'told' }[w[0]]} ${w[1]}`, 'tell', HERS], ['tell|tells|told|telling to :obj|you|my|the|his', '$1 $3', 'tell'], ['ask|asks|asked|asking to :obj|my|the|his', '$1 $3', 'noprep'], ['i|we|he|she|they request|requested|order|ordered for', '$1 $2', 'noprep'],
  ['return|returned|returning back', '$1', 'twice'], ['repeat|repeated again', '$1', 'twice'], ['cousin brother|sister', 'cousin', 'twice'],
  // day, month, clock
  ['in|at :week', 'on $2', 'day'], ['on|at :year', 'in $2', 'day'], ['on|at :mon', 'in $2', 'day', ({ n }) => !/^\d/.test(n)], ['in|on :clock am|pm|o\'clock', 'at $2 $3', 'day'], ['in|at :clock :mon', 'on $2 $3', 'day'], ['in|at :mon :clock', 'on $2 $3', 'day'], [':num thirty|fifteen|twenty|ten|forty|fifty|forty-five o\'clock', '$1 $2', 'clock'], ['in|at|on :part', 'in the $2', 'part', ({ n }) => !/^(class|classes|shift|time|show|batch|walk)$/.test(n)], ['in|on night', 'at night', 'part'], ['in|on|at last|next :unit|night|:week', '$2 $3', 'last'], ['in|on|at today|yesterday|tomorrow', '$2', 'last', ({ w, b }) => !(w[0] === 'in' && /^(come|comes|came|coming|go|goes|went|drive|drove|get|got|check|checked|drop|dropped|move|moved|call|called|step|stepped)$/.test(b))], ['today morning|afternoon|evening', 'this $2', 'this'], ['today night', 'tonight', 'this'], ['yesterday night', 'last night', 'this'], ['in home', 'at home', 'prep'],
  // to have, to know
  ['i|we|you|they :be having a|an|two|three|:num? :mine', ({ w }) => `${[w[0], C.bew.has(w[1]) ? 'had' : 'have', w[3], w[4]].filter(Boolean).join(' ')}`, 'own'], ['he|she is|was having a|an|two|three|:num? :mine', ({ w }) => `${[w[0], w[1] === 'was' ? 'had' : 'has', w[3], w[4]].filter(Boolean).join(' ')}`, 'own'],
  [':sub :bep not? :state the|a|you|me|him|her|it|them|us|what|this|that|to|everything|english|my|your|his|:topic', ({ w }) => `${w[0]} ${w[2] ? `${three(w[0]) ? 'does' : 'do'} not ${to(w[3], '1')}` : to(w[3], three(w[0]) ? 's' : '1')} ${w[4]}`, 'state'],
  // not twice
  ['don\'t|doesn\'t|didn\'t|not have|want|need|know|see|buy|eat|drink some', '$1 $2 any', 'any'],
  ['don\'t|doesn\'t|didn\'t|can\'t|cannot|won\'t|not :w nothing|nobody|nowhere|none', ({ w }) => `${w[0]} ${w[1]} ${{ nothing: 'anything', nobody: 'anybody', nowhere: 'anywhere', none: 'any' }[w[2]]}`, 'neg'], ['don\'t|doesn\'t|didn\'t|not have|has|know|see|want no', ({ w }) => `${w[0]} ${w[1]} any`, 'neg', ({ n }) => !!n],
  // words that go in pairs
  ['neither :w or', 'neither $2 nor', 'nor'], ['neither :w :w or', 'neither $2 $3 nor', 'nor'], ['either :w nor', 'either $2 or', 'nor'], ['too :w that', 'so $2 that', 'so', ({ n }) => C.sub.has(n) || C.det.has(n)], ['so :tired to :v1', 'too $2 to $4', 'so'],
  ['^if :sub|:name will not? :v1', ({ w }) => `if ${w[1]} ${w[3] ? `${C.iwt.has(w[1]) || w[1] === 'you' ? 'do' : 'does'} not ${w[4]}` : to(w[4], C.iwt.has(w[1]) || w[1] === 'you' ? '1' : 's')}`, 'ifw'], ['until|unless|before|after :sub will :v1', ({ w }) => `${w[0]} ${w[1]} ${to(w[3], three(w[1]) ? 's' : '1')}`, 'ifw'], ['as soon as :sub will :v1', ({ w }) => `as soon as ${w[3]} ${to(w[5], three(w[3]) ? 's' : '1')}`, 'ifw'], ['^when :sub will :v1', ({ w }) => `when ${w[1]} ${to(w[3], three(w[1]) ? 's' : '1')}`, 'ifw', ({ q, s }) => !q && s.filter(x => C.sub.has(x)).length > 1],
  ['although|though :w', '$1 $2', 'pair', () => false],
  // real and not real
  ['if i was you', 'if I were you', 'were'], ['wish :sub am|is|are|was', 'wish $2 were', 'were', ({ w }) => w[2] !== 'was' || w[1] === 'i'], ['wish :sub have|can', ({ w }) => `wish ${w[1]} ${w[2] === 'can' ? 'could' : 'had'}`, 'were'], ['high time :sub :v1|:vs', 'high time $3 $4>2', 'were'], ['unless :sub don\'t|doesn\'t :v1', ({ w }) => `unless ${w[1]} ${to(w[3], three(w[1]) ? 's' : '1')}`, 'unless'], ['unless :sub do|does not :v1', ({ w }) => `unless ${w[1]} ${to(w[4], three(w[1]) ? 's' : '1')}`, 'unless'], ['^hardly|scarcely :sub had', '$1 had $2', 'hardly'], ['^no sooner :sub had', 'no sooner had $3', 'hardly'], ['^no sooner :sub :v2v', 'no sooner did $3 $4>1', 'hardly'], ['i|he|she|we|they|you use to :v1', '$1 used to $4', 'used', ({ b }) => !HELP.has(b)],
  ['ask|asked|asks|know|knows|tell|told|wonder|wondered :obj? what|where|why|when|how did :sub :v1', '$1 $2 $3 $5 $6>2', 'ind'], ['ask|asked|asks|know|knows|tell|told|wonder|wondered :obj? what|where|why|when|how do|does :sub :v1', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${w[4]} ${to(w[5], three(w[4]) ? 's' : '1')}`, 'ind'], ['ask|asked|asks|know|knows|tell|told|wonder|wondered :obj? what|where|why|when|how|who :be :subx|you|it $', '$1 $2 $3 $5 $4', 'ind'],
  // questions
  ['^:sub :be :adj|ready|ill|sure|okay|there|here|:ing', '$2 $1 $3', 'ask', ({ q, n, s, w }) => q && !/^(right|ok|okay|no|yes)$/.test(s.at(-1)) && !s.slice(3).some(x => C.sub.has(x) || /n't$/.test(x))],
  ['^what|where|why|how|who|when :sub :be|:mod|have|has', ({ w }) => `${w[0]} ${w[2]} ${w[1]}`, 'ask', ({ q, s, n }) => (q || s.length < 6 && w3(s)) && !s.slice(3).some(x => C.be.has(x)) && !(C.hv.has(s[2]) && !kind(n, '3'))], ['^what|where|why|how|when i|you|we|they :v1', '$1 do $2 $3', 'askdo', ({ q, s }) => q && !s.slice(3).some(x => C.be.has(x) || /^(do|does|did)$/.test(x))], ['^what|where|why|how|when he|she|it :vs', '$1 does $2 $3>1', 'askdo', ({ q, s }) => q && !s.slice(3).some(x => C.be.has(x) || /^(do|does|did)$/.test(x))], ['^what|where|why|how|when :sub :v2v', '$1 did $2 $3>1', 'askdo', ({ q, s }) => q && !s.slice(3).some(x => C.be.has(x) || /^(do|does|did)$/.test(x))],
  // I or me, my
  ['between :w and i', 'between $2 and me', 'obj'], [':prep :subx', ({ w }) => `${w[0]} ${OBJ[w[1]]}`, 'obj', ({ n, s }) => !HELP.has(n) && !C.be.has(n) && !VERB[n] && !C.adv.has(n)], ['let :subx', ({ w }) => `let ${OBJ[w[1]]}`, 'obj'], ['saw|see|sees|know|knows|like|likes|love|loves|helped|help|helps|told|tell|tells|asked|ask|asks|gave|give|gives|called|call|calls|met|meet|invited|teach|teaches|taught :subx $', ({ w }) => `${w[0]} ${OBJ[w[1]]}`, 'obj'],
  ['^^me|him|them|us am|is|are|was|were|have|has|:v1|:vs', ({ w }) => `${SUB[w[0]]} ${w[1]}`, 'subj'], ['^her is|was|has|:vs', 'she $2', 'subj', ({ w, n }) => !PLURAL[to(w[1], '1')] && !/^(is|are|was|were|have|has|and|of)$/.test(n)], ['i|he|she|we|they|you|me father|mother|brother|sister|friend|name|house|book|school|village|teacher|family|uncle|aunt', ({ w }) => `${POSS[w[0]]} ${w[1]}`, 'poss', ({ b }) => !/^(give|gave|show|send|call|told|tell|buy|bought|teach|for)$/.test(b)],
  // fixed phrases
  ['do|did|done|doing|does not? a|this|the|many|some|same|any|no? mistake|mistakes', ({ w }) => [{ do: 'make', did: 'made', done: 'made', doing: 'making', does: 'makes' }[w[0]], w[1], w[2] || (w[3] === 'mistake' ? 'a' : ''), w[3]].filter(Boolean).join(' '), 'mistake', ({ w }) => !w[1]], ['open|on the :lamp', 'turn on the $3', 'lamp', ({ w, b }) => w[0] === 'open' || !b], ['close|off the :lamp', 'turn off the $3', 'lamp', ({ w, b }) => w[0] === 'close' || !b], ['eat|eats|ate|eating|eaten :drinks', ({ w }) => `${{ eat: 'drink', eats: 'drinks', ate: 'drank', eating: 'drinking', eaten: 'drunk' }[w[0]]} ${w[1]}`, 'drink'], ['see|sees|saw|seeing|seen tv|television', ({ w }) => `${{ see: 'watch', sees: 'watches', saw: 'watched', seeing: 'watching', seen: 'watched' }[w[0]]} ${w[1]}`, 'tv'],
  // how something is done
  ['sing|sings|sang|speak|speaks|dance|dances|write|writes|cook|cooks|play|plays|played|drive|drives|swim|swims|work|works|sleep|slept good', '$1 well', 'well', ({ n }) => !n || /^(in|at|on|every|now|but|and)$/.test(n)], ['drive|drives|drove|work|works|write|writes|walk|walks|speak|speaks careful|careless', ({ w }) => `${w[0]} ${w[1]}ly`, 'well', ({ n }) => !n], ['work|works|worked|working|study|studies|studied|studying hardly', '$1 hard', 'hard'], ['smell|smells|taste|tastes|look|looks|looked|feel|feels|felt|sound|sounds sweetly|nicely|beautifully|happily|sadly|angrily', ({ w }) => `${w[0]} ${{ sweetly: 'sweet', nicely: 'nice', beautifully: 'beautiful', happily: 'happy', sadly: 'sad', angrily: 'angry' }[w[1]]}`, 'smell', ({ n }) => !n], ['play|plays|played|playing the :game', '$1 $3', 'game', ({ n }) => !/^(match|game|team)$/.test(n)], ['^sun|moon|earth is|rises|sets|shines|moves|goes', 'the $1 $2', 'sun'], [':person which', '$1 who', 'who', ({ n }) => n !== 'is' || true],
  // to + verb
  ['for :safe', 'to $2', 'forto', ({ b }) => b !== 'look'],
  [':to to :badg', '$1 to $3>1', 'to'], [':to :safe', '$1 to $2', 'to', ({ w, n }) => w[0] !== 'try' && w[0] !== 'plan'], ['want|wants|wanted play|work|help|sleep|read|see|drink|visit|study', '$1 to $2', 'to'], ['enjoy|enjoys|enjoyed|finish|finished|avoid|avoids|mind to :v1', '$1 $3>g', 'enjoy', ({ w, b }) => w[0] !== 'mind' || !C.det.has(b) && b !== 'in'], ['let|lets|make|makes|made :obj|you to :v1', '$1 $2 $4', 'let'], ['forward to :v1', '$1 to $3>g', 'fwd'],
  // he go, they goes, I going, she happy
  ['he|she|it :adv? :v1', '$1 $2 $3>s', 's', ({ b, w, s, i }) => (w[0] !== 'it' || START(s, i)) && alone({ b, s, i }) && !HELP.has(b) && !/^(make|makes|made|let|see|saw|hear|heard|watch|help|suggested?|recommend(ed)?|demand(ed)?|insist(ed)?)$/.test(b) && !HELP.has(w[2]) && !kind(w[2], '2') && !past(s) && !s.slice(0, i).some(x => /^(suggested?|recommend(ed)?|demand(ed)?|insist(ed)?)$/.test(x))], ['i|we|they :adv? :vs', '$1 $2 $3>1', 'nos', ({ w }) => !HELP.has(w[2])], ['~you :adv? :vs', 'you $2 $3>1', 'nos', ({ w }) => !HELP.has(w[2])],
  [':subx not? :ing', ({ w }) => `${w[0]} ${BE[w[0]]} ${w[1]} ${w[2]}`, 'need', ({ b }) => !C.be.has(b) && !/^(while|when|and|been|keep|like|than)$/.test(b)], ['^you not? :ing', 'you are $2 $3', 'need', ({ q }) => !q], ['~:sub a|an', ({ w }) => `${w[0]} ${BE[w[0]]} ${w[1]}`, 'need', ({ b }) => !C.be.has(b) && !HELP.has(b)], ['~:subx not? very? :adj', ({ w }) => `${w[0]} ${BE[w[0]]} ${w[1]} ${w[2]} ${w[3]}`, 'need', ({ b }) => !C.be.has(b) && !HELP.has(b) && !C.wh.has(b)], ['^my|your|his|her|our :kin a|an', '$1 $2 is $3', 'need']
];
// ---------- what students here write most ----------
// Sentences thought in Odia or Hindi and put into English word by word. These rules come before the others.
const ends = n => !n || /^(for|about|to|on|from|of|in|at|with|by|and|but|or|so|because|when|while|if|that|which|who|is|was|are|were|will|can|has|have|had|please|yesterday|today|tomorrow|now|here|there|last|next|this|every|daily|also|too|very|near|after|before|since|than|then|as|i|he|she|it|we|they|you)$/.test(n);
const MAKEIS = { are: 'is', were: 'was', have: 'has' }, MAKEARE = { is: 'are', was: 'were', has: 'have' }, TELL = { say: 'tell', says: 'tells', said: 'told', saying: 'telling', speak: 'tell', speaks: 'tells', spoke: 'told', speaking: 'telling', tell: 'tell', tells: 'tells', told: 'told' };
const DOES = { make: 'do', makes: 'does', made: 'did', making: 'doing' }, CLASSNO = { fifth: 'five', sixth: 'six', seventh: 'seven', eighth: 'eight', ninth: 'nine', tenth: 'ten', eleventh: 'eleven', twelfth: 'twelve' };
const many_ = w => PLURAL[w] || ({ kilo: 'kilos', litre: 'litres', liter: 'liters', packet: 'packets', plate: 'plates', piece: 'pieces', spoon: 'spoons', rupee: 'rupees' })[w] || w, a_ = w => `${vowel(w, w) ? 'an' : 'a'} ${w}`, not_ = (who, v) => `${who} ${three(who) ? 'does' : 'do'} not ${v}`;
Object.assign(C, {
  city: set('puri cuttack bhubaneswar konark rourkela sambalpur berhampur balasore bhadrak jajpur keonjhar jamshedpur kolkata delhi mumbai chennai hyderabad bangalore odisha orissa india angul dhenkanal koraput rayagada jharsuguda baripada paradip'),
  desc: set('beautiful intelligent good bad nice kind clever honest brave happy sad angry tired hungry thirsty difficult easy simple hot cold big small tall short long important useful interesting busy poor rich strong weak old young new expensive cheap costly heavy late lazy dirty clean famous hard'),
  thing: set('car bike cycle scooter laptop computer phone mobile dog cat cow house brother sister son daughter friend problem question doubt plan dream idea meeting job ticket pen pencil book bag headache cold chance holiday exam test interview party camera shop garden ball bat girlfriend boyfriend'),
  unc: set('news advice information furniture homework weather work luck knowledge progress traffic equipment luggage'), eatable: set('rice sugar milk water tea coffee juice oil salt bread flour dal food advice vegetables sweets fish fruit biscuits'), measure: set('kilo kilos kg litre litres liter liters glass glasses cup cups bottle bottles packet packets bag bags plate plates piece pieces spoon spoons'),
  doesit: set('teach teaches taught speak speaks spoke sing sings sang play plays played dance dances danced write writes wrote cook cooks cooked swim swims drive drives drove explain explains explained paint paints draw draws'), knowsit: set('know knows knew do does did understand understands understood read reads work works worked sleep sleeps slept'), asks: set('ask asks asked know knows tell tells told wonder wondered understand')
});
for (const k of ['city', 'desc', 'thing', 'unc', 'eatable', 'measure', 'doesit', 'knowsit', 'asks']) CLASS[k] = w => C[k].has(w);
CLASS.unitall = w => C.unit.has(w) || /^(morning|afternoon|evening|night|time)$/.test(w); CLASS.sing = w => !!PLURAL[w] || C.job.has(w) || C.kin.has(w) || NOUN[w] === 's' && LIVE.has(w) || /^[a-z]{3,}(er|or|ist|ian)$/.test(w) && !COMPARE[w] && !/^(other|another|ever|never|over|after|under|later|rather|clever|together|water|weather|butter|paper|power|order|matter|summer|winter|number|dinner|colour|color|favour|labour|further|whether|neither|either|inferior|superior|senior|junior|poor|floor|door|indoor|outdoor)$/.test(w);
const DEGREE = {}; for (const c in COMPARE) DEGREE[COMPARE[c]] = [c, Object.keys(MOST).find(m => MOST[m] === COMPARE[c])]; CLASS.base = w => !!DEGREE[w];
const AREBE = ({ w }) => `${w.slice(0, -1).filter(Boolean).join(' ')} ${MAKEARE[w.at(-1)]}`, ISBE = ({ w }) => `${w.slice(0, -1).filter(Boolean).join(' ')} ${MAKEIS[w.at(-1)]}`;
const MORE = [
  // can able to
  ['can|could|can\'t|cannot|couldn\'t not? able to? :v1', '$1 $2 $5', 'able2'], ['who is|are knowing|wanting|liking|having|needing|understanding|believing', ({ w }) => `who ${to(w[2], 's')}`, 'state'],
  // no one, nobody
  ['nobody|nothing|none don\'t|doesn\'t :v1', '$1 $3>s', 'neg'], ['nobody|nothing|none do|does not :v1', '$1 $4>s', 'neg'], ['nobody|nothing|none didn\'t :v1', '$1 $3>2', 'neg'], ['nobody|nothing|none did not :v1', '$1 $4>2', 'neg'], ['no one don\'t|doesn\'t :v1', '$1 $2 $4>s', 'neg'], ['no one do|does not :v1', '$1 $2 $5>s', 'neg'], ['no one didn\'t :v1', '$1 $2 $4>2', 'neg'], ['no any', 'no', 'neg'],
  ['until|till :sub|:name don\'t|doesn\'t :v1', ({ w }) => `${w[0]} ${w[1]} ${to(w[3], three(w[1]) || C.name.has(w[1]) ? 's' : '1')}`, 'until'], ['until|till :sub|:name do|does not :v1', ({ w }) => `${w[0]} ${w[1]} ${to(w[4], three(w[1]) || C.name.has(w[1]) ? 's' : '1')}`, 'until'],
  // the subject comes once, and "I" comes last
  ['^^my|our|your|his|her|their :kin he|she is|was|has|can|will|:vs', '$1 $2 $4', 'dbl', ({ w }) => !(w[3] === 'is' && false)], ['^^:name he|she is|was|has|can|will|:vs', '$1 $3', 'dbl'], ['^^my|our|your|his|her|their :plu they are|were|have|can|will|:v1', '$1 $2 $4', 'dbl'],
  ['^^i and my elder|younger|best|old|little|big|small :w', 'my $4 $5 and I', 'i'], ['^^i and my :w', 'my $4 and I', 'i', ({ w }) => !ADJ.has(w[3])], ['^^i and you|he|she|they|:name', '$3 and I', 'i'],
  [':sub|:name|:kin told that', '$1 said that', 'tell', ({ n }) => C.sub.has(n) || C.name.has(n) || /^(there|the|my|his|her|our|your|their)$/.test(n)], ['i|he|she :bep :numb :numb? years|year $', '$1 $2 $3 $4 years old', 'age'],
  ['when|after|before|until|till :sub will :v1', ({ w }) => `${w[0]} ${w[1]} ${to(w[3], three(w[1]) ? 's' : '1')}`, 'ifw', ({ s, i, q }) => !q && i > 1 && s.slice(0, i).some(x => /^(will|shall|please)$/.test(x)) && !s.slice(Math.max(0, i - 3), i).some(x => C.asks.has(x))],
  // one and many
  ['both|all|many|most|some|few|two|three of them|us|you|these|those is|was|has', AREBE, 'num', ({ b }) => !AFTER.test(b) && b !== 'in'], ['one|each of them|us|you|these|those are|were|have', ISBE, 'oneis'], ['the number of :w are|were|have', ISBE, 'numberof'], ['trousers|pants|scissors|spectacles|clothes|jeans|shoes is|was|has', AREBE, 'pairw', ({ b }) => b !== 'of'],
  ['is|was there any|many|several|two|three|four|five|some :plu', ({ w }) => `${MAKEARE[w[0]]} there ${w[2]} ${w[3]}`, 'there'], ['are|were there a|an|one :one', ({ w }) => `${MAKEIS[w[0]]} there ${w[2]} ${w[3]}`, 'there'], ['how many :w is|was there', ({ w }) => `how many ${w[2]} ${MAKEARE[w[3]]} there`, 'there'],
  ['many|much|several|more works', ({ w }) => w[0] === 'more' ? 'more work' : 'a lot of work', 'work', ({ n }) => ends(n) && n !== 'of'], ['have|has|had|get|got|doing|do a|an|one work', '$1 some work', 'work', ({ n }) => ends(n) && n !== 'of'],
  ['a|an good|bad|great|nice|sad|big|new|useful|important|beautiful|hard|wonderful|excellent :unc', '$2 $3', 'piece', ({ w, n }) => ends(n) && !(n === 'of' && /^(work|knowledge)$/.test(w[2]))], ['a|an long|short|black|white|brown|curly|beautiful|thick|silky|straight|nice hair', '$2 $3', 'piece', ({ n }) => ends(n)],
  ['less :plu', 'fewer $2', 'less'], ['few|fewer money|water|milk|rice|sugar|information|furniture|homework|salt|oil|tea|bread|knowledge|patience|luck', ({ w }) => `${w[0] === 'few' ? 'little' : 'less'} ${w[1]}`, 'less', ({ n }) => ends(n)], ['a|an one :w', 'one $3', 'twice', ({ w }) => !/^(time|day|way|man|year)$/.test(w[2]) && !!PLURAL[w[2]] || /^(doubt|question|problem)$/.test(w[2])],
  ['there is|was one|a|:numb? hundred|thousand|lakh|crore', ({ w }) => `there ${MAKEARE[w[1]]} ${w[2]} ${w[3]}`, 'there'], ['we are :numb brother|brothers and sister|sisters', 'we are $3 brothers and sisters', 'many'], ['there was|were a|an|two|three|four|one :w who|which|that have|has', '$1 $2 $3 $4 $5 had', 'past2'], ['the|a|an|this|that|my|his|her|our|one boy|girl|man|woman|student|person|friend|teacher|brother|sister|child who|that have', '$1 $2 $3 has', 'has'],
  // measures: two kilos of rice, one and a half hours
  [':numb :measure :eatable', ({ w }) => `${w[0]} ${many_(w[1])} of ${w[2]}`, 'ofq'], ['a|an|one :measure :eatable', '$1 $2 of $3', 'ofq', ({ w }) => !/s$/.test(w[1]) || w[1] === 'glass'],
  ['one|:numb and half :w', ({ w }) => `${w[0]} and a half ${many_(w[3])}`, 'half'], ['one|:numb and a half :one|kilo|litre', ({ w }) => `${w[0]} and a half ${many_(w[4])}`, 'many'], [':numb|hundred|thousand|lakh|crore rupee', '$1 rupees', 'many'],
  ['are|were best|good|close|new|old friend', '$1 $2 friends', 'many', ({ n }) => ends(n)], ['there are|were a|an|one :w :one', ({ w }) => `there ${MAKEIS[w[1]]} ${w[2]} ${w[3]} ${w[4]}`, 'there', ({ w }) => w[3] !== 'of' && !PLURAL[w[3]]], ['so :adj|:desc so :sub|the|my', 'so $2 that $4', 'so'],
  ['for|get|getting|got|find|finding job', '$1 a job', 'art', ({ n }) => ends(n)], ['look|looks|looking a|an job|house|room|flat|book|girl|boy|school|teacher|place|bride|groom', '$1 for $2 $3', 'want'],
  // a and an
  ['i|you|he|she|it|this|that|:name is|am|are|was not? very? :desc :sing', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${w[3] ? `a very ${w[4]}` : a_(w[4])} ${w[5]}`, 'art', ({ n, b }) => ends(n) && b !== 'of'], ['is|was holiday|festival', '$1 a $2', 'art', ({ n }) => ends(n)], ['i|he|she is|am|was child|kid|baby|boy|girl|student', '$1 $2 a $3', 'art', ({ n }) => ends(n)], [':goes for walk|run|ride|drive|swim|trip|movie|film|jog|tour', '$1 for a $3', 'art', ({ n }) => ends(n)], ['is|was|be|become|becomes|became police', '$1 a police officer', 'art', ({ n, s, b }) => ends(n) && n !== 'and' && !/^(the|they|we|these|those)$/.test(b) && !s.some(x => x === 'it')], ['in|join|joined army|police|navy', '$1 the $2', 'the3', ({ n }) => ends(n)], ['have|has|had|want|wants|need|needs|bought|buy|see|saw|got :thing', ({ w }) => `${w[0]} ${a_(w[1])}`, 'art', ({ n }) => ends(n)],
  ['a|an :sup', 'the $2', 'the', ({ w, n }) => !/^(friend|friends|seller|man|buddy)$/.test(n) && !(w[1] === 'best' && !n)],
  // comparing
  ['beautiful|intelligent|difficult|expensive|interesting|important|famous|useful|dangerous|careful|popular|comfortable|handsome|honest than', 'more $1 than', 'more2', ({ b }) => !/^(more|less|as|so)$/.test(b)], ['more :base than', ({ w }) => `${DEGREE[w[1]][0]} than`, 'more'], [':base than', ({ w }) => `${DEGREE[w[0]][0]} than`, 'more2', ({ b }) => !/^(as|so|less|more)$/.test(b)], ['the more|most :base :sing', ({ w }) => `the ${DEGREE[w[2]][1]} ${w[3]}`, 'more'],
  // elder, very much beautiful, speaks very good
  ['elder than|to', 'older than', 'elder'], ['very|too much :desc', 'very $3', 'verymuch', ({ n }) => ends(n)], ['so much :desc', 'so $3', 'verymuch', ({ n }) => ends(n)], ['like|likes|liked|love|loves|loved|enjoy|enjoys|enjoyed very much :w :w? :w? $', '$1 $4 $5 $6 $2 $3', 'veryp', ({ w }) => !/^(and|but|because|when|if|to|in|that|so|too|for|at|as)$/.test(w[3])],
  [':doesit|:knowsit :w? :w? very|so|too|really good $', ({ w }) => `${w.slice(0, 4).filter(Boolean).join(' ')} well`, 'well', ({ w }) => !w.slice(1, 3).some(x => C.be.has(x) || /^(a|an|that|look|looks|looked|feel|feels|felt|taste|tastes|smell|smells|sound|sounds|something|anything|nothing|everything)$/.test(x))], [':doesit :w :w? good $', ({ w }) => `${w.slice(0, 3).filter(Boolean).join(' ')} well`, 'well', ({ w }) => !w.slice(1, 3).some(x => C.be.has(x) || /^(a|an|that|very|so|too|really|look|looks|something|anything|nothing|everything|for)$/.test(x))],
  // whose name
  ['my|your|his|her|our|their :kin name|house|car|mobile|bike|bag|job|village|school|age|birthday|dream|shop|office|number|room|marriage|wedding|health|phone|book|salary', ({ w }) => `${w[0]} ${w[1]}'s ${w[2]}`, 'own2', ({ n }) => !n || /^(is|was|are|were|in|at|and|has|near|because|but|today|yesterday|very|not)$/.test(n)], ['mine name|father|mother|brother|sister|friend|house|village|school|book|phone|bag', 'my $2', 'poss'],
  // to + verb, -ing after a small word
  ['interested to :v1', 'interested in $3>g', 'ingafter', ({ n }) => n !== 'about'], ['capable to :v1', 'capable of $3>g', 'ingafter'], ['interested|good|bad|fond|tired|capable|proud|afraid|thinking|instead|dream|dreaming in|at|of :safe', '$1 $2 $3>g', 'ingafter', ({ b }) => b !== 'no'], ['interested|good|bad|fond|tired in|at|of play|dance|cook|drive|study|watch|travel|help|visit|clean|wash :game|:food|:drinks|my|your|his|her|the|a|new|english|others|people|films|movies|bikes|cars', '$1 $2 $3>g $4', 'ingafter'],
  ['like|likes|liked|love|loves|loved|have|has|had|start|started|starts|begin|began|begins|learn|learning|learnt|how|ready|able|forget|forgot|allowed|asked|told|me|him|her|them|us|you to :badg', '$1 to $3>1', 'to', ({ w }) => !kind(w[2], 'g') || /^(like|likes|liked|love|loves|have|has|had|want|ready|able|how|told|asked|allowed)$/.test(w[0])],
  ['want|wants|wanted that :sub|:name should|will|must|can? :v1|:vs', ({ w }) => `${w[0]} ${OBJ[w[2]] || w[2]} to ${to(w[4], '1')}`, 'wantto'], ['want|wants|wanted that my|his|her|our|their|your :kin should|will|must|can? :v1|:vs', ({ w }) => `${w[0]} ${w[2]} ${w[3]} to ${to(w[5], '1')}`, 'wantto'],
  ['suggest|suggests|suggested|recommend|recommended you|me|him|her|them|us to :v1', ({ w }) => `${w[0]} that ${SUB[w[1]] || w[1]} ${w[3]}`, 'suggest'],
  ['know|knows|knew to :v1', '$1 how to $3', 'howto'], ['get|got pass|passed', 'passed', 'gotpass'], ['get|got fail|failed', 'failed', 'gotpass'],
  // small words that are not needed
  ['near|inside|behind|beside|outside from|of the|a|my|our|your|his|her|their|:city', '$1 $3', 'near', ({ w }) => !(/^(inside|outside)$/.test(w[0]) && w[1] === 'of')],
  [':sub|:name|:kin married with|to', '$1 married', 'noprep', ({ b }) => !C.be.has(b)], ['in|on|at every :unitall', 'every $3', 'last'], ['in|on|at this|last|next :unitall|:week|year', '$2 $3', 'last', ({ w }) => !(w[0] === 'at' && w[2] === 'time') && !(w[0] === 'in' && /^(week|month|year|hour|time)$/.test(w[2]) && w[1] === 'this')],
  ['respect|respects|respected|obey|obeys|obeyed|visited|resemble|resembles|requested to :obj|you|my|our|your|his|their|the|elders|parents|teachers', '$1 $3', 'noprep', ({ w, b }) => !/^respect/.test(w[0]) || C.sub.has(b) || C.mod.has(b) || /^(to|always|not|don't|doesn't|didn't|never|also|children|students|people|everyone|everybody|who)$/.test(b)], ['help|helps|helped|call|calls|called|phone|phoned|meet|met|invite|invited|contact|contacted|miss|missed|love|loves to :obj|you', '$1 $3', 'noprep', ({ b }) => !C.det.has(b) && !VERB[b] && b !== 'a'],
  ['enjoy|enjoyed|enjoys|enjoying in|at|on|of|with the|a|my|our|your|his|her|their|this|that party|picnic|film|movie|trip|wedding|marriage|function|festival|show|match|game|concert|food|tour|journey|class|ceremony|music|holidays|holiday|vacation|song|songs|lunch|dinner', '$1 $3 $4', 'noprep'],
  ['from in', 'from', 'prep', ({ n }) => C.city.has(n)], ['by walk', 'on foot', 'prep'], ['by walking $', 'on foot', 'prep', ({ s }) => s.some(x => C.goes.has(x))], ['by a|an bus|train|car|bike|bicycle|plane|taxi|auto|boat|ship', 'by $3', 'prep', ({ s }) => s.some(x => C.goes.has(x) || /^travel/.test(x)) && !s.some(x => /^(hit|killed|injured|run|knocked)$/.test(x))], ['between :w to :w', 'between $2 and $4', 'between'],
  ['the :city', '$2', 'placename', ({ n }) => ends(n) && n !== 'of'], ['speak|speaks|speaking|spoke|learn|learns|learning|learnt|know|knows|study|studying|teach|teaches the english|hindi|odia', '$1 $3', 'placename', ({ n }) => ends(n)], ['in east|west|north|south', 'in the $2', 'east', ({ n, raw }) => ends(n) && !/^[A-Z]/.test(raw[1])],
  // from, since, for
  ['from last|past :numb|few|many|some :unit', 'for the $2 $3 $4', 'for'], ['from|since the last|past :numb|few|many|some :unit', 'for the $3 $4 $5', 'for'], ['since|from long time?', 'for a long time', 'for', ({ n }) => n !== 'ago' && n !== 'back'], ['from a long time', 'for a long time', 'for', ({ n }) => n !== 'ago'], [':numb|few|some|many :unit before $', '$1 $2 ago', 'ago', ({ s }) => s.some(x => V2only(x)) && !s.some(x => /^(had|have|has|will|after|or)$/.test(x))],
  [':hv been work|play|study|watch|wait|walk|talk|help|live in|at|on|for|here|there|with|from|to', '$1 $2 $3>g $4', 'been'],
  // going somewhere, living somewhere
  [':goes to shopping|swimming|fishing|dancing|hiking|camping|trekking|jogging|running|cycling', '$1 $3', 'goshop'], [':goes to|for|on? a? picnic', '$1 on a picnic', 'goshop', ({ w }) => !(w[2] === 'a' && /^(on|for)$/.test(w[1]))], [':goes :city', '$1 to $2', 'goto', ({ w }) => !/^(coming)$/.test(w[0]) || true],
  ['live|lives|lived|living|stay|stays|stayed|staying :city', '$1 in $2', 'living'], ['live|lives|lived|living at|on :city|village|city|town', '$1 in $3', 'living'], [':sub :bep in|at|near :w live $', ({ w }) => `${w[0]} ${three(w[0]) ? 'lives' : 'live'} ${w[2]} ${w[3]}`, 'living'],
  ['is|are|was|were broke|stole|wrote|gave|took|chose|tore|froze', '$1 $2>3', 'pas', ({ b }) => b && !C.sub.has(b) && !LIVE.has(b) && !NAMES.has(b)], [':hv been lived|worked|studied|waited|stayed|played in|at|here|there|for|since|with|as', '$1 $2 $3>g $4', 'been'],
  [':hv been died|come|arrived|happened|become|begun', '$1 $3', 'have3'], ['watch|clock|phone|fan|bus|train|rain|car|bike|machine|engine|motor is stop $', '$1 has stopped', 'have3'], ['will|would|shall|should|must|may|might not? fine|happy|late|absent|busy|sick|ready|able|present|successful|angry|rich|famous|sad|tired|hungry|good|there|here', '$1 $2 be $3', 'need', ({ n, b }) => n !== 'be' && ends(n)], ['will|would a|an :w', '$1 be $2 $3', 'need', ({ n }) => ends(n)],
  // to have
  [':sub :bep fever|headache|cough|cold-fever', ({ w }) => `${w[0]} ${three(w[0]) ? 'has' : 'have'} a ${w[2]}`, 'fever'], [':sub have|has hungry|thirsty|tired|ready|happy|sad|busy|sick|ill|afraid|late|angry', ({ w }) => `${w[0]} ${BE[w[0]]} ${w[2]}`, 'hungry'], ['i|we|you|they|he|she :bep not having', ({ w }) => not_(w[0], 'have'), 'own'],
  [':bep fear of', '$1 afraid of', 'afraid'], ['i|we|you|they|he|she fear|fears of|from', ({ w }) => `${w[0]} ${BE[w[0]]} afraid of`, 'afraid'],
  // feelings of a person
  ['i|we am|are|was|were very|so|not|too|really|feeling? exciting|boring|interesting|surprising|confusing|disappointing|shocking|frightening', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${w[3].replace(/ing$/, 'ed')}`, 'edfeel', ({ n }) => !/^(you|him|her|them|the|my|a|his|our|your)$/.test(n)], ['he|she|they is|are|was|were very|so|not|too|really? exciting|interesting|surprising|confusing in|about|for|by|at', ({ w }) => `${w[0]} ${w[1]} ${w[2]} ${w[3].replace(/ing$/, 'ed')} ${w[4]}`, 'edfeel'],
  // fixed phrases
  ['it|this|that is depend|depends on|upon', '$1 depends $4', 'be0'], ['shop|shops|bank|banks|school|schools|office|college|market|door|gate|window|store is|are|was|were close', '$1 $2 closed', 'closed', ({ n }) => ends(n) && n !== 'to' && n !== 'by'], [':sub have|has|had born', ({ w }) => `${w[0]} ${WAS[w[0]]} born`, 'born'],
  ['is|are|was|were paining', ({ w }) => w[0] === 'is' ? 'hurts' : 'hurt', 'ache'], ['make|makes|made|making my|his|her|our|your|their|the? homework|exercise|exercises', ({ w }) => `${DOES[w[0]]} ${w[1]} ${w[2]}`, 'dohw'],
  ['say|says|said|saying|speak|speaks|spoke|speaking a? lie|lies', ({ w }) => `${TELL[w[0]]} ${w[2] === 'lie' ? 'a lie' : 'lies'}`, 'lie'], ['say|says|said|saying the? truth', ({ w }) => `${TELL[w[0]]} the truth`, 'lie'], ['tell|tells|told truth', '$1 the truth', 'lie'], ['tell|tells|told|telling lie', '$1 a lie', 'lie'],
  ['have|has? passed out from|of the|my|our? college|school|university', ({ w }) => `graduated from ${w[4]} ${w[5]}`, 'grad'], ['have|has? passed out my|the? diploma|degree|graduation|engineering|iti', ({ w }) => `completed ${w[3] || 'my'} ${w[4]}`, 'grad'],
  ['your|his|her good name', '$1 name', 'goodname', ({ n }) => ends(n) || n === '?'], ['am|is|are|was|were|been doing a|the? job|service in|at|as|with|from|for', '$1 working $5', 'jobdo'], ['i|we|they|you do a|the? job|service in|at|as|for', '$1 work $5', 'jobdo'], ['he|she does a|the? job|service in|at|as|for', '$1 works $5', 'jobdo'],
  ['is|are|was|were a|an good|great|nice|best|excellent|very? cooker', ({ w }) => `${w[0]} ${w[1]} ${w[2]} cook`, 'cook', ({ w }) => !!w[2]],
  ['class|standard fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth', ({ w }) => `${w[0]} ${CLASSNO[w[1]]}`, 'class10'], ['read|reads|reading in class|college|school|polytechnic|university|iti', ({ w }) => `${{ read: 'study', reads: 'studies', reading: 'studying' }[w[0]]} in ${w[2]}`, 'study', ({ b, n }) => (!b || C.sub.has(b) || C.be.has(b) || C.name.has(b) || C.kin.has(b)) && n !== 'that'],
  ['is mean|means of', 'is the meaning of', 'mean'], ['is the|a mean of this|that|the|it word|sentence?', 'is the meaning of $5 $6', 'mean', ({ w }) => w[4] !== 'the' || !!w[5]], [':bep start|begin from|on|at|in|today|tomorrow|now|next', ({ w }) => `${w[0] === 'is' ? to(w[1], 's') : w[1]} ${w[2]}`, 'be0', ({ b }) => !C.subx.has(b) && b !== 'you'],
  // questions
  [':wh is|are|am|was|were :sub do', '$1 $2 $3 doing', 'ing'],
  [':wh is|am|was you|we|they', ({ w }) => `${w[0]} ${w[1] === 'was' ? 'were' : 'are'} ${w[2]}`, ({ w }) => w[1] === 'was' ? 'was' : 'be', ({ n, b }) => !!n && !b], [':wh are|am|were he|she|it', ({ w }) => `${w[0]} ${w[1] === 'were' ? 'was' : 'is'} ${w[2]}`, ({ w }) => w[1] === 'were' ? 'was' : 'be', ({ b }) => !b], ['^do|does :sub can|will|must|should|could|would', '$3 $2', 'ask'], ['who did :v1|:v2v|:v3 :obj|you|this|that|the|it', ({ w }) => `who ${to(w[2], '2')} ${w[3]}`, 'whodid'], ['who is|was :ing he|she is|was|has', '$1 $2 $3 $5', 'dbl'],
  // questions inside a sentence
  [':asks :obj? what|where|why|when|how|who is|was|are|were your|his|her|my|our|their|the|this|that :w $', '$1 $2 $3 $5 $6 $4', 'ind', ({ w }) => !(w[2] === 'who' && w[4] === 'the') && !MOST[w[5]] && !kind(w[5], 'g')], [':asks :obj? what|where|why|when|how is|was|are|were your|his|her|my|our|their|the :w :w $', '$1 $2 $3 $5 $6 $7 $4', 'ind', ({ w }) => !/^(matter|problem|best|reason|difference|meaning)$/.test(w[5]) && !MOST[w[5]] && !kind(w[6], 'g') && !C.prep.has(w[6]) && !LINKS.test(w[6]) && !WHEN_.test(w[6])], [':asks :obj? what|where|why|when|how|who is|was this|that|it $', '$1 $2 $3 $5 $4', 'ind'],
  [':asks :obj? what|where|why|when|how :be :sub :ing|:adj|from|here|there|so', '$1 $2 $3 $5 $4 $6', 'ind'], [':asks :obj? what|where|why|when|how will|can|should|have|has :sub :v1|:v3|been', '$1 $2 $3 $5 $4 $6', 'ind'],
  ['ask|asks|asked|wonder|wondered :obj|you? that where|what|why|how|when|who|whether|if', '$1 $2 $4', 'that2'], ['not|don\'t|doesn\'t|didn\'t know|understand that where|what|why|how|who|when', '$1 $2 $4', 'that2']
];
const HELP = set('do does did will would can could shall should may might must let have has had am is are was were been be not to don\'t doesn\'t didn\'t won\'t can\'t cannot isn\'t aren\'t wasn\'t');
const LEAD = set('that because if when while so then as since although though what where why how before after until unless whether think know say said hope believe sure and but or than today tomorrow yesterday now');
const START = (s, i) => i === 0 || LEAD.has(s[i - 1]), w3 = s => !s.slice(3).some(x => /^(is|are|was|were|do|does|did)$/.test(x));
WHY.be0x = WHY.ask;
// A danda right after an English word looks like the letter l, so a space that does not break keeps them apart
for (const k in WHY) WHY[k] = WHY[k].map(x => x.replace(/([A-Za-z0-9])।/g, '$1\u00a0।'));

const compiled = [RULES[0], ...MORE, ...RULES.slice(1)].map(([p, out, why, when]) => ({ first: p[0] === '^', lead: p[1] === '^', part: p[0] === '~', last: p.endsWith(' $'), slots: p.replace(/^[\^~]+/, '').replace(/ \$$/, '').split(' ').map(x => { const opt = x.endsWith('?'), all = x.replace(/\?$/, '').split('|'), cls = all.filter(a => a[0] === ':').map(a => CLASS[a.slice(1)]), lit = new Set(all.filter(a => a[0] !== ':')); return { opt, ok: w => lit.has(w) || cls.some(f => f(w)) }; }), out, why, when, p }));
for (const r of compiled) for (const x of r.slots) if (!x.ok) throw new Error(r.p);

const split = text => String(text).replace(/[‘’`]/g, "'").replace(/\s+([.,!?;:])(?=\s|$)/g, '$1').replace(/[“”"]/g, '').replace(/\bi'm\b/gi, 'I am').replace(/\b(he|she|it|that|there|what|where|who|how)'s\b(?= (a|an|the|not|my|your|very|so|too|going|coming|\w+ing)\b)/gi, '$1 is').replace(/\b(we|you|they)'re\b/gi, '$1 are').replace(/\b(i|we|you|they)'ve\b/gi, '$1 have').replace(/\b(i|we|you|he|she|they)'ll\b/gi, '$1 will').replace(/\b(is|are|was|were|has|have|had)n't\b/gi, '$1 not').replace(/([.,!?;:])(?=\S)/g, (m, c, i, t) => /\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || '') ? c : c + ' ').trim().split(/\s+/).filter(Boolean)
  .map(x => { const m = /^(.*?)([.,!?;:]*)$/.exec(x); return { raw: m[1], w: m[1].toLowerCase(), end: m[2] }; }).filter(x => x.raw);
const shape = (raw, w) => /^[A-Z]/.test(raw) && raw.toLowerCase() === w ? raw : w === 'i' ? 'I' : w;
const form = (w, k) => k === 'p' ? PLURAL[w] || w : k === 'q' ? SINGLE[w] || w : k === 'b' ? COMPARE[w] || w : to(w, k);

// only words of time stand before it: "Yesterday me and my brother went"
const led = (t, s, i) => { let a = i; while (a && !/[.?!]/.test(t[a - 1].end)) a--; const x = s.slice(a, i).join(' ') + ' ', m = LEADS.exec(x); return !!m && m[0] === x; };
function hit(tokens) {
  const s = tokens.map(t => t.w), q = /\?/.test(tokens.at(-1)?.end || '');
  for (const r of compiled) for (let i = 0; i < s.length; i++) {
    if (r.first && i && !/[.?!]/.test(tokens[i - 1].end) && !(r.lead && led(tokens, s, i)) || r.part && !(START(s, i) || tokens[i - 1]?.end)) continue;
    // the words of one sentence only
    let from = i; while (from && !/[.?!]/.test(tokens[from - 1].end)) from--; let till = i; while (till < s.length - 1 && !/[.?!]/.test(tokens[till].end)) till++;
    const got = [], seek = (k, j) => { if (k === r.slots.length) return j; const x = r.slots[k], broken = j > i && tokens[j - 1].end; if (!broken && j < s.length && x.ok(s[j])) { got[k] = j; const e = seek(k + 1, j + 1); if (e) return e; } if (x.opt) { got[k] = -1; return seek(k + 1, j); } return 0; };
    const e = seek(0, i); if (!e || r.last && !(e === s.length || tokens[e - 1].end)) continue;
    const w = got.slice(0, r.slots.length).map(j => j < 0 ? '' : s[j]), raw = got.slice(0, r.slots.length).map(j => j < 0 ? '' : tokens[j].raw);
    const m = { w, raw, label: tokens.slice(from, till + 1).some((t, k) => /^[B-HJ-TV-Z]$/.test(t.raw) && t.raw !== 'R' || t.raw === 'A' && k > 0), s: s.slice(from, till + 1), i: i - from, b: i > from && !tokens[i - 1].end ? s[i - 1] : '', n: tokens[e - 1].end ? '' : s[e] || '', q: /\?/.test(tokens[till].end), e };
    if (r.when && !r.when(m)) continue;
    const out = (typeof r.out === 'function' ? r.out(m) : r.out.replace(/\$(\d)(?:>(\w))?/g, (_, d, k) => { const x = w[d - 1] || ''; return x && k ? form(x, k) : x; }));
    if (!out) continue; const text = out.replace(/\s+/g, ' ').trim(); if (text === w.filter(Boolean).join(' ')) continue;
    return { i, e, text, why: typeof r.why === 'function' ? r.why(m) : r.why, rule: r.p };
  }
  return null;
}
// "Although ... but" and "because ... so" stand far apart
function pairs(tokens) {
  const s = tokens.map(t => t.w), a = /^(although|though)$/.test(s[0]) ? 'but' : /^(because|as|since)$/.test(s[0]) ? 'so' : ''; if (!a) return null;
  const j = s.indexOf(a, 3); return j > 0 && !/[.?!]/.test(tokens.slice(0, j).map(t => t.end).join('')) && (a === 'but' || tokens[j - 1].end === ',' && (C.sub.has(s[j + 1]) || C.det.has(s[j + 1]) || C.name.has(s[j + 1]))) ? { i: j - 1, e: j + 1, text: s[j - 1], why: 'pair', rule: a, end: ',' } : null;
}
function far(tokens) {
  const s = tokens.map(t => t.w), t = s.join(' '), j = (a, b, c) => { const k = s.indexOf(b, 3); return t.startsWith(a) && k > 0 ? { i: k, e: k + 1, text: c, why: 'nor', rule: a } : null; };
  return j('no sooner', 'when', 'than') || (/^(hardly|scarcely) (had|did)/.test(t) ? j(s[0], 'than', 'when') : null);
}
// ---------- who does it, and when ----------
// The rules above look at words that stand side by side. This part finds the subject, the verb and the time words in each part of a sentence,
// so that it also works for "my father", "the boys", "Ravi and Gopal" and for every place of "yesterday".
const NOUN = {}, LIVE = new Set();                              // noun → s (one), p (many) or ? (both); people and animals
const nouns = (list, live) => list.split(' ').forEach(x => { const [a, b = s_(a)] = x.split('/'); NOUN[b] = 'p'; NOUN[a] = 's'; if (live) { LIVE.add(a); LIVE.add(b); } });
nouns('man/men woman/women child/children person/people boy girl student teacher friend brother sister father mother son daughter uncle aunt cousin neighbour doctor farmer driver player worker nurse singer leader king queen baby lady policeman/policemen postman/postmen soldier engineer clerk shopkeeper guest passenger officer manager headmaster principal boss maid grandfather grandmother wife/wives husband parent kid thief/thieves fisherman/fishermen carpenter tailor customer villager patient classmate servant beggar dog cat cow bird goat horse elephant tiger lion monkey snake crow parrot hen ant bee rabbit peacock buffalo', true);
nouns('bus train car bike cycle ship plane sun moon star river tree flower shop school bank office college exam class lesson film match clock bell phone computer fan light door window book pen bag shirt room house village town city country road picture letter word question machine engine motor pump hand leg eye hair/hair tooth/teeth foot/feet shoe mango apple banana egg chair table bottle glass key box market temple hospital station marriage festival price colour quality taste size bunch field shirt watch garden bridge fruit story song name hobby dream subject address birthday salary village answer idea reason problem interview meeting newspaper language hostel kitchen roof wall floor bed cup plate knife/knives key battery charger laptop mobile website goal aim job habit');
'water milk rice money sugar food rain news homework work furniture information weather tea bread music'.split(' ').forEach(x => { NOUN[x] = 's'; });
'family team group staff'.split(' ').forEach(x => { NOUN[x] = '?'; LIVE.add(x); }); NOUN.police = 'p'; LIVE.add('police');
const NAMES = set('ravi sita gita gopal anil rina mina kabita sunita rahul bikash amit hari raju maya sanjay manoj suresh ramesh mahesh dinesh rajesh rakesh mukesh ganesh deepak ashok vijay ajay sunil anita sujata puja pooja priya mamata sasmita sarita swati laxmi lakshmi radha krishna ram rama shyam mohan sohan karan arjun rohit mohit sumit amita kavita geeta seeta meena reena leena tina tapan pintu rinku soumya subham pradeep prakash santosh biswajit debasis sudhir subrat pramod binod arun varun kiran asha usha papa mummy mom dad daddy mama india odisha');
const ME = { i: 'i', you: 'p', we: 'p', they: 'p', he: 's', she: 's', it: 's' };
const DET = set('my your his her our their the a an this that these those every each all both many several few some no two three four five six seven eight nine ten'), ONE = set('a an this that every each'), ALL = set('these those all both many several few two three four five six seven eight nine ten');
const ADJ = set('old young little small big good bad poor rich new tall short beautiful kind brave clever honest lazy elder younger eldest youngest best first second third other same whole naughty wise strong weak sick black white red blue green happy sad great famous favourite');
const STATEOF = set('happy sad ready late tired sick ill hungry thirsty angry poor rich tall sorry absent busy afraid weak strong clever honest lazy kind beautiful good bad');   // "My father ill" has no am, is, are
const MILD = set('always never often usually sometimes also still only really just already ever generally rarely seldom now daily yesterday today tomorrow suddenly');
// a new subject may follow these words
const FRONT = set('that because if when while so then as since although though what where why how before after until till unless whether think thinks know knows say says said hope hopes believe sure and but or today tomorrow yesterday now daily sometimes usually often always glad happy sorry afraid certain');
const STOPS = set('because when while if although though who which what where why how whether unless whom whose'), JOIN = set('and but or');
const DAYS = '(?:mon|tues|wednes|thurs|fri|satur|sun)day', SPAN = '(?:minute|hour|day|week|month|year)s?';
const LEADS = new RegExp(`^(?:(?:and|but|so|then|well|oh|yes|ok|look|listen|today|tomorrow|yesterday|now|daily|sometimes|usually|often|generally|once|suddenly|at present|at this moment|right now|one day|this (?:morning|evening|week|month|year)|every (?:day|morning|evening|night|week|month|year|${DAYS})|(?:last|next) (?:night|evening|week|month|year|time|summer|winter|${DAYS})|the day (?:before yesterday|after tomorrow)|(?:\\w+) ${SPAN} ago|long ago|in the (?:morning|evening|afternoon)|in \\d{4}|at night|on ${DAYS}s?|yesterday (?:morning|evening|night)|morning|evening|night) )+`);
const LASTS = new RegExp(`^(night|evening|week|month|year|time|summer|winter|${DAYS}|january|february|march|april|june|july|august|september|october|november|december)$`), NEXTS = new RegExp(`^(week|month|year|${DAYS})$`);
const AWAY = set('since until till by for from of about like as after over during than in on the'), THIS_YEAR = new Date().getFullYear();
// these verbs tell of something that is true for a long time, so "now" and "for years" treat them in another way
const STATE = set('know want like need love hate prefer believe belong own understand have think agree live work teach');
const ACTION = set('go come eat read write play sleep cook watch run walk sing dance rain talk wash clean cry wait swim drink do'), EVENT = set('go come buy sell meet see eat drink give take reach return arrive bring get send call tell say ask play dance watch visit enjoy feel stay cook start finish stop walk run sleep sit make write read');
const ALONE = set('go come arrive return sleep fall rise laugh cry start finish stop leave rain ring wake'), MOVE = set('go come eat drink sit stand sleep reach return arrive open close start'), MIND = set('know remember think ask tell say wonder forget believe hope miss hate understand');
const HAVE3 = set('pass finish complete do lose forget buy see eat write take read break cook clean wash open close sell find win learn visit watch drink'), PASSIVE = set('write make build catch break steal take give teach cook kill open close clean paint sell buy invite discover punish help ask tell send find complete finish use wash draw throw print repair collect bring');
const ADJVERB = set('open close clean cut put hurt free complete');       // "is open" is right, "is open the door" is not
const FINITE = w => C.be.has(w) || C.have.has(w) || C.mod.has(w) || C.dos.has(w) || C.did.has(w), plain = w => kind(w, '1') && !kind(w, '2'), V2only = w => kind(w, '2') && !kind(w, '1'), V3only = w => kind(w, '3') && !kind(w, '2') && !kind(w, '1') && w !== 'been';
const OBJECT = w => DET.has(w) || C.obj.has(w) || C.food.has(w) || C.game.has(w) || C.drinks.has(w) || C.topic.has(w) || NUMBER(w) || w === 'homework' || w === 'you' || w === 'it';
// Is the word at g used as a verb? "is go", "is open the door"
const doing = (s, g) => kind(s[g] || '', '1') && (!ADJVERB.has(s[g]) || OBJECT(s[g + 1] || ''));
const isName = (t, i, a) => { const x = t[i], w = x.w; return NAMES.has(w) || i > a && /^[A-Z][a-z]+$/.test(x.raw) && !NOUN[w] && !PROPER.has(w) && !DET.has(w) && !VERB[w] && !HELP.has(w) && !ADJ.has(w) && !(t[i - 1] && !t[i - 1].end && i - 1 > a && /^[A-Z][a-z]/.test(t[i - 1].raw)) && !(!x.end && /^[A-Z][a-z]/.test(t[i + 1]?.raw || '')); };

// The words that say who does it: { e: where they end, n: s p i ?, live, pro: the pronoun }
function oneWho(t, s, i, z, a) {
  if (i >= z) return null; const w = s[i], own = /^(.+)'s$/.exec(w)?.[1]; let j = i, num = '';
  if (ME[w]) return { e: i + 1, n: ME[w], live: w !== 'it', pro: w };
  if (C.all1.has(w)) return { e: i + 1, n: 's', live: true }; if (w === 'no' && s[i + 1] === 'one') return { e: i + 2, n: 's', live: true };
  if (/^(one|each|neither|either)$/.test(w) && s[i + 1] === 'of') { const x = oneWho(t, s, i + 2, z, a); return x && !x.pro && x.n === 'p' ? { ...x, n: 's' } : null; }
  if (isName(t, i, a)) return { e: i + 1, n: !NAMES.has(w) && /s$/.test(w) ? '?' : 's', live: true, name: true };
  if (own && (NAMES.has(own) || i > a && /^[A-Z]/.test(t[i].raw))) j = i + 1;
  else if (DET.has(w)) { num = ONE.has(w) ? 's' : ALL.has(w) ? 'p' : ''; j = i + 1; if (/^(all|both)$/.test(w) && DET.has(s[j])) j++; }
  else if (!NOUN[w] || i !== a && (NOUN[w] !== 'p' && s[i - 1] !== 'and' || VERB[w])) return null;
  while (j > i && j < z && !t[j - 1].end && (ADJ.has(s[j]) && !NOUN[s[j]] || C.num.has(s[j]) || /'s$/.test(s[j]) && NOUN[s[j].slice(0, -2)])) { if (C.num.has(s[j])) num = 'p'; j++; }
  const n = NOUN[s[j]]; if (j >= z || !n || j > i && t[j - 1].end || num && n !== '?' && num !== n) return null;
  let e = j + 1; if (LIVE.has(s[j]) && !t[j].end && NAMES.has(s[e])) e++;                                   // my friend Ravi
  return { e, n, live: LIVE.has(s[j]), noun: s[j] };
}
function who(t, s, i, z, a) {
  let x = oneWho(t, s, i, z, a); if (!x) return null;
  while (s[x.e] === 'and' && !t[x.e - 1].end && x.live) { const y = oneWho(t, s, x.e + 1, z, a); if (!y || !y.live) break; x = /^(every|each|no)$/.test(s[i]) ? { ...x, e: y.e } : { e: y.e, n: 'p', live: true, two: true }; }
  // the students of our school, the man in the room, Ravi with his friends
  if (!x.pro && !x.two && !t[x.e - 1].end && /^(of|in|on|with|near|behind|under)$/.test(s[x.e] || '') && (DET.has(s[x.e + 1]) || s[x.e] === 'of' && (NOUN[s[x.e + 1]] === 'p' || /^[a-z]{3,}[^su]s$/.test(s[x.e + 1] || '') && !VERB[s[x.e + 1]]))) { const y = DET.has(s[x.e + 1]) ? oneWho(t, s, x.e + 1, z, a) : { e: x.e + 2 }, v = y && s[y.e]; if (y && !t[y.e - 1].end && (FINITE(v) || VERB[v])) x = { ...x, e: y.e, far: true }; }
  return x;
}
// A question: (What, Where, How many books) + helping verb + the one who does it + verb
function askOf(t, s, a, z) {
  let q = a; if (C.wh.has(s[a]) || s[a] === 'whose') { q++; if (/^(what|which|whose|how)$/.test(s[a])) while (q < a + 4 && q < z && !HELP.has(s[q]) && !ME[s[q]]) q++; }
  const h = s[q]; if (q >= z - 1 || !HELP.has(h) || /^(not|to|be|been)$/.test(h) || t.slice(a, q).some(x => x.end)) return null;
  const x = who(t, s, q + 1, z, a); if (!x) return null; let v = x.e; while (v < z - 1 && (MILD.has(s[v]) || s[v] === 'not') && !t[v].end) v++;
  return { ...x, q, h, i: q + 1, v: t[x.e - 1].end ? z : v };
}
// The parts of one sentence, from word a to word z: each has a subject (i to e), a verb (v) and an end (z)
function partsOf(t, s, a, z) {
  const out = [], m = LEADS.exec(s.slice(a, z).join(' ') + ' '), first = a + (m ? m[0].trim().split(' ').length : 0), ask = askOf(t, s, a, z);
  const asks = /^(what|which|how|whose)$/.test(s[a]) && !ask, opens = /^(in|on|at|after|before|during|when|while|if|from|with|for|as|under|by|since|because|until|although|though|unless|once)$/.test(s[first]);
  for (let i = ask ? Math.min(ask.v + 1, z) : a; i < z; i++) {
    const b = i > a ? s[i - 1] : '', cut = i > a && !!t[i - 1].end, me = ME[s[i]], start = i === a || i === first, seen = out.length > 0 || !!ask;
    const may = start || cut && (me || seen || opens) && !(i - 1 > a && /^[A-Z]/.test(t[i - 1].raw) || NAMES.has(b)) || !cut && FRONT.has(b) && (!JOIN.has(b) || me || seen && !(i - 2 > a && /^[A-Z]/.test(t[i - 2].raw) && !PROPER.has(s[i - 2]))) || me && !cut && !HELP.has(b) && !C.prep.has(b) && !/^(in|on|at|for|let|than)$/.test(b) || opens && out.length === 1 && !cut && (DET.has(s[i]) || NAMES.has(s[i])) && !C.prep.has(b) && !DET.has(b) && !/^(in|on|at|for|to)$/.test(b) && (!VERB[b] || ALONE.has(to(b, '1'))) || asks && i > a + 1 && i < a + 4 && !cut && b !== 'of' && (me || DET.has(s[i]) || NAMES.has(s[i])) && !HELP.has(b);
    if (!may || b === 'how' && C.prep.has(s[i - 2] || '')) continue; const x = who(t, s, i, z, a); if (!x || t[x.e - 1].end) continue;
    let v = x.e, very = false; while (v < z - 1 && MILD.has(s[v]) && !t[v].end) v++;
    const at = v; while (v < z - 1 && /^(very|so|too)$/.test(s[v]) && !t[v].end) { v++; very = true; }
    const w = s[v], bare = !x.pro && (STATEOF.has(w) || COMPARE[w] && s[v + 1] === 'than') && !kind(w, '1') && (v === z - 1 || t[v].end || /^(today|now|yesterday|and|but|because|so|than|in|at|with|from|of|to)$/.test(s[v + 1]));
    if (v >= z || very && !bare || !(VERB[w] || FINITE(w) || w === 'not' || w === 'born' || w === 'no' && kind(s[v + 1] || '', '1') && !t[v].end || bare) || v > a && /^[A-Z]/.test(t[v].raw) && w !== 'i' && !FINITE(w)) continue;
    if (me && !cut && !start && /^(you|it)$/.test(s[i]) && !FRONT.has(b) && !(asks && i < a + 4) && (VERB[b] || !(FINITE(w) || V2only(w)))) continue;   // "I saw you go", "who helped you is"
    out.push({ ...x, i, v: bare ? at : v, b: cut ? '' : b, first: start, bare, asked: /^(how|which|what|whose)$/.test(b) && !cut && !x.pro && !/^(my|your|his|her|our|their|the|this|that|these|those|a|an)$/.test(s[i]) }); i = v;
  }
  out.forEach((c, k) => { let e = out[k + 1]?.i ?? z; for (let j = c.v + 1; j < e; j++) if (STOPS.has(s[j]) || s[j] === 'that' && !NOUN[s[j + 1]] && !ADJ.has(s[j + 1])) { e = j; break; } c.z = e; c.a = c.first ? a : c.i; });
  return { ask, list: out };
}
function timeOf(s, a, z) {
  const r = {}; for (let i = a; i < z; i++) {
    const w = s[i], b = i > a ? s[i - 1] : '', n = s[i + 1] || '';
    if (w === 'yesterday' && !C.be.has(n) && (!AWAY.has(b) && b !== 'before' || b === 'before' && s[i - 2] === 'day') || w === 'ago' || w === 'last' && LASTS.test(n) && !AWAY.has(b) && !C.be.has(s[i + 2])) r.past = true;
    if (/^(19|20)\d\d$/.test(w) && b === 'in' && +w < THIS_YEAR) r.year = true;
    if (w === 'tomorrow' && !C.be.has(n) && !/^(for|until|till|by|before|from|than|like|about)$/.test(b) && (b !== 'after' || s[i - 2] === 'day') || w === 'next' && NEXTS.test(n) && !AWAY.has(b)) r.next = true;
    if (w === 'now' && !/^(by|until|till|from|just|even|up)$/.test(b) && !/^(and|that|days)$/.test(n) || w === 'moment' && /^(this|the)$/.test(b) && s[i - 2] === 'at' || w === 'present' && b === 'at') r.now = true;
    if (w === 'daily' || w === 'every' && (C.unit.has(n) || C.week.has(n) || /^(morning|evening|night|time)$/.test(n))) r.daily = true; if (r.daily || /^(always|usually|often|never|sometimes|generally|still|nowadays|these|this|today)$/.test(w)) r.often = true;
  }
  return r;
}
const isGoing = (s, g) => s[g] === 'going' && !(s[g + 1] === 'to' && kind(s[g + 2] || '', '1') && !/^(work|play)$/.test(s[g + 2]));
// The verb of a part in the past: [how many words are replaced, the new words]
function before(s, c) {
  const v = c.v, w = s[v], no = s[v + 1] === 'not' ? 1 : 0, g = v + 1 + no, was = c.n === 'p' || c.n === '?' ? 'were' : 'was', x = s[g] || '', back = y => no ? `did not ${to(y, '1')}` : to(y, '2');
  if (c.bare) return [0, was];
  if (C.be.has(w)) return C.bep.has(w) && isGoing(s, g) || doing(s, g) && s[g + 1] !== 'by' ? [g - v + 1, back(isGoing(s, g) ? 'go' : x)] : C.bep.has(w) ? [1, was] : null;
  if (C.hv.has(w)) { let h = g; while (/^(already|just|also)$/.test(s[h])) h++; const y = s[h] || ''; if (y === 'been') return kind(s[h + 1] || '', 'g') ? null : s[h + 1] === 'to' ? [h - v + 1, no ? 'did not go' : 'went'] : [h - v + 1, was + (no ? ' not' : '')]; if (kind(y, '3') && !(NOUNISH.has(y) && kind(y, '1'))) return [h - v + 1, back(y)]; return no ? [2, 'did not have'] : [1, 'had']; }
  if (w === 'do' || w === 'does') return [1, 'did']; if (w === 'don\'t' || w === 'doesn\'t') return [1, 'didn\'t'];
  if (w === 'can') return [1, 'could']; if (w === 'cannot') return [1, 'could not']; if (w === 'can\'t') return [1, 'couldn\'t'];
  if (w === 'will' && kind(x, '1')) return [g - v + 1, back(x)];
  if (w === 'born') return [1, `${was} born`]; if ((w === 'not' || w === 'no') && VERB[s[v + 1]]) return [2, `did not ${to(s[v + 1], '1')}`];
  if (kind(w, 'g')) return isGoing(s, v) ? [1, 'went'] : [1, `${was} ${w}`];
  return (kind(w, '1') || kind(w, 's')) && !kind(w, '2') || V3only(w) || kind(w, 's') ? [1, to(w, '2')] : null;
}
const sentences = t => { const r = []; let a = 0; t.forEach((x, i) => { if (/[.?!]/.test(x.end) || i === t.length - 1) { r.push([a, i + 1]); a = i + 1; } }); return r; };
const put = (s, c, k, text, why, rule) => ({ i: c.i, e: c.v + k, text: [...s.slice(c.i, c.v), text].join(' '), why, rule });
const tenseOf = (s, c) => { const w = s[c.v]; return c.bare ? '' : C.bew.has(w) || w === 'had' || C.did.has(w) || V2only(w) ? 'past' : w === 'will' ? 'next' : C.bep.has(w) || C.hv.has(w) || C.dos.has(w) || /^(can|cannot|can't|not)$/.test(w) || kind(w, '1') && !kind(w, '2') || kind(w, 's') ? 'now' : ''; };
const be = n => n === 'i' ? 'am' : n === 's' ? 'is' : 'are';

// The time word decides the tense
function whenHit(t) {
  const s = t.map(x => x.w), all = sentences(t);
  for (const [a, z] of all) {
    const quest = /\?/.test(t[z - 1].end), { ask, list } = partsOf(t, s, a, z), prev = all.find(x => x[1] === a), looking = !!prev && prev[1] - prev[0] === 1 && /^(look|listen|see)$/.test(s[a - 1]), total = timeOf(s, a, z);
    for (const c of list) {
      const w = s[c.v], n = t[c.v].end ? '' : s[c.v + 1] || '', T = timeOf(s, c.a, c.z), rest = s.slice(c.v + 1, c.z), range = s.slice(c.a, c.z), other = rest.some((x, k) => V2only(x) && !(k === 0 && C.have.has(w)) && !/^(and|then|but|or)$/.test(rest[k - 1] || '')), V = to(w, '1'), has = c.n === 's' ? 'has' : 'have', past = () => { const r = before(s, c); return r && put(s, c, r[0], r[1], w === 'not' ? 'no' : 'past', 'when past'); };
      if (c.b === 'if' || c.b === 'unless') continue;
      // yesterday, last week, two days ago
      if (w === 'had' && T.past && list.length === 1) { if (kind(n, '3') && n !== 'had' && !range.some(x => /^(before|already|by|when|until|after|never|just|ever|since|for)$/.test(x))) return put(s, c, 2, to(n, '2'), 'had', 'when had'); if (doing(s, c.v + 1) && (!NOUNISH.has(n) || OBJECT(s[c.v + 2] || '') || /^(in|at|to)$/.test(s[c.v + 2] || ''))) return put(s, c, 2, to(n, '2'), 'had', 'when had'); }
      if ((T.past || T.year && !range.includes('since') && C.hv.has(w) && kind(n, '3') && n !== 'been' && !(NOUNISH.has(n) && kind(n, '1')) || T.year && (kind(w, '1') || kind(w, 's')) && !C.hv.has(w) && !C.dos.has(w) && !STATE.has(V)) && !other && !(/^(remember|remembers|miss|misses|forget|hate)$/.test(w) && /^(yesterday|last)$/.test(n)) && !(NOUNISH.has(V) && !c.live && FINITE(n))) { const r = past(); if (r) return r; }
      // a second part that goes on with the same story: I was ill yesterday, so I did not go
      const head = list[0], led = c !== head && !T.past && !T.now && !T.next && !T.often && /^(and|but|so|then|when|while|because|)$/.test(c.b) && !quest, story = led && head.first && timeOf(s, a, head.i).past | timeOf(s, head.a, head.z).past;
      if (story && (EVENT.has(V) && (kind(w, '1') || kind(w, 's')) && !kind(w, '2') || C.dos.has(w) || /^(cannot|can't|not)$/.test(w) || C.bep.has(w) && (STATEOF.has(n) || STATEOF.has(s[c.v + 2] || '') && /^(very|so|too|not)$/.test(n))) && !MIND.has(s[c.v + 2] || '')) { const r = past(); if (r) return r; }
      if (led && head.first && /^(and|then|so)$/.test(c.b) && V2only(s[head.v]) && MOVE.has(to(s[head.v], '1')) && MOVE.has(V) && (plain(w) || kind(w, 's'))) { const r = past(); if (r) return { ...r, why: 'and' }; }
      if (led && /^(so|then)$/.test(c.b) && tenseOf(s, head) === 'past' && (C.dos.has(w) || EVENT.has(V) && (plain(w) || kind(w, 's')))) { const r = past(); if (r) return { ...r, why: 'past2' }; }
      if ((plain(w) || kind(w, 's')) && !FINITE(w) && !T.often && !T.now && !quest && rest.some((x, k) => V2only(x) && !FINITE(x) && /^(and|then)$/.test(rest[k - 1] || '') && (!/ed$/.test(x) || !rest[k + 1] || OBJECT(rest[k + 1]) || C.prep.has(rest[k + 1]) || /^(in|on|at|for|home|back|up|down|out|there|here)$/.test(rest[k + 1])))) { const r = past(); if (r) return { ...r, why: 'past2' }; }
      // One day a lion was sleeping
      if (/^(one day|once|once upon a time|long ago|in those days|in my childhood) /.test(s.slice(a, c.i).join(' ') + ' ') && !other && tenseOf(s, c) === 'now' && !MIND.has(V) && !T.often && !quest && !(s[a] === 'once' && s[a + 1] !== 'upon' && (list.length > 1 || t.slice(a, z - 1).some(x => x.end) || s.slice(a, z).filter(x => C.sub.has(x)).length > 1))) { const r = past(); if (r) return { ...r, why: 'story' }; }
      // He said that he was ill
      const said = s.slice(Math.max(a, c.i - 4), c.i).join(' '), told = /(?:^| )(said|(?:said|told) (?:to )?(?:me|him|her|us|them|you)|said that|told (?:me|him|her|us|them|you|ravi|sita) that|said to (?:me|him|her|us|them) that)$/.test(said) && !t.slice(Math.max(a, c.i - 4), c.i).some(x => x.end) && (c.b === 'that' || /^(he|she|they)$/.test(c.pro || ''));
      if (told && c.live && !c.two && !quest && !T.often && !T.now && !T.next && !other) { const h = { will: 'would', can: 'could', am: 'was', is: 'was', are: 'were', cannot: 'could not', 'can\'t': 'couldn\'t', 'won\'t': 'wouldn\'t', shall: 'would', do: 'did', does: 'did', 'don\'t': 'didn\'t', 'doesn\'t': 'didn\'t' }[w] || (C.hv.has(w) && (kind(n, '3') || n === 'not' || OBJECT(n)) ? 'had' : ''); if (h && !(w === 'do' && OBJECT(n))) return put(s, c, 1, h, 'said', 'when said'); }
      // tomorrow, next week
      if (T.next && !T.past && !other) {
        if (w === 'did' || w === 'didn\'t') { if (kind(n, '1') && n !== 'not') return put(s, c, 1, w === 'did' ? 'will' : 'will not', 'fut', 'when next'); if (n === 'not') return put(s, c, 1, 'will', 'fut', 'when next'); return put(s, c, 1, 'will do', 'fut', 'when next'); }
        if (V2only(w) && !FINITE(w) && !/^(said|told|asked|thought|knew|promised|decided|wanted|planned|hoped|agreed|bought|got)$/.test(w) || w === 'bought' && !rest.includes('for')) return put(s, c, 1, `will ${V}`, 'fut', 'when next');
        if (C.bew.has(w) && !kind(n, 'g') && n !== 'not') return put(s, c, 1, 'will be', 'fut', 'when next');
        if (c.n === 's' && (plain(w) || w === 'read') && !FINITE(w) && (c.live || !NOUNISH.has(w)) || c.n === 's' && w === 'do') return put(s, c, 1, `will ${w}`, 'fut', 'when next'); if (w === 'not' && kind(n, '1')) return put(s, c, 2, `will not ${n}`, 'fut', 'when next');
      }
      // now, Look!
      if ((T.now || looking) && !T.past && !T.next && !quest && (kind(w, '1') || kind(w, 's')) && (!kind(w, '2') || w === 'read') && ACTION.has(V) && (V !== 'do' || OBJECT(n) && !kind(n, '1')) && !range.some(x => /^(well|only|for|every|daily|always|usually|often|never|sometimes|better|college|office|more|less)$/.test(x))) return put(s, c, 1, `${be(c.n)} ${to(w, 'g')}`, 'now', 'when now');
      // every day, always
      if (T.daily && !T.past && !T.next && !T.now) { if (C.bep.has(w) && !c.pro && !quest && !range.some(x => /^(these|nowadays|this|getting)$/.test(x)) && (kind(n, 'g') && (n !== 'going' || isGoing(s, c.v + 1)) || ADJVERB.has(n) && doing(s, c.v + 1))) return put(s, c, 2, to(n, c.n === 's' ? 's' : '1'), 'habit', 'when daily'); if (C.bep.has(w) && c.pro && !quest && doing(s, c.v + 1) && s[c.v + 2] !== 'by') return put(s, c, 2, to(n, c.n === 's' ? 's' : '1'), 'habit', 'when daily'); }
      // since 2010, since morning; for five years; from morning
      const from = s.indexOf('from', c.v); if (from > 0 && (from === c.z - 2 && /^(morning|childhood|yesterday|(19|20)\d\d)$/.test(s[from + 1]) || from === c.z - 3 && s[from + 1] === 'last' && LASTS.test(s[from + 2])) && (C.bep.has(w) && (kind(n, 'g') || STATEOF.has(n)) || C.hv.has(w) && n === 'been' || /^(live|work|study|teach|know|learn|stay|run|wait|use)$/.test(V) && (kind(w, '1') || kind(w, 's')))) return { i: from, e: from + 1, text: 'since', why: 'for', rule: 'when from' };
      const far = sinceTime(range) || C.bep.has(w) && STATEOF.has(n) && rest.some((x, k) => x === 'for' && NUMBER(rest[k + 1] || '') && C.unit.has(rest[k + 2]) && k + 3 === rest.length), long = rest.some((x, k) => x === 'for' && NUMBER(rest[k + 1] || '') && /^(years|months)$/.test(rest[k + 2] || '') && k + 3 === rest.length);
      if (far || long && (V === 'know' || /^(live|work|study|teach|learn)$/.test(V) && /^(here|there|in|at|english|hindi|odia|maths|science)$/.test(n))) {
        if ((kind(w, '1') || kind(w, 's')) && !kind(w, '2') && !FINITE(w) && !(NOUNISH.has(w) && !c.live && w !== 'rains' && w !== 'rain')) return put(s, c, 1, STATE.has(V) && !/^(work|teach|live)$/.test(V) ? `${has} ${to(w, '3')}` : `${has} been ${to(w, 'g')}`, 'since', 'when since');
        if (C.bew.has(w) && STATEOF.has(n) && far && list.length === 1 && !T.past) return put(s, c, 1, `${has} been`, 'since', 'when since');
        if (C.bep.has(w) && c.live && doing(s, c.v + 1)) return put(s, c, 2, STATE.has(n) && !/^(work|teach|live)$/.test(n) ? `${has} ${to(n, '3')}` : `${has} been ${to(n, 'g')}`, 'since', 'when since');
        if (C.bep.has(w) && n === 'having') return put(s, c, 2, `${has} had`, 'since', 'when since');
        if (C.bep.has(w) && (far || kind(n, 'g') && /^(live|work|study|teach|learn)$/.test(to(n, '1')))) return put(s, c, 1, n === 'not' ? has : `${has} been`, 'since', 'when since');
        if (far && w === 'have' && c.n !== 's' && OBJECT(n) || far && w === 'has' && OBJECT(n)) return put(s, c, 1, `${has} had`, 'since', 'when since');
      }
    }
    const tale = /^(once|once upon a time|long ago|in those days|one day) there (is|are)\b/.test(s.slice(a, z).join(' ')); if ((total.past || tale) && !quest && !s.slice(a, z).some(x => V2only(x) || C.wh.has(x) || x === 'will')) for (let i = a; i < z - 1; i++) if (s[i] === 'there' && /^(is|are)$/.test(s[i + 1])) return { i, e: i + 2, text: `there ${s[i + 1] === 'is' ? 'was' : 'were'}`, why: tale ? 'story' : 'past', rule: 'when there' };
    // When I reached home, my mother was cooking: both parts in the past
    if (!total.often && !total.now && !total.next && !quest && !s.slice(a, z).includes('since')) for (let k = 0; k < list.length; k++) {
      const c = list[k], at = c.i - 1, soon = s[at] === 'as' && s[at - 1] === 'soon', link = at >= a && !t[at].end ? soon ? 'when' : s[at] : ''; if (!/^(when|while|after|before|until|till)$/.test(link) || /^(time|day|days|year|years|moment|month|tell|ask|know)$/.test(s[at - 1] || '')) continue;
      const p = at - (soon ? 2 : 0) <= a || list[k - 1] === undefined ? list[k + 1] : list[k - 1]; if (!p) continue; const x = tenseOf(s, c), y = tenseOf(s, p), bad = x === 'past' && y === 'now' ? p : x === 'now' && y === 'past' ? c : null; if (!bad || s.slice(p.v, p.z).some(m => MIND.has(to(m, '1')))) continue;
      const w = s[bad.v], n = s[bad.v + 1] || ''; if (link === 'after' && bad === p && !EVENT.has(to(w, '1'))) continue; if (C.hv.has(w) && kind(n, '3') && !kind(n, '1')) return put(s, bad, 1, 'had', 'past2', 'when two'); const r = before(s, bad); if (r) return put(s, bad, r[0], r[1], 'past2', 'when two');
    }
    // questions: Do you go yesterday?
    if (!ask || ask.v >= z) continue; const T = timeOf(s, ask.e, z), { q, h, v } = ask, sub = s.slice(q + 1, v).join(' '), y = s[v] || '', hit = (e, text, why) => ({ i: q, e, text, why, rule: 'when ask' }), only = list.length === 0 && !s.slice(ask.e, z).some((m, k) => STOPS.has(m) || V2only(m) && k > 0), helper = ask.n === 'p' ? 'were' : 'was';
    if (T.past && !T.daily && only) { if (h === 'do' || h === 'does') return VERB[y] ? hit(v + 1, `did ${sub} ${to(y, '1')}`, 'past') : hit(v, `did ${sub}`, 'past'); if (C.hv.has(h) && kind(y, '3')) return hit(v + 1, y === 'been' ? `${helper} ${sub}` : `did ${sub} ${to(y, '1')}`, 'past'); if (C.bep.has(h)) return doing(s, v) && !(NOUNISH.has(y) && !ask.live) ? hit(v + 1, `did ${sub} ${y}`, 'past') : isGoing(s, v) ? hit(v + 1, `did ${sub} go`, 'past') : hit(v, `${helper} ${sub}`, 'past'); if (h === 'can') return hit(v, `could ${sub}`, 'past'); }
    if (T.next && !T.past && h === 'did' && kind(y, '1')) return hit(v, `will ${sub}`, 'fut');
    if (T.daily && !T.past && !T.next && C.bep.has(h) && (doing(s, v) || kind(y, 'g') && (y !== 'going' || isGoing(s, v)))) return hit(v + 1, `${ask.n === 's' ? 'does' : 'do'} ${sub} ${to(y, '1')}`, doing(s, v) ? 'askdo' : 'habit');
  }
  return null;
}
// One or many: my father goes, the boys go
function whoHit(t) {
  const s = t.map(x => x.w);
  // a verb further on: then the word before it may be a noun or only describe the subject ("The boys playing there are my friends")
  const verbish = (i, z) => { for (let j = i; j < z; j++) { const x = s[j], b = s[j - 1] || ''; if (FINITE(x) || V2only(x) || kind(x, 's') && !NOUNISH.has(to(x, '1')) && !NOUN[x] || !VERB[x] && !NOUN[x] && /[a-z]{3}ed$/.test(x) && !DET.has(b) || !VERB[x] && !NOUN[x] && /[a-z]{2}[^s]s$/.test(x) && !DET.has(b) && !ADJ.has(b) && !C.prep.has(b) && !C.num.has(b) && !C.unit.has(x) && !/^(in|on|at|for|to|from|and|or|by|sometimes|always|every|these|those|some|many|us|this|news|maths|as)$/.test(b + ' ' + x) && !/^(sometimes|always|this|us|news|maths|as|its|his|lots|towards|besides|perhaps|does)$/.test(x) && (/^[A-Z]/.test(t[j - 1]?.raw || '') || NOUN[b]) || !VERB[x] && !NOUN[x] && b === 'a' && t[j - 1].raw === 'A' && /[a-z]{3}s$/.test(x)) return true; } return false; };
  for (const [a, z] of sentences(t)) {
    const quest = /\?/.test(t[z - 1].end), { ask, list } = partsOf(t, s, a, z), dream = s.slice(a, z).some(w => /^(if|wish|though|suppose)$/.test(w));
    for (const c of list) {
      if (c.n === '?') continue; const w = s[c.v], n = t[c.v].end ? '' : s[c.v + 1] || '', many = c.n === 'p', one = c.n === 's', T = timeOf(s, c.a, c.z), hard = (o, why, k = 1) => put(s, c, k, o, c.two && many ? 'two' : why, 'who'), noun = NOUNISH.has(w) || NOUNISH.has(to(w, '1')), later = verbish(c.v + 1, c.z), sure = !noun || !later && n !== 'of' && (c.live ? true : DET.has(n) || C.prep.has(n) || /^(in|on|at|to|into|from|every|always|daily|again|up|down|out|there|here|early|late|well|slowly|fast|after|for)$/.test(n));
      if (c.bare) return put(s, c, 0, be(c.n), 'need', 'who');
      if (w === 'not' && VERB[n] && !kind(n, 'g') && c.b !== 'that') return kind(n, '1') || !kind(n, '3') ? hard(`${one ? 'does' : 'do'} not ${to(n, '1')}`, 'no', 2) : hard(`${one ? 'has' : 'have'} not ${n}`, 'v3', 2);
      if (many && (w === 'is' || w === 'am')) return hard('are', 'num'); if (many && w === 'was') return hard('were', 'num'); if (one && w === 'am') return hard('is', 'num'); if (one && (w === 'are' || w === 'were' && !dream && c.b !== 'as')) return hard(w === 'are' ? 'is' : 'was', 'num');
      if (many && w === 'has') return hard('have', 'num'); if (one && w === 'have' && !quest) return hard('has', 'num'); if (many && /^does(n't)?$/.test(w)) return hard(w.replace('does', 'do'), 'num'); if (one && /^do(n't)?$/.test(w)) return hard(w.replace('do', 'does'), 'num');
      if (C.have.has(w)) { const g = c.v + (n === 'not' ? 2 : 1), y = s[g] || '', f = s[g + 1] || ''; if (kind(y, '1') && !kind(y, '3') && doing(s, g) && !FINITE(y) && y !== 'do' && (!NOUNISH.has(y) || OBJECT(f) || y === 'sleep' && f)) return put(s, c, g - c.v + 1, `${s.slice(c.v, g).join(' ')} ${to(y, '3')}`, 'v3', 'who'); continue; }
      if (w === 'will' && n === 'be' && doing(s, c.v + 2) && s[c.v + 3] !== 'by' && (!NOUNISH.has(s[c.v + 2]) || OBJECT(s[c.v + 3] || '') || /^(in|at|to|on|with|for)$/.test(s[c.v + 3] || ''))) return put(s, c, 3, `will ${s[c.v + 2]}`, 'willbe', 'who');
      if (w === 'will' && /^(if|unless|until|before|after)$/.test(c.b) && s.slice(a, z).filter(x => x === 'will').length > 1) { const g = c.v + (n === 'not' ? 2 : 1); if (kind(s[g] || '', '1')) return put(s, c, g - c.v + 1, n === 'not' ? `${one ? 'does' : 'do'} not ${s[g]}` : to(s[g], one ? 's' : '1'), 'ifw', 'who'); }
      if (w === 'born') return hard(`${one || c.n === 'i' ? 'was' : 'were'} born`, 'born'); if (w === 'no') return hard(`${one ? 'does' : 'do'} not ${n}`, 'no', 2);
      if (FINITE(w) && !C.be.has(w)) continue;
      // I have finished my work; the letter was written by Ravi
      if (C.bep.has(w) && c.live && HAVE3.has(to(n, '1')) && (kind(n, '3') || kind(n, '2')) && !kind(n, '1') && (DET.has(s[c.v + 2]) || C.food.has(s[c.v + 2]))) return put(s, c, 2, `${one ? 'has' : 'have'} ${to(n, '3')}`, 'have3', 'who');
      if (!c.pro && kind(w, '3') && !kind(w, '1') && PASSIVE.has(to(w, '1')) && (n === 'by' && (DET.has(s[c.v + 2]) || C.obj.has(s[c.v + 2]) || NAMES.has(s[c.v + 2]) || /^[A-Z]/.test(t[c.v + 2]?.raw || '')) || !c.live && /^(build|make|write|print)$/.test(to(w, '1')) && n === 'in' && /^\d{4}$/.test(s[c.v + 2] || '')) && !verbish(c.v + 1, z)) return hard(`${many ? 'were' : 'was'} ${w}`, 'pas');
      if (V3only(w) && n !== 'by' && !/^(a|an|the)$/.test(s[c.i]) && !verbish(c.v + 1, z)) return hard(`${one ? 'has' : 'have'} ${w}`, 'v3');
      if (c.b === 'that' && /(^| )(suggest|recommend|demand|insist|request|propos|order|advis|importan|necessary|essential|better|wish)/.test(s.slice(a, c.i).join(' '))) continue;
      if (one && plain(w) && sure && !T.past && !(w === 'need' && n === 'not')) return hard(to(w, 's'), 's1'); if ((many || c.n === 'i') && kind(w, 's') && !FINITE(w) && (!noun || c.live) && !(c.b === 'that' && !c.pro && !DET.has(s[c.i]))) return hard(to(w, '1'), 'nop');
      if (kind(w, 'g') && !/^(and|while|when)$/.test(c.b) && (!c.pro || c.pro === 'it' && c.first) && !c.far && !verbish(c.v + 1, z)) return hard(`${be(c.n)} ${w}`, 'need');
      if (C.be.has(w)) { const k = c.v + (n === 'not' ? 2 : 1), y = s[k] || '', f = t[k]?.end ? '' : s[k + 1] || '';
        if (/^(want|know|need|have|understand|believe|belong)$/.test(y) || y === 'like' && (C.food.has(f) || C.drinks.has(f) || C.game.has(f))) { if (C.bep.has(w)) return put(s, c, k - c.v + 1, n === 'not' ? `${one ? 'does' : 'do'} not ${y}` : one ? to(y, 's') : y, 'be0', 'who'); }
        else if (doing(s, k) && !/^(like|love|thank|want|need|become|come)$/.test(y) && f !== 'by' && (c.live || y === 'rain' || n === 'not' && /^(work|come|start|run|ring|reach|arrive|move|stop)$/.test(y) && (!f || /^(now|today|here|there|properly|well|yet|since|from|on|in|at|because|and|but|so)$/.test(f))) && !(NOUNISH.has(y) && /^(and|or)$/.test(f))) return put(s, c, k - c.v + 1, `${w} ${n === 'not' ? 'not ' : ''}${to(y, 'g')}`, 'ing', 'who'); }
    }
    // the second verb after "and": He came and ate, he goes and plays
    for (const c of list) {
      const w = s[c.v], T = timeOf(s, c.a, c.z); if (FINITE(w) || w === 'not' || c.bare || /^(wanted|decided|tried|planned|hoped|needed|helped|let|made|wants|needs|tries|plans|hopes|helps|lets|makes)$/.test(w)) continue;
      for (let m = c.v + 1; m < c.z - 1; m++) {
        if (s[m] !== 'and') continue; let k = m + 1; if (s[k] === 'then') k++; const x = s[k], f = t[k].end ? '' : s[k + 1] || '', mid = s.slice(c.v + 1, m).some((u, j, l) => kind(u, '1') && !(DET.has(l[j - 1] || '') || ADJ.has(l[j - 1] || '')) || l[j - 1] === 'to' && !DET.has(u) && !NOUN[u] && !C.place.has(u) && !C.obj.has(u) && !/^[A-Z]/.test(t[c.v + 1 + j].raw));
        if (!VERB[x] || FINITE(x) && x !== 'do' || mid || NOUNISH.has(to(x, '1')) && !(OBJECT(f) || NOUN[f] === 'p' || !f && /^(home|here|there|back|early|late|up|down)$/.test(s[m - 1]))) break;
        const fix = (V2only(w) || T.past && kind(w, '2')) && !kind(x, '2') && (kind(x, '1') || kind(x, 's')) ? to(x, '2') : kind(w, 's') && (plain(x) || x === 'read') ? to(x, 's') : plain(w) && c.n !== 's' && !T.past && kind(x, 's') ? to(x, '1') : ''; if (fix) return { i: m, e: k + 1, text: `${s.slice(m, k).join(' ')} ${fix}`, why: 'and', rule: 'who and' }; break;
      }
    }
    // questions: Is your friends coming? Where your father lives?
    if (ask) { const { q, h, v } = ask, sub = s.slice(q + 1, v).join(' '), y = ask.v < z ? s[v] || '' : '', one = ask.n === 's', hit = (e, text, why) => ({ i: q, e, text, why, rule: 'who ask' });
      if (!ask.pro && ask.n !== '?') { const o = one ? { are: 'is', were: 'was', have: 'has', do: 'does' }[h] : { is: 'are', was: 'were', has: 'have', does: 'do' }[h]; if (o && !(h === 'were' && dream)) return hit(ask.e, `${o} ${s.slice(q + 1, ask.e).join(' ')}`, ask.two ? 'two' : 'num'); }
      if (/^(do|does|did)(n't)?$/.test(h) && VERB[y] && !FINITE(y)) { if (kind(y, 'g')) return h === 'did' ? hit(v + 1, `did ${sub} ${to(y, '1')}`, 'did') : hit(v, `${be(ask.pro === 'you' ? 'p' : ask.n)} ${sub}`, 'be0x'); if (!kind(y, '1')) return hit(v + 1, `${h} ${sub} ${to(y, '1')}`, h[2] === 'd' ? 'did' : 'do'); }
      if (C.have.has(h) && kind(y, '1') && !kind(y, '3') && !(NOUNISH.has(y) && !OBJECT(s[v + 1] || ''))) return hit(v + 1, `${h} ${sub} ${to(y, '3')}`, 'v3'); if (C.hv.has(h) && V2only(y) && !kind(y, '3')) return hit(v + 1, `${h} ${sub} ${to(y, '3')}`, 'v3');
      if (C.be.has(h) && !ask.pro && ask.live && doing(s, v) && s[v + 1] !== 'by' && !/^(like|love|become|come)$/.test(y)) return STATE.has(y) && !/^(live|work|teach)$/.test(y) || y === 'do' && s[a] === 'what' && C.bep.has(h) && t[v].end ? hit(v + 1, `${h === 'was' || h === 'were' ? 'did' : one ? 'does' : 'do'} ${sub} ${y}`, 'askdo') : hit(v + 1, `${h} ${sub} ${to(y, 'g')}`, 'ing');
      if (C.mod.has(h) && VERB[y] && !kind(y, '1') && !FINITE(y)) return hit(v + 1, `${h} ${sub} ${to(y, '1')}`, 'modal'); continue; }
    // Who want tea?
    if (s[a] === 'who' && !t[a].end && plain(s[a + 1] || '') && !FINITE(s[a + 1]) && (quest || z - a < 5)) return { i: a, e: a + 2, text: `who ${to(s[a + 1], timeOf(s, a, z).past ? '2' : 's')}`, why: timeOf(s, a, z).past ? 'past' : 'who1', rule: 'who who' };
    if (!quest) continue; const end = s.slice(z - 2, z).join(' ');
    const c = list[0]; if (!c || list.length > 1 || c.n === '?' || c.asked || c.b === 'if' || c.bare || s.slice(c.v, z).some(x => C.wh.has(x)) || /^(?:do|does|did|is|are|was|were|has|have|can|will)(?: not|n't)? (?:i|you|he|she|it|we|they)$|^not (?:i|you|he|she|it|we|they)$|^(?:right|ok)$/.test(end) || t.slice(a, z - 1).some(y => /[,;:]/.test(y.end))) continue;
    const w = s[c.v], sub = s.slice(c.i, c.v).join(' '), lead = s.slice(a, c.i).join(' '), wh = /^(what|where|why|how|when|which \w+|what \w+|how (many|much) \w+|whose \w+)$/.test(lead); if (lead && !wh) continue;
    const turn = C.be.has(w) || C.mod.has(w) && !/n't$/.test(w) || C.hv.has(w) && kind(s[c.v + 1] || '', '3') ? `${w} ${sub}` : VERB[w] && !kind(w, 'g') && !(kind(w, '3') && !kind(w, '2')) ? `${V2only(w) ? 'did' : c.n === 's' ? 'does' : 'do'} ${sub} ${to(w, '1')}` : kind(w, 'g') ? `${be(c.n)} ${sub} ${w}` : ''; if (turn && !(C.have.has(w) && turn === `${w} ${sub}` && !kind(s[c.v + 1] || '', '3'))) return { i: c.i, e: c.v + 1, text: turn, why: C.be.has(w) || C.mod.has(w) || kind(w, 'g') ? 'ask' : 'askdo', rule: 'who ask' };
  }
  return null;
}
// Words in the order of Odia: You where are going? I yesterday went. My father market goes.
const WHERE = set('school college office market hospital temple home village bank station shop puri cuttack bhubaneswar konark rourkela sambalpur berhampur balasore bhadrak jajpur keonjhar jamshedpur kolkata delhi mumbai chennai hyderabad bangalore');
function orderHit(t) {
  const s = t.map(x => x.w), WH = /^(what|where|when|why|how|who)$/;
  for (const [a, z] of sentences(t)) {
    const quest = /\?/.test(t[z - 1].end), m = LEADS.exec(s.slice(a, z).join(' ') + ' '), first = a + (m ? m[0].trim().split(' ').length : 0), x = who(t, s, first, z, a); if (!x || x.e >= z || t[x.e - 1].end) continue;
    const sub = s.slice(first, x.e).join(' '), w = s[x.e], n = t[x.e].end ? '' : s[x.e + 1] || '', verb = y => FINITE(y) || !!VERB[y];
    if (quest && first === a) {
      // where + is he going, where + does he live
      const turn = (wh, v) => { const y = s[v]; return C.be.has(y) || C.mod.has(y) || C.dos.has(y) || C.did.has(y) || C.hv.has(y) && kind(s[v + 1] || '', '3') ? `${wh} ${y} ${sub}` : kind(y, 'g') ? `${wh} ${be(x.pro === 'i' ? 'i' : x.n)} ${sub} ${y}` : VERB[y] && !V3only(y) ? `${wh} ${V2only(y) ? 'did' : x.n === 's' ? 'does' : 'do'} ${sub} ${to(y, '1')}` : ''; }, last = s[z - 1];
      if (WH.test(w) && n && verb(n)) { const r = turn(w, x.e + 1); if (r) return { i: a, e: x.e + 2, text: r, why: 'whfirst', rule: 'order ask' }; }
      if (WH.test(last) && z - 1 > x.e && verb(w) && !C.prep.has(s[z - 2]) && !s.slice(a, z - 1).some(y => WH.test(y)) && !t.slice(a, z - 1).some(y => y.end)) { const r = turn(last, x.e); if (r) return { i: a, e: z, text: [r, ...s.slice(x.e + 1, z - 1)].join(' '), why: 'whfirst', rule: 'order ask' }; }
      continue;
    }
    if (/^(yesterday|tomorrow|today)$/.test(w) && n && (verb(n) || n === 'not') && !STOPS.has(s[a])) return { i: first, e: x.e + 1, text: `${w} ${sub}`, why: 'timep', rule: 'order time' };
    // to school goes, market go
    let k = x.e; if (s[k] === 'to') k++; if (s[k] === 'the') k++; const p = s[k], g = k + 1 < z && !t[k].end ? k + (C.be.has(s[k + 1]) ? 2 : 1) : 0;
    if (x.live && WHERE.has(p) && g && /^(go|goes|went|going|come|comes|came|coming)$/.test(s[g] || '') && (g === z - 1 || t[g].end || /^(every|daily|yesterday|today|tomorrow|now|by|with|at|in|on)$/.test(s[g + 1]))) return { i: first, e: g + 1, text: `${sub} ${s.slice(k + 1, g + 1).join(' ')} ${p === 'home' ? '' : /^(market|hospital|temple|village|bank|station|shop)$/.test(p) ? 'to the ' : 'to '}${p}`, why: 'order', rule: 'order place' };
    if (x.live && !x.pro && (C.food.has(w) || C.game.has(w) || C.drinks.has(w)) && VERB[n] && !FINITE(n) && !kind(n, 'g') && (x.e + 1 === z - 1 || t[x.e + 1].end || /^(every|daily|yesterday|today|well|in|at|with)$/.test(s[x.e + 2]))) return { i: first, e: x.e + 2, text: `${sub} ${n} ${w}`, why: 'order', rule: 'order food' };
  }
  return null;
}
const say = list => { const t = list.map(x => x.raw + x.end).join(' ').replace(/\bi\b(?!')/g, 'I'); return t ? t[0].toUpperCase() + t.slice(1) : ''; };

// Names that always start with a capital letter
const PROPER = set('ravi sita gita gopal anil rina mina kabita sunita rahul bikash amit hari raju odisha orissa odia puri cuttack bhubaneswar konark rourkela sambalpur berhampur balasore bhadrak jajpur keonjhar jamshedpur kolkata delhi mumbai chennai hyderabad bangalore india indian english hindi mahanadi monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december i angul balangir bolangir bargarh boudh deogarh dhenkanal gajapati ganjam jagatsinghpur jharsuguda kalahandi kandhamal kendrapara kendujhar khordha khurda koraput malkangiri mayurbhanj nabarangpur nayagarh nuapada rayagada sonepur sundargarh baripada bhawanipatna jeypore brahmapur talcher paradip gopalpur chandipur nandankanan chilika hirakud dhauli ranchi raipur patna lucknow surat ahmedabad pune jaipur agra varanasi goa kerala bihar jharkhand gujarat assam punjab haryana rajasthan telangana karnataka bengal nepal bangladesh pakistan china japan america canada australia london england europe asia africa russia german french chinese sanskrit bengali telugu tamil diwali holi dussehra christmas eid dhoni kohli sachin youtube google facebook whatsapp instagram');
// Words of capital letters only. And what follows "my name is" is a name, when it is no word that everybody knows.
const ALLCAPS = set('ssc ossc osssc opsc upsc rrb ntpc iti tv usa uk mla ias ips sbi je ae gk pdf sms atm'), AT_HOME = set('papa mummy mom dad daddy mama'), SMALLWORD = /^(very|so|too|not|now|also|and|but|or|what|my|your|his|her|our|their|in|on|at|of|for|with|here|there|known|unknown|secret|same|like|just|really|always|never|only|quite|more|most|from|after|because|that|this|it|he|she|they|we|you|no|yes)$|(ing|ed|ful|ous|able|ible|ant|ent)$/;
const everyday = w => !!NOUN[w] || !!VERB[w] || ADJ.has(w) || HELP.has(w) || C.prep.has(w) || DET.has(w) || SMALLWORD.test(w);
// How a word is written that always has a capital letter, otherwise nothing
function capital(t, i) {
  const x = t[i], w = x.w.replace(/'s$/, ''), b = k => t[i - k] && !t[i - k].end ? t[i - k].w : ''; if (/^(youtube|whatsapp)$/.test(w)) return (w[0] === 'y' ? 'YouTube' : 'WhatsApp') + x.raw.slice(w.length); if (ALLCAPS.has(w)) return w.toUpperCase() + x.raw.slice(w.length).toLowerCase(); if (PROPER.has(w) || NAMES.has(w) && !AT_HOME.has(w)) return big(x.raw);
  return w.length > 2 && /^[a-z]+$/i.test(w) && !everyday(w) && (b(1) === 'is' && (b(2) === 'name' || b(3) === 'of' && b(4) === 'name' || b(4) === 'of' && b(5) === 'name') || b(2) === 'is' && b(3) === 'name' && !everyday(b(1))) ? big(x.raw) : '';
}
const ASKS = /^(what|where|why|how|when|who|whose|which) (is|are|was|were|do|does|did|can|will|have|has|should|much|many|old|long|far) |^(do|does|did|is|are|was|were|can|could|will|would|have|has|shall|should|may) (i|you|he|she|it|we|they|my|your|his|her|our|their|the|this|that|there|these|those|any|ravi|sita) /;

// ---------- sentences without a mark between them ----------
// "my name is Rahul i am from Cuttack": where does the next sentence begin? After these words no new sentence begins.
const GOESON = set('that because if when while so then as since although though what where why how before after until till unless whether sure and but or nor glad happy sorry afraid certain than which who whom whose time day way reason place moment thing things everything something anything nothing all year week first last once whatever whenever wherever like just also only'), SUBORD = /^(if|when|while|because|as|since|although|though|before|after|until|till|unless|once|whenever)$/;
const TELLS = set('think hear find feel guess suppose wish see mean say bet pray expect notice realise realize decide agree promise dream know believe hope understand remember forget imagine doubt claim'), GIVES = set('give tell show send buy lend teach ask bring get offer'), LINKS = /^(to|in|on|at|for|with|from|of|about|by|near|into)$/, WHEN_ = /^(yesterday|today|tomorrow|now|daily|there|here|too|also|again|every|day|last|week|night|morning|evening|very|much|well|so)$/;
// Is this part complete by itself? "the book I bought" and "the place I live in" are not.
function complete(t, s, v, z) {
  const w = s[v]; let e = z; while (e > v + 1 && (WHEN_.test(s[e - 1]))) e--; const rest = s.slice(v + 1, e), n = rest[0] || ''; if (!w || e <= v + 1 && !ALONE.has(to(w, '1')) && !C.be.has(w)) return false; if (e > v + 1 && LINKS.test(s[e - 1])) return false;
  if (C.be.has(w) || w === 'not') return rest.length > 0 || z > v + 1; const thing = k => { const x = s[k] || ''; return k < e && (OBJECT(x) || !!NOUN[x] || C.topic.has(x) || PROPER.has(x) || NAMES.has(x) || ADJ.has(x) || C.many.has(x) || /^(a|an|the|to|very|lot|some|any|no|more)$/.test(x) || /^[a-z]{3,}s$/.test(x) && !VERB[x]); };
  const g = C.have.has(w) || C.mod.has(w) || C.dos.has(w) || C.did.has(w) ? (n === 'not' ? v + 2 : v + 1) : v, y = s[g] || '', V = to(y, '1'); if (g > v && !VERB[y]) return C.have.has(w) && thing(g);
  if (GIVES.has(V)) return thing(g + 1) && (!C.obj.has(s[g + 1]) && s[g + 1] !== 'you' || thing(g + 2)); return thing(g + 1) || (ALONE.has(V) || /^(live|work|study|go|come|sleep|play|walk|run|sit|stand|talk|speak|wait|listen|look|stay|read|write|sing|dance|cook|wake|get|smile|help|pray|swim|travel)$/.test(V)) && (e > g + 1 || z > g + 1);
}
// How many words greet or say yes before the sentence: "Hello Ravi, how are you"
const greeted = t => { const n = /^(hello|hi|hey|namaste|good|ok|okay|thank|thanks|yes|no)$/.test(t[0].w) ? t.slice(0, 4).findIndex(x => x.end === ',') + 1 : 0; return n < t.length ? n : 0; };
function breaks(t) {
  const s = t.map(x => x.w), out = [];
  for (let [a, z] of sentences(t)) {
    a += greeted(t.slice(a, z)); const { list, ask } = partsOf(t, s, a, z); let from = a;
    for (let i = a + 2; i < z - 1; i++) {
      const b = s[i - 1], w = s[i]; if (t[i - 1].end || i - from < 2 || GOESON.has(b) || C.prep.has(b) || LINKS.test(b) || DET.has(b) && !/^(this|that|all|both|many|some|few|one|two|three|four|five|six|seven|eight|nine|ten)$/.test(b) || HELP.has(b) || TELLS.has(to(b, '1')) && !(kind(b, 'g')) || (C.obj.has(b) || b === 'you') && /^(tell|tells|told|say|said|to|promise|promised|show|showed|remind|reminded|inform|informed|ask|asked|let|make|made|see|saw|hear|heard|watch|watched|help|helps)$/.test(s[i - 2] || '')) continue;
      const part = list.find(c => c.i === i), there = w === 'there' && C.be.has(s[i + 1]); let v = part && part.pro ? part.v : there ? i + 1 : 0, end = part ? part.z : z;
      if (!v && /^(my|our|his|her|their|what|where|why|how|when)$/.test(w) && b !== 'and') { if (/^(my|our|his|her|their)$/.test(w)) { const x = who(t, s, i, z, a); if (x && x.e < z - 1 && !t[x.e - 1].end && (FINITE(s[x.e]) || kind(s[x.e], 's') || kind(s[x.e], '1') || V2only(s[x.e])) && !VERB[b]) v = x.e; } else if (C.be.has(s[i + 1]) && !VERB[b] && C.sub.has(s[i + 2] || '')) v = i + 1; }
      if (!v || led(t, s, i)) continue;
      // what stands before it: a part with a subject and a verb, or "please wait", "come here"
      const seen = list.filter(c => c.i >= from && c.i < i), last = seen.at(-1), order = !last && (kind(s[from], '1') && !HELP.has(s[from]) && !TELLS.has(s[from]) || /^(please|don't|let's)$/.test(s[from]) && VERB[s[from + 1]]) && i - from >= 2 || ask && from === a && ask.e < i && i - ask.q >= 3;
      if (!last && !order || last && last.v >= i - 1 && !ALONE.has(to(s[last.v], '1'))) continue; if (last && seen.length === 1 && (SUBORD.test(last.b) || SUBORD.test(s[from]) || /^(every time|each time|next time|last time|the moment|the day|the more|no matter) /.test(s.slice(from, from + 2).join(' ') + ' '))) continue; if (/^(so|such|too)$/.test(s[i - 2] || '') || s.slice(from, i).some((x, k, l) => /^(so|such)$/.test(x) && k > 1 && (ADJ.has(l[k + 1]) || STATEOF.has(l[k + 1])))) continue;
      const nextCut = list.find(c => c.i > i && c.pro && c.i < end)?.i ?? end; if (!there && !complete(t, s, v, nextCut)) continue; if (w === 'you' && !C.be.has(s[v]) && !C.mod.has(s[v]) || w === 'it' && !(C.be.has(s[v]) || kind(s[v], 's') || V2only(s[v]))) continue;
      out.push(i); from = i;
    }
  }
  return out;
}
// Does a sentence ask something? "why you are crying", "who teach you English"
// "hello how are you", "okay can you come": what stands before a question does not count
const BEFORE = /^(?:(?:hello|hi|hey|namaste|good morning|good afternoon|good evening|ok|okay|sir|madam|please|thank you|thanks) )+(?=\S+ \S)|^(?:and|but|so|yes|no) (?=(?:what|where|why|how|when|who|which) )/;
function asking(t) {
  const n = BEFORE.exec(t.map(x => x.w).join(' ') + ' ')?.[0].split(' ').length - 1 || 0, g = greeted(t); if ((n || g) && Math.max(n, g) < t.length) t = t.slice(Math.max(n, g)); const s = t.map(x => x.w), line = s.join(' ') + ' '; if (ASKS.test(line) || /^(who|whose|whom) /.test(line)) return true; if (!/^(what|where|why|how|when|which)$/.test(s[0]) || t.slice(0, -1).some(x => x.end)) return false;
  const k = s.findIndex((x, i) => i && (C.sub.has(x) || DET.has(x) || NAMES.has(x))); if (k < 1 || k > 3) return false; const { list } = partsOf(t, s, 0, t.length), c = list[0]; if (list.length !== 1 || !c) return false; const rest = s.slice(c.v + 1); return !rest.some((x, i) => i > 0 && (C.be.has(x) || C.mod.has(x)) || kind(x, 's') && !NOUN[x] && !NOUNISH.has(to(x, '1')));
}
const APOS = { cant: 'can\'t', dont: 'don\'t', didnt: 'didn\'t', doesnt: 'doesn\'t', isnt: 'isn\'t', arent: 'aren\'t', wasnt: 'wasn\'t', werent: 'weren\'t', havent: 'haven\'t', hasnt: 'hasn\'t', hadnt: 'hadn\'t', couldnt: 'couldn\'t', wouldnt: 'wouldn\'t', shouldnt: 'shouldn\'t', wont: 'won\'t', im: 'I\'m', thats: 'that\'s', whats: 'what\'s', theyre: 'they\'re', youre: 'you\'re' }, APO = new RegExp(`\\b(${Object.keys(APOS).join('|')})\\b(?!')`, 'gi');
const big = x => x[0].toUpperCase() + x.slice(1);

// Commas and full stops in small talk that everybody leaves out: put in without counting them as mistakes
const SMALL = [[/^(\s*(?:hello|hi|hey|namaste|good (?:morning|afternoon|evening))(?: (?:sir|madam|friend|dear|there))?) +(?=(?:how|what|where|when|why|who|which|is|are|am|do|does|did|can|could|will|would|may|my|i|i'm|nice|please)\b)/i, '$1, '], [/^(\s*(?:hello|hi|hey) (?!there|sir)[a-z]+) +(?=(?:how|what|where|when|why|who|which) (?:is|are|was|were|do|does|did|can|will|have|has)\b)/i, '$1, '], [/^(\s*yes) +(?!(?:or|and|but|sir|madam|please)\b)(?=[a-z])/i, '$1, '], [/^(\s*(?:yes|no)) +(?=(?:i|i'm|we|he|she|it|they|you|my|sir|madam|there|this|that|thank|thanks|very|not|never|because|(?:do|does|did|can|could|will|would|are|is|have|has) (?:you|he|she|it|they|we|i|this|that|there))\b)/i, '$1, '],
  [/\b(how are you|how do you do) +(?=(?:my|i|i'm|what|where|myself)\b)/i, '$1? '],[/\b(fine|good|well|great|okay|ok) +(thank you|thanks)\b/gi, '$1, $2'], [/\b(thank you|thanks|fine|good|well|okay|great) *,? +((?:and |and what about |what about |how about )(?:you|yours))\s*[.?!]*\s*$/i, '$1. $2?']];
// { fixed, found: [{ from, to, or, hi }] }. Capital letters and marks are looked at only when the sentence was typed.
export function check(text, typed = false) {
  const found = [], writing = [], note = (rule, from, to) => writing.push({ rule, from, to, or: WHY[rule][0], hi: WHY[rule][1] }), missing = [];
  text = String(text).replace(APO, m => { const r = APOS[m.toLowerCase()]; missing.push([m, r]); return r; }); for (const [a, b] of SMALL) text = text.replace(a, b); let tokens = split(text); if (!tokens.length) return { fixed: '', found };
  if (typed && missing.length) note('apos', missing.map(x => x[0]).join(', '), missing.map(x => x[1]).join(', '));
  const starts = breaks(tokens), parted = [...starts, tokens.length]; let a = Math.max(0, tokens.findLastIndex((t, i) => i < (starts[0] ?? tokens.length) - 1 && /[.?!]/.test(t.end)) + 1);
  parted.forEach(z => { const last = tokens[z - 1], own = tokens.slice(Math.max(a, tokens.slice(0, z - 1).findLastIndex(t => /[.?!]/.test(t.end)) + 1), z), want = asking(own) ? '?' : '.'; last.was = last.end; if (z < tokens.length || typed && (!last.end || want === '?' && last.end === '.')) last.end = want; a = z; });
  if (typed) {
    if (starts.length) note('mark', starts.map(i => `${tokens[i - 1].raw} ${tokens[i].raw}`).join(', '), starts.map(i => `${tokens[i - 1].raw}${tokens[i - 1].end} ${big(tokens[i].raw)}`).join(', '));
    const caps = tokens.map((t, i) => [t.raw, capital(tokens, i) || (i === 0 || /[.?!]/.test(tokens[i - 1].end) && !starts.includes(i) ? big(t.raw) : t.raw)]).filter(([x, y]) => x !== y && /^[a-z]/.test(x)); if (caps.length) note('cap', [...new Set(caps.map(x => x[0]))].join(', '), [...new Set(caps.map(x => x[1]))].join(', '));
  }
  tokens.forEach((t, i) => { t.raw = capital(tokens, i) || t.raw; });
  for (let n = 0; n < 16; n++) {
    const h = pairs(tokens) || far(tokens) || orderHit(tokens) || whenHit(tokens) || hit(tokens) || whoHit(tokens); if (!h || found.some(f => f.rule === h.rule && f.to === h.text && f.from === tokens.slice(h.i, h.e).map(o => o.raw).join(' '))) break;
    const old = tokens.slice(h.i, h.e), put = h.text.split(' ').map((w, k) => { const same = old.find(o => o.w === w); return { raw: same ? same.raw : shape(old[k]?.raw || '', w), w: w.toLowerCase(), end: '' }; });
    if (h.i === 0 && put[0]) put[0].raw = big(put[0].raw); put.at(-1).end = h.end || old.at(-1).end; put.at(-1).was = old.at(-1).was;
    const [or, hi] = WHY[h.why] || WHY.prep; found.push({ rule: h.rule, from: old.map(o => o.raw).join(' '), to: h.text.replace(/\bi\b/g, 'I'), or, hi }); tokens = [...tokens.slice(0, h.i), ...put, ...tokens.slice(h.e)];
  }
  // the last mark, seen with the corrected sentence
  if (typed) { const last = tokens.at(-1), own = tokens.slice(tokens.findLastIndex((t, i) => i < tokens.length - 1 && /[.?!]/.test(t.end)) + 1); if (last.end === '.' && asking(own)) last.end = '?'; if ((last.was || '') !== last.end) note('mark', last.raw + (last.was || ''), last.raw + last.end); }
  tokens.forEach((t, i) => { if (i && /[.?!]/.test(tokens[i - 1].end)) t.raw = big(t.raw); });
  return { fixed: say(tokens), found: [...found, ...writing] };
}
