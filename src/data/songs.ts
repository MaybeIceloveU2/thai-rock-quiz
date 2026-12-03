// Curated well-known songs. IDs are Apple Music / iTunes track IDs (Thailand store).
// Audio is streamed at runtime from Apple's official 30-second previews.

export type Group = 'th' | 'intl';
export type Band = { id: string; name: string; group: Group; tint: string; songs: [number, string][] };

export const BANDS: Band[] = [
  {
    id: 'bodyslam', name: 'Bodyslam', group: 'th', tint: '#36C8E0',
    songs: [
      [1792749730, 'ความรักทำให้คนตาบอด'], [1792753325, 'ยาพิษ'], [1792749731, 'ความเชื่อ'],
      [1793624673, 'เรือเล็กควรออกจากฝั่ง'], [1792752798, 'แสงสุดท้าย'], [1792752795, 'คิดฮอด'],
      [1020385523, 'งมงาย'], [1021308245, 'ปลายทาง'], [1792752792, 'คราม'],
      [1793624677, 'ชีวิตยังคงสวยงาม'], [1792753327, 'อกหัก'], [1792749728, 'ขอบฟ้า'],
      [1792748014, 'วิชาตัวเบา'], [1792753614, 'นาฬิกาตาย'], [1792753332, 'ยิ่งรู้ยิ่งไม่เข้าใจ'],
      [1792752793, 'ความรัก'], [1020804082, 'หวั่นไหว'], [1792749729, 'คนที่ถูกรัก'],
      [1020385524, 'สักวันฉันจะดีพอ'], [1792752389, 'แผลเป็น'],
    ],
  },
  {
    id: 'bigass', name: 'Big Ass', group: 'th', tint: '#FFC24B',
    songs: [
      [1792753218, 'เล่นของสูง'], [1021307947, 'ทางผ่าน'], [1792752983, 'ข้าน้อยสมควรตาย'],
      [1792752979, 'พรหมลิขิต'], [1792749659, 'ลมเปลี่ยนทิศ'], [1020803873, 'ทิ้งไว้ในใจ'],
      [1792753376, 'เกิดมาแค่รักกัน'], [1792752522, 'อย่างน้อย'], [1792752515, 'ส่งท้ายคนเก่าต้อนรับคนใหม่'],
      [1792753366, 'คนไม่เอาถ่าน'], [1792753216, 'ดีแต่ปาก'], [1792752521, 'ฝุ่น'],
      [1792747922, 'ไม่เดียงสา'], [1021307958, 'เหตุผลง่ายๆ'], [1020803867, 'Goodbye'],
      [1021307946, 'ก่อนตาย'], [1792752518, 'หัวใจ'], [1792752924, 'คนหลงทาง'],
      [1792753359, 'ทางหนีไฟ'], [1792749488, 'แดนเนรมิต'],
    ],
  },
  {
    id: 'sillyfools', name: 'Silly Fools', group: 'th', tint: '#F0468E',
    songs: [
      [1793130464, 'ขี้หึง'], [1792884581, 'น้ำลาย'], [1754713679, 'โง่'],
      [1793074517, 'เพียงรัก'], [1793130459, 'ผิดที่ไว้ใจ'], [1793129494, 'เพลงนี้เกี่ยวกับความรัก'],
      [1793129500, 'จิ๊จ๊ะ'], [1792884582, 'คนที่ฆ่าฉัน'], [1792892191, 'เมื่อรักฉันเกิด'],
      [1793130440, 'บ้าบอ'], [1793130467, 'วัดใจ'], [1793074510, 'อย่าบอกว่ารัก'],
      [1793074889, 'นางฟ้า'], [1792884583, 'หนึ่งเดียวของฉัน'], [1793129489, 'คิดถึง'],
      [1793397591, 'ไหนว่าจะไม่หลอกกัน'], [1793130591, 'เหงา'], [1793129497, 'ฟังดูง่ายง่าย'],
      [1793130465, 'แกล้ง'], [539843062, 'สูญญากาศ'],
    ],
  },
  {
    id: 'potato', name: 'Potato', group: 'th', tint: '#FF7A45',
    songs: [
      [1792749113, 'ทนพิษบาดแผลไม่ไหว'], [1792749951, 'รักเธอไปทุกวัน'], [1792754442, 'รักแท้ ดูแลไม่ได้'],
      [1792751475, 'กล้าพอไหม'], [1792752457, 'นี่แหละความเสียใจ'], [1792754435, 'ปากดี'],
      [1792754434, 'ที่เดิม'], [1792751461, 'ไม่ให้เธอไป'], [1792752447, 'เพียงพอ'],
      [1792754440, 'ภาษากาย'], [1792749957, 'อารมณ์สีเทา'], [1792751964, 'เธอยัง...'],
      [1792749650, 'ยื้อ'], [1792749482, 'แชร์'], [1793465189, 'ขาดเธอไม่ได้'],
      [1792747842, 'ทิ้งไว้กลางทาง'],
    ],
  },
  {
    id: 'clash', name: 'Clash', group: 'th', tint: '#9C8CFF',
    songs: [
      [1792850125, 'เกินคำว่ารัก'], [1792862603, 'ขอเจ็บแทน'], [1792880687, 'ไออุ่นรัก'],
      [1793278302, 'ขอเช็ดน้ำตา'], [1793010582, 'กอด'], [1792880898, 'โรคประจำตัว'],
      [1793278545, 'เธอคือนางฟ้าในใจ'], [1793278405, 'ไฟรัก'], [1792915001, 'หยุดฝันก็ไปไม่ถึง'],
      [1792862601, 'ยิ้มเข้าไว้'], [1792914996, 'หนาว'], [1793278300, 'เธอจะอยู่กับฉันตลอดไป'],
      [1793278535, 'เขาชื่ออะไร'], [1793278306, 'รับได้ทุกอย่าง'], [1793278543, 'ละครรักแท้'],
      [1792862324, 'มือที่ไร้ไออุ่น'],
    ],
  },
  {
    id: 'labanoon', name: 'Labanoon', group: 'th', tint: '#7BDB6A',
    songs: [
      [1020804055, 'เท่าเดิม'], [1793366547, 'เชือกวิเศษ'], [1793245431, 'ศึกษานารี'],
      [1020802763, 'ยาม'], [1793309811, 'แพ้ทาง'], [1020801972, '191'],
      [1020801976, 'แอบรัก'], [1020801978, 'บังอาจรักเธอ'], [1020804106, 'เดาใจ'],
      [1021306736, 'ปฏิทิน'], [1020804311, 'คิดในใจ'], [1020804308, 'แฟนเก่า'],
      [1020804309, 'ใจง่าย'], [1020801974, 'ถูกทุกข้อ'], [1793245446, 'ฉันก็คง'],
      [1020804307, 'คนตัวดำ'],
    ],
  },
  {
    id: 'cocktail', name: 'Cocktail', group: 'th', tint: '#E9A6FF',
    songs: [
      [1792752169, 'คู่ชีวิต'], [1792748464, 'งานเต้นรำในคืนพระจันทร์เต็มดวง'], [1792752180, 'เธอ'],
      [1792752039, 'โปรดเถิดรัก'], [1792748254, 'เธอทำให้ฉันเสียใจ'], [1792747024, 'ปรารถนาสิ่งใดฤๅ'],
      [1792752770, 'ช่างมัน'], [1792752026, 'คุกเข่า'], [1792747446, 'เรา'],
      [1792748463, 'เวลา'], [1792752034, 'น้ำตาสุดท้าย'], [1792750030, 'ชั่วชีวิต'],
      [1792752198, 'ดึงดัน'], [1792747304, 'เรื่องธรรมดา'], [1792752194, 'Heartless'],
    ],
  },
  {
    id: 'getsunova', name: 'Getsunova', group: 'th', tint: '#5FB2FF',
    songs: [
      [1793075231, 'ไกลแค่ไหน คือ ใกล้'], [1793075510, 'คำถามซึ่งไร้คนตอบ'], [1793073840, 'ความเงียบดังที่สุด'],
      [1793075235, 'แตกต่างเหมือนกัน'], [1793321596, 'คนไม่จำเป็น'], [1793075509, 'อยู่ตรงนี้ นานกว่านี้'],
      [1793314309, 'Stay'], [1793350557, 'รู้ดีว่าไม่ดี'], [1793075229, 'สิ่งที่ตามหา'],
      [1793150182, 'พัง..(ลำพัง)'], [1793075512, 'โดดเดี่ยวด้วยกัน'], [1793072284, 'พระเอกจำลอง'],
      [1793075236, 'เหตุผลที่ไม่มีเหตุผล'], [1793243971, 'ลืมว่าต้องลืม'], [1793075228, 'กาลครั้งหนึ่ง ตลอดกาล'],
    ],
  },
  {
    id: 'paradox', name: 'Paradox', group: 'th', tint: '#FF5F6D',
    songs: [
      [1792750752, 'ฤดูร้อน'], [1792747650, 'เขียนไว้ข้างเตียง'], [1792751108, 'คนบนฟ้า'],
      [1792750751, 'มีแต่เธอ'], [1792751233, 'ปลายสายรุ้ง'], [1792747789, 'ดาว'],
      [1792751515, 'เพียงชายคนนี้ (ไม่ใช่ผู้วิเศษ)'], [1792747689, 'นักมายากล'], [1792754480, 'ผงาดง้ำค้ำโลก'],
      [1792750756, '3 มิติ'], [1792747683, 'ขอ'], [1792747687, 'บอลลูน'],
      [1793376567, 'หลุมศพปลาวาฬ'], [1792849808, 'ซักซี้ดนึง'], [1792751336, 'รสชาติแห่งความรัก'],
    ],
  },
  {
    id: 'tattoocolour', name: 'Tattoo Colour', group: 'th', tint: '#FFD86B',
    songs: [
      [1220341538, 'ขาหมู'], [1219881286, 'รักแรกพบ'], [1221366839, 'เพลงของเรา'],
      [1247264006, 'รองเท้าเก่า'], [1220342081, 'Cinderella'], [1219881036, 'เธอไม่อาจเอารักไปจากหัวใจ'],
      [1219890468, 'ฝากที'], [1219890036, 'ฟ้า'], [1219890470, 'กลัว'],
      [1220341526, 'โอกาสสุดท้าย'], [1652315772, 'อย่าร้องอายเค้า'], [1220341520, 'โกหก'],
      [1247263994, 'รถไฟ'], [1221367188, 'เผลอไป'], [1220341537, 'จำทำไม'],
      [1221367186, 'สุดท้ายแล้วเธอต้องไป'], [1221367191, 'คนอ่อนไหว'], [1221366849, 'เจ็บแล้วไม่จำ'],
      [1221367193, 'ซ่อนหา'], [1247263997, 'No.1'],
    ],
  },
  {
    id: 'parkinson', name: 'The Parkinson', group: 'th', tint: '#8FE3C8',
    songs: [
      [1861521986, 'พูดลาสักคำ'], [1677996779, 'เพื่อนรัก'], [1677996795, 'หมดแก้ว'],
      [1677996778, 'แค่นี้...พอ'], [1675569175, 'ไหนวะ'], [1677996780, 'จะบอกเธอว่ารัก'],
      [1675547568, 'ฉันรักเธอ...ใช่ไหม'], [1687982941, 'รักยังคงไม่พอ'], [1675547889, 'คืนนี้'],
      [1675569392, 'ไปเถอะ'], [1677997012, 'ไม่จำ!'], [1678471237, 'อยู่ให้ฉัน'],
      [1675569306, 'Delete'], [1677996789, 'คนชั่ว 2018'], [1749161405, 'Onlyfan'],
      [1323087473, 'เสมอ'], [1771806164, 'ข่าวร้าย'], [1677996790, 'ที่เดิมในหัวใจ'],
    ],
  },
  {
    id: 'queen', name: 'Queen', group: 'intl', tint: '#FFC24B',
    songs: [
      [6781080302, "Bohemian Rhapsody"], [6781080314, "Don't Stop Me Now"], [6781080597, "We Will Rock You"],
      [6781076397, "Another One Bites the Dust"], [6781024200, "Under Pressure"], [6781461213, "Radio Ga Ga"],
      [6781461224, "I Want to Break Free"], [6781027364, "Somebody to Love"], [6781080744, "We Are the Champions"],
      [6781080308, "Killer Queen"], [6781076401, "Crazy Little Thing Called Love"],
    ],
  },
  {
    id: 'thebeatles', name: 'The Beatles', group: 'intl', tint: '#36C8E0',
    songs: [
      [1441133277, "Hey Jude"], [1441164738, "Let It Be"], [1441164805, "Yesterday"],
      [1441164589, "Here Comes the Sun"], [1441164430, "Come Together"], [1441164536, "Help!"],
      [1441165136, "Twist and Shout"], [1441163780, "All You Need Is Love"], [1441164526, "Yellow Submarine"],
      [1441164582, "Something"], [1441165128, "Love Me Do"],
    ],
  },
  {
    id: 'coldplay', name: 'Coldplay', group: 'intl', tint: '#F0468E',
    songs: [
      [1122782283, "Yellow"], [1122773680, "Viva la Vida"], [696787189, "The Scientist"],
      [713912162, "Fix You"], [726373148, "Paradise"], [829910927, "A Sky Full of Stars"],
      [696787266, "Clocks"], [1053934844, "Hymn for the Weekend"], [1053934846, "Adventure of a Lifetime"],
      [1576350174, "My Universe"], [1207120448, "Something Just Like This"],
    ],
  },
  {
    id: 'edsheeran', name: 'Ed Sheeran', group: 'intl', tint: '#FF7A45',
    songs: [
      [1193701392, "Shape of You"], [1193701400, "Perfect"], [1049108515, "Thinking Out Loud"],
      [1049108509, "Photograph"], [1571330212, "Bad Habits"], [1581087034, "Shivers"],
      [1193701328, "Castle on the Hill"], [1193701436, "Galway Girl"], [448214086, "The A Team"],
      [1318665245, "Perfect Duet"],
    ],
  },
  {
    id: 'taylorswift', name: 'Taylor Swift', group: 'intl', tint: '#9C8CFF',
    songs: [
      [1445882199, "Shake It Off"], [1445882174, "Blank Space"], [1440670792, "Love Story"],
      [1440670795, "You Belong With Me"], [1649434293, "Anti-Hero"], [1468058171, "Cruel Summer"],
      [1445882358, "Bad Blood"], [1445882179, "Style"], [1440873520, "We Are Never Ever Getting Back Together"],
      [1440934255, "Look What You Made Me Do"], [1468058173, "Lover"],
    ],
  },
  {
    id: 'brunomars', name: 'Bruno Mars', group: 'intl', tint: '#7BDB6A',
    songs: [
      [576670459, "Just the Way You Are"], [573962551, "Locked Out of Heaven"], [576655094, "Grenade"],
      [573962555, "When I Was Your Man"], [1161504024, "24K Magic"], [1161504043, "That's What I Like"],
      [581806439, "Treasure"], [576655098, "The Lazy Song"], [576655099, "Marry You"],
      [984607460, "Uptown Funk"], [1762656732, "Die With A Smile"], [1771105935, "APT."],
    ],
  },
  {
    id: 'maroon5', name: 'Maroon 5', group: 'intl', tint: '#E9A6FF',
    songs: [
      [1440806731, "Payphone"], [1440751678, "Moves Like Jagger"], [1571176664, "Memories"],
      [1440851722, "She Will Be Loved"], [1440851719, "This Love"], [1422651844, "Animals"],
      [1440751487, "One More Night"], [1422651836, "Maps"], [1440855562, "Sugar"],
      [1396141911, "Girls Like You"],
    ],
  },
  {
    id: 'linkinpark', name: 'Linkin Park', group: 'intl', tint: '#5FB2FF',
    songs: [
      [590431785, "In the End"], [528437514, "Numb"], [528975368, "What I've Done"],
      [528437024, "Faint"], [590431782, "Crawling"], [528437026, "Breaking the Habit"],
      [852203669, "New Divide"], [528437020, "Somewhere I Belong"], [590431777, "Papercut"],
      [528975367, "Shadow of the Day"], [590424164, "Bleed It Out"],
    ],
  },
  {
    id: 'oasis', name: 'Oasis', group: 'intl', tint: '#FF5F6D',
    songs: [
      [1814696058, "Wonderwall"], [895127014, "Don't Look Back in Anger"], [894949358, "Champagne Supernova"],
      [821026309, "Stop Crying Your Heart Out"], [895127022, "Some Might Say"], [207011093, "Stand By Me"],
      [828329224, "Whatever"],
    ],
  },
  {
    id: 'bonjovi', name: 'Bon Jovi', group: 'intl', tint: '#FFC24B',
    songs: [
      [1440813250, "It's My Life"], [1422955211, "Livin' on a Prayer"], [1422954999, "You Give Love a Bad Name"],
      [1423285054, "Always"], [1440826868, "Bed of Roses"], [1440805631, "Have a Nice Day"],
      [1440813471, "Thank You for Loving Me"],
    ],
  },
  {
    id: 'michaeljackson', name: 'Michael Jackson', group: 'intl', tint: '#36C8E0',
    songs: [
      [269573364, "Billie Jean"], [269573341, "Beat It"], [269573303, "Thriller"],
      [551515763, "Smooth Criminal"], [559334751, "Bad"], [322847191, "Black or White"],
      [559334757, "Man in the Mirror"], [322847189, "Heal the World"], [322847187, "Remember the Time"],
      [186166292, "Don't Stop 'Til You Get Enough"], [310505597, "You Are Not Alone"],
    ],
  },
  {
    id: 'imaginedragons', name: 'Imagine Dragons', group: 'intl', tint: '#F0468E',
    songs: [
      [1411628233, "Believer"], [1411629089, "Thunder"], [1440830119, "Radioactive"],
      [1612321591, "Bones"], [1591640885, "Enemy"], [1437948973, "Natural"],
      [1411628148, "Whatever It Takes"], [1440860498, "On Top of the World"],
    ],
  },
  {
    id: 'adele', name: 'Adele', group: 'intl', tint: '#FF7A45',
    songs: [
      [403037877, "Rolling in the Deep"], [403037927, "Someone Like You"], [1051332387, "Hello"],
      [403037888, "Set Fire to the Rain"], [566322365, "Skyfall"], [1590036021, "Easy On Me"],
      [1051332394, "When We Were Young"], [295832779, "Make You Feel My Love"],
    ],
  },
  {
    id: 'theweeknd', name: 'The Weeknd', group: 'intl', tint: '#9C8CFF',
    songs: [
      [1499378607, "Blinding Lights"], [1499386369, "Save Your Tears"], [1440870375, "Starboy"],
      [1440858495, "The Hills"], [1440858500, "Can't Feel My Face"], [1440872309, "I Feel It Coming"],
      [1440872304, "Die For You"], [1440845641, "Earned It"], [1499386363, "In Your Eyes"],
    ],
  },
  {
    id: 'greenday', name: 'Green Day', group: 'intl', tint: '#7BDB6A',
    songs: [
      [1160082180, "Basket Case"], [207192838, "Wake Me Up When September Ends"], [315611467, "21 Guns"],
      [1161539473, "Holiday"], [1160082350, "When I Come Around"],
    ],
  },
  {
    id: 'billieeilish', name: 'Billie Eilish', group: 'intl', tint: '#E9A6FF',
    songs: [
      [1450695739, "bad guy"], [1739659142, "BIRDS OF A FEATHER"], [1696819855, "What Was I Made For?"],
      [1369380479, "lovely"], [1440899467, "ocean eyes"], [1564530710, "Happier Than Ever"],
      [1487502476, "everything i wanted"], [1450695872, "when the party's over"], [1739659140, "LUNCH"],
    ],
  },
  {
    id: 'backstreetboys', name: 'Backstreet Boys', group: 'intl', tint: '#5FB2FF',
    songs: [
      [283567164, "I Want It That Way"], [533020725, "Everybody"], [533020726, "As Long as You Love Me"],
      [283567165, "Show Me the Meaning of Being Lonely"], [303171282, "Shape of My Heart"], [283567163, "Larger Than Life"],
      [217939769, "Quit Playing Games"], [298366973, "Incomplete"], [303171279, "The Call"],
    ],
  },
  {
    id: 'westlife', name: 'Westlife', group: 'intl', tint: '#FF5F6D',
    songs: [
      [266441700, "Flying Without Wings"], [1232117697, "You Raise Me Up"], [266441854, "Seasons in the Sun"],
      [266441762, "Fool Again"], [255643086, "Soledad"], [475321713, "My Love"],
      [475321714, "Uptown Girl"], [475321488, "Swear It Again"], [475321709, "If I Let You Go"],
    ],
  },
  {
    id: 'avrillavigne', name: 'Avril Lavigne', group: 'intl', tint: '#FFC24B',
    songs: [
      [315025823, "Complicated"], [315025826, "Sk8er Boi"], [268994189, "Girlfriend"],
      [268993517, "When You're Gone"], [315025828, "I'm with You"], [532458095, "What the Hell"],
      [533017353, "Nobody's Home"], [268993837, "Keep Holding On"],
    ],
  },
];

export const DEFAULT_BANDS = ['bodyslam', 'bigass', 'sillyfools'];
