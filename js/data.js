// 資料驅動：外貌、性格、台詞、委託、稱號。想加新客人只要改這個檔案。

// ---------- 外貌（與性格獨立抽選） ----------
// 單位為頭部座標：頭半徑約 0.3
export const LOOKS = [
  { id:'muscle', skin:'#e0a27c', head:{w:.30,h:.34,jaw:.30,cheek:.02,chin:1.0}, hair:'bald', hairC:['#4a2f2a'], beard:'full',
    eye:{type:'sharp',x:.105,y:.0,s:.88,c:'#5b3a29'}, brow:{t:.030,y:.085,w:.105}, nose:{s:1.35,y:-.075,kind:'broad'}, mouth:{w:.11,y:-.185},
    body:'muscle', outfit:'tank', cloth:['#e8564a','#c93a3a'], pants:'#3c4a6b', acc:[] },
  { id:'uncle', skin:'#f3c3a0', head:{w:.325,h:.325,jaw:.15,cheek:.05,chin:.96}, hair:'fringe', hairC:['#7b7480'], beard:'walrus',
    eye:{type:'dot',x:.115,y:.0,s:.8,c:'#2d2430'}, brow:{t:.020,y:.09,w:.085}, nose:{s:1.4,y:-.07,kind:'bulb'}, mouth:{w:.09,y:-.195},
    body:'round', outfit:'vest', cloth:['#4f7f6b','#f5ead4'], pants:'#7a5a48', acc:['roundGlasses'] },
  { id:'longhair', skin:'#ffdcc6', head:{w:.285,h:.325,jaw:-.20,cheek:.04,chin:1.0}, hair:'long', hairC:['#5a3350','#7b3f5e','#2f3b5c'], beard:null,
    eye:{type:'round',x:.118,y:-.02,s:1.25,c:'#7a4fb0',lash:1}, brow:{t:.010,y:.09,w:.075}, nose:{s:.55,y:-.09,kind:'small'}, mouth:{w:.055,y:-.18},
    body:'slim', outfit:'dress', cloth:['#f7f1e6','#8fb6d9'], pants:'#8fb6d9', acc:['flower'] },
  { id:'perm', skin:'#f6cba9', head:{w:.32,h:.32,jaw:.14,cheek:.05,chin:.95}, hair:'perm', hairC:['#8c4a86','#6b3a3a','#b0543c'], beard:null,
    eye:{type:'droopy',x:.112,y:-.005,s:.85,c:'#4a3326',shadow:'#7fb3c9'}, brow:{t:.010,y:.10,w:.085,thin:1}, nose:{s:.95,y:-.08,kind:'bulb'}, mouth:{w:.075,y:-.185,lips:'#d8324a'},
    body:'round', outfit:'floral', cloth:['#d9487a','#ffd35c'], pants:'#4a4169', acc:['pearls','mole'] },
  { id:'salary', skin:'#efc9a8', head:{w:.27,h:.375,jaw:.10,cheek:-.03,chin:1.06}, hair:'side', hairC:['#2f2a35'], beard:null,
    eye:{type:'sleepy',x:.10,y:.0,s:.95,c:'#3b3440',bags:1}, brow:{t:.016,y:.09,w:.085,sad:1}, nose:{s:1.05,y:-.10,kind:'long'}, mouth:{w:.075,y:-.215},
    body:'slim', outfit:'suit', cloth:['#4d5a78','#c8443f'], pants:'#3d4760', acc:['squareGlasses'] },
  { id:'afro', skin:'#a86b48', head:{w:.29,h:.335,jaw:.08,cheek:.02,chin:1.0}, hair:'afro', hairC:['#5a3440','#c4622d'], beard:'goatee',
    eye:{type:'round',x:.112,y:-.01,s:1.0,c:'#4a2d1c'}, brow:{t:.022,y:.09,w:.09}, nose:{s:1.25,y:-.09,kind:'broad'}, mouth:{w:.125,y:-.19,lips:'#8d4438'},
    body:'slim', outfit:'hoodie', cloth:['#f2b22e','#2f8f8a'], pants:'#4b5f8f', acc:['headphones'] },
  { id:'granny', skin:'#f4ccb0', head:{w:.305,h:.315,jaw:.12,cheek:.04,chin:.95}, hair:'bun', hairC:['#e3dfe6','#d8c9dc'], beard:null,
    eye:{type:'narrow',x:.108,y:-.005,s:.85,c:'#3a3036'}, brow:{t:.009,y:.075,w:.07,sad:1}, nose:{s:1.0,y:-.08,kind:'bulb'}, mouth:{w:.07,y:-.18}, wrinkles:1,
    body:'round', outfit:'shawl', cloth:['#8a6fb3','#f0d9b8'], pants:'#5a4a6b', acc:['roundGlasses','blush'] },
  { id:'spiky', skin:'#f7cfae', head:{w:.285,h:.33,jaw:-.14,cheek:.0,chin:1.05}, hair:'spiky', hairC:['#3f4fa0','#d8443c','#2e7f74'], beard:null,
    eye:{type:'sharp',x:.115,y:-.01,s:1.12,c:'#d43d3d'}, brow:{t:.018,y:.085,w:.09,angry:1}, nose:{s:.7,y:-.09,kind:'small'}, mouth:{w:.08,y:-.185},
    body:'slim', outfit:'jacket', cloth:['#3a3348','#e0b23a'], pants:'#2d2a3a', acc:['bandaid'] },
  { id:'twintail', skin:'#ffd9bd', head:{w:.305,h:.315,jaw:-.06,cheek:.10,chin:.98}, hair:'twin', hairC:['#f08a3c','#f2c04e','#e87a9a'], beard:null,
    eye:{type:'round',x:.125,y:-.02,s:1.15,c:'#2f8f6a',lash:1}, brow:{t:.012,y:.095,w:.07}, nose:{s:.6,y:-.085,kind:'small'}, mouth:{w:.10,y:-.18,gap:1},
    body:'slim', outfit:'stripe', cloth:['#fdf6ea','#e2574c'], pants:'#4a78b0', acc:['freckles','blush'] },
  { id:'pompadour', skin:'#eab78f', head:{w:.28,h:.37,jaw:.26,cheek:-.02,chin:1.08}, hair:'pomp', hairC:['#4a3550','#7a4528'], beard:'thin',
    eye:{type:'sleepy',x:.10,y:.01,s:.92,c:'#3f6fa0'}, brow:{t:.022,y:.085,w:.10}, nose:{s:1.2,y:-.09,kind:'long'}, mouth:{w:.095,y:-.215}, cleft:1,
    body:'normal', outfit:'suit', cloth:['#8c2f45','#f1c453'], pants:'#3a2a3c', acc:[] },
  { id:'beret', skin:'#fbd8c0', head:{w:.295,h:.32,jaw:-.10,cheek:.05,chin:.98}, hair:'bob', hairC:['#3a5a55','#2c2c3a','#a34a3a'], beard:null,
    eye:{type:'sleepy',x:.115,y:-.015,s:1.1,c:'#6a8f3f',lash:1}, brow:{t:.011,y:.09,w:.07}, nose:{s:.65,y:-.09,kind:'small'}, mouth:{w:.05,y:-.18,lips:'#b8434f'},
    body:'slim', outfit:'turtle', cloth:['#2e3040','#d9a441'], pants:'#6b4f3f', acc:['beret','mole'] },
  { id:'bowl', skin:'#f5cfae', head:{w:.335,h:.31,jaw:.18,cheek:.03,chin:.95}, hair:'bowl', hairC:['#5b3a28','#2d2a33','#caa04a'], beard:null,
    eye:{type:'dot',x:.155,y:-.01,s:.72,c:'#2d2430'}, brow:{t:.024,y:.075,w:.06}, nose:{s:.8,y:-.075,kind:'bulb'}, mouth:{w:.13,y:-.17,lips:'#e08a7c'},
    body:'round', outfit:'overall', cloth:['#f4d06b','#4f86b8'], pants:'#4f86b8', acc:['blush'] },
  { id:'sporty', skin:'#c98a5e', head:{w:.285,h:.33,jaw:.02,cheek:.02,chin:1.0}, hair:'pony', hairC:['#2f1f26','#7a3b22'], beard:null,
    eye:{type:'round',x:.112,y:-.01,s:1.0,c:'#7a4a20',lash:1}, brow:{t:.024,y:.088,w:.09}, nose:{s:.8,y:-.09,kind:'small'}, mouth:{w:.115,y:-.185},
    body:'normal', outfit:'tank', cloth:['#2fa89a','#ffffff'], pants:'#2b3350', acc:['headband','freckles'] },
];

export const NAMES = ['王大鎚','林美玉','陳阿福','張志豪','李小花','黃金龍','吳淑芬','周休三日','許願池','蔡頭粿','郭於誠懇','曾有錢','史珍香','范統','朱逸群','杜子藤','賴床','沈默','高富帥','簡單','魏生紙','尤泳池','梅友仁','戴好帽','夏天','康健步','馬力強','鍾意你','游手好賢','方塊臉','羅密歐','茱麗葉陳','莊孝維','甄美麗','賈正經','歐陽鋒利'];

// ---------- 性格 ----------
// w：各維度對滿意度的權重（0~1 分數），可為負
export const PERSONAS = {
  narcissist:{ name:'自戀型', wish:'希望自己帥到不合理', hate:'畫得太誠實', w:{sim:-.10,beauty:.85,comp:.25,creat:.10,soul:-.15}, base:2, tip:1.8,
    ask:['隨便畫就好，反正我怎麼畫都好看。','不用美化，照實畫就很夠了。','麻煩抓住我這種「不經意的帥」。','我左臉比較好看，右臉是非常好看。'],
    good:['終於有人看見真正的我了。','我決定把它掛在鏡子旁邊，讓鏡子反省一下。'], bad:['鏡子跟我說的不是這樣。','你是不是對好看的人有偏見？'] },
  beauty:{ name:'愛美型', wish:'年輕、漂亮、沒有毛孔', hate:'任何一條紋路', w:{sim:.05,beauty:.85,comp:.20,creat:.05,soul:-.25}, base:4, tip:1.6,
    ask:['自然就好，像十八歲那種自然。','皺紋不用畫，那是光影。','我最近睡得好，應該很好畫。','幫我留住今天的氣色，不夠的你自己補。'],
    good:['這皮膚狀態，連我的保養品都想退費。','你畫的是我，我下禮拜就會長成這樣。'], bad:['這條線是什麼？你解釋一下這條線。','我花三萬做的臉，你一筆就毀了。'] },
  realist:{ name:'寫實派', wish:'必須長得像，一根毛都不能少', hate:'擅自美化', w:{sim:1.0,beauty:-.05,comp:.30,creat:-.10,soul:-.20}, base:0, tip:1.2,
    ask:['請照實畫。我不怕面對自己。','有幾根頭髮就畫幾根。','不要濾鏡，我是認真的。','我要拿去給我媽認，她近視很深。'],
    good:['很好。跟我早上看到的那個人一樣。','比例正確，態度嚴謹，我很滿意。'], bad:['這位先生我不認識，請還我的臉。','我說照實畫，不是照你的心情畫。'] },
  chuuni:{ name:'中二型', wish:'黑暗、帥氣、背負著什麼', hate:'被畫得很可愛', w:{sim:.05,beauty:.30,comp:.10,creat:.75,soul:.20}, base:4, tip:1.3, dark:1,
    ask:['小心點，我的右眼會吞噬直視它的人。','把我體內的黑暗也畫出來。','名字不重要，世人稱我為「第七夜」。','不要畫太亮，光會讓我虛弱。'],
    good:['哼……你也是「那邊」的人吧。','封印鬆動了。這張畫不能留在人間，我帶走。'], bad:['我的黑暗呢？你畫的是我去買菜的樣子。','太可愛了。組織會笑我。'] },
  salary:{ name:'社畜型', wish:'看起來有睡覺', hate:'黑眼圈被發現', w:{sim:.25,beauty:.55,comp:.30,creat:.0,soul:-.05}, base:8, tip:.9, hurry:1,
    ask:['可以快一點嗎？我午休還剩兩分鐘。','幫我畫得像有睡覺的人。','這要當離職信的附件，謝謝。','我可以一邊回訊息一邊被畫嗎？'],
    good:['原來我還可以有這種表情。我要貼在工位上。','謝謝，這是我今年第一件好事。'], bad:['連你也看得出來我昨天加班。','算了，沒關係，我習慣了。收據給我。'] },
  critic:{ name:'藝術評論家', wish:'追求靈魂深度', hate:'畫得太正常', w:{sim:-.20,beauty:.0,comp:.05,creat:.65,soul:.60}, base:12, tip:1.7,
    ask:['請不要畫我的臉，畫我的存在。','我期待看見你對傳統的背叛。','形似是最低級的討好，你懂吧？','畫你看見的，不要畫你看到的。'],
    good:['這條歪掉的線，道盡了現代人的處境。','我看見一種誠實的失控。多少錢？'], bad:['太正常了。我感受不到你的痛苦。','技術過關，靈魂缺席。'] },
  influencer:{ name:'搞笑網紅', wish:'越荒謬越好', hate:'沒有記憶點', w:{sim:.05,beauty:-.10,comp:.05,creat:.40,soul:.85}, base:10, tip:1.5,
    ask:['家人們！今天來挑戰街頭畫師！','拜託畫得有節目效果一點。','畫好不會紅，畫爛才會紅，你懂嗎？','我要一個看了會想截圖的。'],
    good:['哈哈哈哈哈標題我都想好了！','這個流量我要定了，你也標記一下。'], bad:['呃……這個很正常耶，我要怎麼下標？','不好笑。這才是最可怕的。'] },
  tsundere:{ name:'傲嬌型', wish:'嘴上嫌棄、心裡開心', hate:'太直接地討好', w:{sim:.40,beauty:.35,comp:.25,creat:.10,soul:.05}, base:4, tip:1.4, flip:1,
    ask:['我、我只是剛好路過，剛好想坐。','畫不好也沒關係，反正我沒期待。','不要一直看我啦！……你不看怎麼畫？','我才不是特地排隊的喔。'],
    good:['也、也沒有很好看啊。……多印一張。','哼，勉強收下。不准還給別人看。'], bad:['我就知道！我才沒有失望！','笨蛋，你根本沒有好好看著我嘛。'] },
  troll:{ name:'奧客', wish:'找到可以抱怨的地方', hate:'呼吸都有可能', w:{sim:.25,beauty:.30,comp:.20,creat:.05,soul:-.10}, base:-28, tip:.4,
    ask:['我先說，我對藝術是很有研究的。','隔壁那攤說可以免費，你怎麼看？','我先看成品，再決定要不要付。','你這個椅子不行，等一下算便宜一點。'],
    good:['……我找不到可以罵的地方。這讓我很不舒服。','好，這次算你贏。下次我會準備好。'], bad:['這張紙有摺痕，打五折。','我朋友的小孩都畫得比你好。他是一隻狗。'] },
  statue:{ hidden:1, name:'石膏像', wish:'比例正確、下筆安靜', hate:'被畫歪', w:{sim:.95,beauty:.1,comp:.3,creat:0,soul:-.15}, base:4, tip:0,
    ask:['……（石膏像已經這樣坐了兩百年。）','……（祂好像眨了一下眼。）'],
    good:['……比例正確。我可以安心再坐兩百年。','……你有看見我，不是只有看著我。'], bad:['……我寧願回倉庫。','……兩百年來，第一次想動手。'] },
  gambler:{ name:'佛系路人', wish:'怎樣都好，開心最重要', hate:'你太緊張', w:{sim:.15,beauty:.15,comp:.20,creat:.20,soul:.15}, base:30, tip:1.0,
    ask:['都可以。','你開心就好，我不趕。','我只是腳痠想坐一下。','畫什麼都好，畫隻雞也可以。'],
    good:['嗯，很好。人生就是這樣。','我不懂畫，但我懂緣分。'], bad:['沒關係，臉是身外之物。','你先喝口水，不要緊。'] },
};

// ---------- 委託（看得見的加分條件） ----------
// test 收到 analysis 物件，回傳 true/false
export const ORDERS = [
  { id:'girl', text:'我想要那種……有點透明感的少女風。', hint:'粉嫩色＋大眼睛', test:a=>a.pink>.03 && a.eyeRatio>1.0 },
  { id:'hair', text:'頭髮可以幫我多畫一點嗎？友情贊助的那種。', hint:'頭髮要比本人多', test:a=>a.hairRatio>1.2 },
  { id:'eyes', text:'眼睛幫我放大，兩倍，不，三倍。', hint:'眼睛畫大', test:a=>a.eyeRatio>1.3 },
  { id:'color', text:'我想要很繽紛，像打翻便當那樣。', hint:'用 5 種以上顏色', test:a=>a.colors>=5 },
  { id:'few', text:'聽說大師都只畫幾筆。', hint:'25 筆以內完成', test:a=>a.strokes<=25 && a.comp>=45 },
  { id:'dark', text:'黑一點。再黑一點。對，像我的存摺。', hint:'多用深色塗滿', test:a=>a.dark>.14 },
  { id:'fast', text:'我車停紅線，快。', hint:'剩一半時間前交稿', test:a=>a.timeLeft>.5 && a.comp>=45 },
  { id:'full', text:'背景也要畫喔，我有付錢。', hint:'畫面填滿 70%', test:a=>a.cover>.7 },
  { id:'blush', text:'幫我加一點腮紅，看起來比較有在談戀愛。', hint:'臉頰上點粉色或紅色', test:a=>a.blush },
  { id:'sym', text:'我有強迫症，左右一定要對稱。', hint:'左右對稱', test:a=>a.sym>.68 && a.comp>=45 },
];

// ---------- 等待時的抱怨 ----------
export const WAIT = {
  60:['今天的風很舒服呢。','那隻鴿子一直在看我。','我可以想一下晚餐吃什麼。','（哼歌）'],
  45:['（偷看畫布）','從這個角度……看不太到耶。','你剛剛是不是皺眉了？','老師的表情好認真，我有點怕。'],
  30:['老師，您有在畫我嗎？','老師，我這個笑容已經維持三十秒了。','我的鼻子開始癢了。','可以眨眼嗎？我已經眨了。'],
  15:['我的臉是有什麼地方讓您這麼苦惱嗎？','旁邊的人在笑，是在笑畫還是笑我？','您剛剛是不是「嘖」了一聲？','不要急。……還是急一下好了。'],
  5:['等等！我的右眼呢？','等一下，那是我嗎？','老師？老師？！','啊、啊、要來了！'],
};
export const BANTER = {
  dawdle:['老師？您還活著嗎？','不好意思，畫布是空的對吧？','是在等靈感，還是在等下班？'],
  undo:['您剛剛是不是把我擦掉了？','又重畫了……我的臉這麼難嗎？'],
  early:['咦，這麼快？你有看清楚嗎？','已經好了？我都還沒擺好姿勢。'],
};

// ---------- 交稿反應 ----------
export const REACT = {
  blank:['這是空白的。你畫的是我的存款嗎？','我懂了，這是我離開之後的椅子。','國王的似顏繪，是吧？','你坐在這裡看了我這麼久，就為了給我一張紙？','我收了一張 A4。謝謝。'],
  unfinished:['老師，我另外半張臉是付費 DLC 嗎？','我的鼻子是下個版本更新嗎？','這是極簡主義，還是你來不及？','我活了三十年，第一次知道自己可以沒有嘴巴。','剩下的部分是要我自己填嗎？像著色本？','這張臉的載入進度大概三成。'],
  similar:['你是不是趁我睡覺的時候研究過我的臉？','連我昨天熬夜都畫出來了，謝謝你喔。','這張可以直接拿去辦身分證嗎？','我差點跟它打招呼。','像到我想檢查一下自己還在不在。','我媽看到會叫它吃飯。'],
  tooReal:['我知道我長這樣，但你有必要告訴我嗎？','藝術應該帶給人希望吧？','你畫得很好，但我今天的心情不好了。','這張畫有考慮過我的感受嗎？','畫得很好，下次別畫了。','很像。所以我很生氣。'],
  pretty:['老師，您終於畫出真正的我了。','我就知道是鏡子的問題。','這張我要拿去當交友軟體的大頭貼。','我媽說我長得好看，原來她沒有騙我。','請問這個人有對象嗎？我是說我。','我要把這張拿給前任看，連夜。'],
  unlike:['請問這位是？','我只是坐在你面前，不是失蹤人口。','你是不是畫到上一個客人了？','老師，您有考慮過轉行嗎？','不是我，但祝他幸福。','我轉過頭看了一下，後面也沒有這個人。'],
  ugly:['我是來消費的，怎麼還要受到攻擊？','我們之前是不是有什麼過節？','我可以報警嗎？','這不是似顏繪，這是通緝令吧？','我現在知道狗為什麼對我叫了。','你對我的臉做了什麼，它也是第一次當臉。'],
  meme:['……我竟然看得出來這是我。','你畫的不是我的臉，是我的精神狀態。','這張圖不要外流，我會紅。','我不理解，但我大受震撼。','你有沒有興趣跟我一起經營社群？','我看著它，它也看著我，我先移開了視線。'],
  ok:['嗯……遠遠看的話，是我。','可以，我瞇著眼睛看就可以。','有八分像我表哥。','不錯啊，至少方向是人類。','你有抓到我「還行」的感覺。','七十分。剩下三十分是我的問題。'],
};
// 針對畫面實際內容的吐槽（由 analysis 觸發）
export const NOTES = [
  { t:a=>!a.eyeL&&!a.eyeR&&a.ink>.01, s:['我的眼睛是決定不看這個世界了嗎？','沒有眼睛也好，省得我看到這張畫。'] },
  { t:a=>a.eyeL!==a.eyeR, s:['我只有一隻眼睛？是在跟我眨眼嗎？','另一隻眼睛是去上廁所了嗎？'] },
  { t:a=>!a.mouth&&a.ink>.01, s:['沒有嘴巴，是希望我不要講話的意思嗎？','嘴巴省略了，我懂，這是客訴預防。'] },
  { t:a=>!a.nose&&a.comp>50, s:['沒有鼻子，那我現在是用什麼在嘆氣？','鼻子不見了，過敏也跟著好了。'] },
  { t:a=>a.hairRatio>1.6&&a.refHair<.3, s:['頭髮！你給了我頭髮！……我們還會再見面的，頭髮。','這個髮量，我願意用十年壽命換。'] },
  { t:a=>a.hairRatio<.35&&a.refHair>.3, s:['我的頭髮呢？你是有看到我的未來嗎？','原來我禿了是這個樣子，謝謝預告。'] },
  { t:a=>a.eyeRatio>1.7, s:['這個眼睛的大小，晚上可以當路燈。','眼睛這麼大，我是不是快被車撞了？'] },
  { t:a=>a.sym<.35&&a.comp>40, s:['左臉跟右臉看起來沒有很熟。','我的五官好像在開分手會議。'] },
  { t:a=>a.strokes<=8&&a.ink>.004, s:[ '你總共畫了不到十筆，我有在數。'] },
  { t:a=>a.strokes>140, s:['你畫了一百多筆，我的臉有這麼多資訊嗎？'] },
  { t:a=>a.colors>=7, s:['顏色好多，我是不是對什麼過敏了？'] },
  { t:a=>a.skinOff&&a.cover>.14, s:['我的臉色……我需要去看醫生嗎？','這個膚色在我們家族裡沒有人有。'] },
];

// ---------- 稱號 ----------
// t(s,r)：s 為存檔統計，r 為本次結果（可能為 null）
export const TITLES = [
  { id:'soul', name:'靈魂繪師', desc:'靈魂度達 90 以上', t:(s,r)=>r&&r.soul>=90 },
  { id:'eye', name:'人體觀察家', desc:'連續 5 張高相似度', t:s=>s.simStreak>=5 },
  { id:'clinic', name:'醫美聖手', desc:'美化後獲得 10 次高額小費', t:s=>s.prettyTips>=10 },
  { id:'hell', name:'陰間畫師', desc:'連續 5 位客人氣到離開', t:s=>s.angryStreak>=5 },
  { id:'mind', name:'精神污染', desc:'讓客人驚恐到說不出話', t:(s,r)=>r&&r.cat==='ugly'&&r.soul>=75 },
  { id:'fish', name:'畢卡魚', desc:'五官錯位卻獲得好評', t:(s,r)=>r&&r.sym<.45&&r.comp>=45&&r.sat>=75 },
  { id:'fraud', name:'顏值詐欺師', desc:'過度美化作品累積 20 張', t:s=>s.pretty>=20 },
  { id:'last', name:'最後一秒的神', desc:'剩 1 秒內交稿且獲得好評', t:(s,r)=>r&&r.secLeft!==null&&r.secLeft<=1.2&&!r.timeup&&r.sat>=70 },
  { id:'egg', name:'極簡主義大師', desc:'10 筆內獲得好評', t:(s,r)=>r&&r.strokes>0&&r.strokes<=10&&r.sat>=70 },
  { id:'alien', name:'外星生物學家', desc:'連續 3 張不像人類的比例', t:s=>s.oddStreak>=3 },
  { id:'abstract', name:'抽象派巨匠', desc:'完全不像，卻高價成交', t:(s,r)=>r&&r.sim<30&&r.sat>=85 },
  { id:'troll', name:'奧客剋星', desc:'讓 3 位奧客滿意', t:s=>s.trollWin>=3 },
  { id:'truth', name:'殘酷的真相', desc:'相似度 80 以上但客人生氣', t:(s,r)=>r&&r.sim>=80&&r.sat<35 },
  { id:'emperor', name:'國王的新畫', desc:'交出一張白紙', t:(s,r)=>r&&r.cat==='blank' },
  { id:'viral', name:'迷因之父', desc:'搞笑網紅滿意度 90 以上', t:(s,r)=>r&&r.persona==='influencer'&&r.sat>=90 },
  { id:'first', name:'正式開張', desc:'完成第一天營業', t:s=>s.days>=1 },
  { id:'feud', name:'一笑泯恩仇', desc:'讓記仇的回頭客滿意', t:(s,r)=>r&&r.feud },
  { id:'rent', name:'廣場釘子戶', desc:'連續撐過 5 天攤位費', t:s=>s.bestDay>=5 },
  { id:'fruit', name:'靜物殺手', desc:'畫過全部 5 種非人類', t:s=>Object.keys(s.things||{}).length>=5 },
  { id:'tele', name:'傳聲筒', desc:'接龍單局拿到 7 分以上', t:s=>s.relayBest>=7 },
  { id:'plein', name:'路邊寫生家', desc:'完成 3 張照片寫生', t:s=>s.photos>=3 },
  { id:'hundred', name:'被我傷害過的人', desc:'累積畫完 30 位客人', t:s=>s.count>=30 },
];

export const LEVELS = [
  [0,'公園路邊攤'],[400,'觀光區畫攤'],[1200,'文青咖啡廳駐店繪師'],[2800,'個人繪畫工作室'],
  [5200,'小有名氣的畫家'],[9000,'城市藝術名人'],[15000,'國際藝術博覽會常客'],[25000,'世界級靈魂繪師'],
];

export const MODES = {
  shop:{ name:'開始營業', time:60, n:5, pay:1 },
  practice:{ name:'速寫練習', time:120, n:1, pay:0 },
  quick:{ name:'街頭快畫', time:30, n:5, pay:.8 },
  soul:{ name:'靈魂速寫', time:15, n:5, pay:.7 },
  free:{ name:'自由畫室', time:0, n:1, pay:0 },
  topic:{ name:'抽題練習', time:90, n:1, pay:0 },
  photo:{ name:'照片寫生', time:300, n:1, pay:0 },
  relay:{ name:'傳話接龍', time:40, n:1, pay:0 },
};
// ---------- 攤位費與道具 ----------
export const rent=d=>220+(d-1)*120;
export const PERKS=[
  {id:'sand',n:'特大沙漏',d:'每位客人多 10 秒',c:140},{id:'candy',n:'薄荷糖',d:'每天多 1 格招牌',c:160},{id:'eye',n:'讀心放大鏡',d:'客人坐下就看得到性格',c:220},{id:'luck',n:'招財貓',d:'小費多三成',c:200},
  {id:'fish',n:'小魚乾',d:'貓不再踩你的畫，還會帶來 40 元',c:120},{id:'clip',n:'強力夾',d:'起風時畫紙不會晃',c:90},{id:'lamp',n:'備用提燈',d:'停電時照得更亮更大',c:90},{id:'frame',n:'高級畫框',d:'每張畫滿意度加 6',c:240},{id:'duck',n:'黃色小鴨',d:'每天替你擋掉第一個負評',c:180},
];
// ---------- 突發狀況 ----------
export const TWISTS={
  cat:{n:'貓走過來了',d:'點牠可以趕走',s:4.6},wind:{n:'起風了',d:'畫紙會晃',s:9},dark:{n:'停電了',d:'筆尖附近才看得見',s:10},
  news:{n:'客人看起報紙',d:'靠記憶畫吧',s:999},change:{n:'客人改變主意',d:'委託換了',s:.1},mono:{n:'顏料打翻了',d:'暫時只剩一種顏色',s:14},
};
// ---------- 邊畫邊反應（t 收到即時分析與上一次分析） ----------
export const LIVE=[
  {id:'big',t:a=>a.eyeRatio>1.75,s:['我的眼睛有這麼……有神嗎？','那個圓圓的大東西，該不會是眼睛？'],e:'shock'},
  {id:'one',t:a=>a.eyeL!==a.eyeR&&a.strokes>3,s:['還有一隻眼睛，對吧？你記得吧？','目前是一隻眼睛，我就先不緊張。'],e:'awkward'},
  {id:'skin',t:a=>a.skinOff&&a.cover>.14,s:['等等，那個顏色是要畫我的臉嗎？','我今天氣色有那麼糟？'],e:'shock'},
  {id:'hair',t:a=>a.hairRatio>1.7&&a.refHair<.3,s:['那是頭髮嗎？是我的嗎？不要停！'],e:'love'},
  {id:'bald',t:a=>a.comp>62&&a.hairRatio<.3&&a.refHair>.3,s:['我頭上……是不是還沒畫完？'],e:'awkward'},
  {id:'mess',t:a=>a.dbg&&a.dbg.clutter>.30,s:['臉上那些線是什麼？你說清楚。','那是皺紋，還是你在試筆？'],e:'angry'},
  {id:'like',t:a=>a.sim>58,s:['咦，好像……有點像我了。','我開始有點害怕你。'],e:'doubt'},
  {id:'odd',t:a=>a.soul>66&&a.comp>40,s:['那個是我，還是門把？','你有在看我嗎？你在看哪裡？'],e:'shock'},
  {id:'blush',t:a=>a.blush,s:['是腮紅！我喜歡這個方向。'],e:'happy'},
  {id:'sym',t:a=>a.sym<.3&&a.comp>50,s:['左右兩邊，是同一個人嗎？'],e:'doubt'},
];
export const BACK={mad:['又是我。上次那張我掛在門口，小偷都不敢來。','我是來討回我的臉的。再給你一次機會。','上次你畫的，我媽到現在還沒跟我說話。','我把上次那張帶去警局，他們問我是不是要報案。'],ok:['我又來了。上次那張還行，今天認真點。','我剛好路過。真的是剛好。'],good:['我回來了！上次那張讓我脫單了。','我媽說還要一張，這次要更美。','上次那張我洗了二十份當喜帖。']};

export const PALETTE = ['#2b2230','#6b4a3a','#a86b48','#f0bd94','#ffe0cc','#ffffff','#e23f3f','#ff8a3c','#ffd24a','#5cb85a','#2f9e93','#58a9e0','#3f4fa0','#8c5ac8','#ff8fb0','#9a94a0'];
