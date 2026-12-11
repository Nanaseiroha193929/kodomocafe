/**
 * 千葉市「どこでもこどもカフェ」掲載データ (data.js)
 * 
 * 添付資料をベースにした確認用サンプルデータです。店舗情報・主催者情報・数値・連絡先は公開前に必ず一次資料と照合してください。
 * Googleスプレッドシート/GAS連携時は、gasApiUrl または URLパラメータ（?api=...）から最新データを動的に取得します。
 */

// Google Apps Script (GAS) Web API のURL（設定するとスプレッドシートと双方向同期されます）
const gasApiUrl = "const gasApiUrl = "https://script.google.com/macros/s/AKfycbz67-5m_Ba5Tl2-_sGEqr7fuRfh3IKEOPhfZVmWX2WQxRUT9FL1qpTRadj7BfGNGKa-xQ/exec";";

// GAS側で Script Properties の WRITE_TOKEN を設定した場合に同じ値を指定（公開サイトでは秘密情報として扱えません）。
const GAS_WRITE_TOKEN = "";

// カフェ データベース一覧
const CAFE_DATABASE = [
  {
    id: "hidamari",
    name: "ひだまり",
    ward: "中央区",
    tagline: "「おかえり」と「やってみたい」が\nここにある。",
    intro: "学校でも家庭でもない、もうひとつの居場所。遊んだり、おしゃべりしたり、何もしないでのんびりしたり。子どもたちのペースで過ごせる、地域の小さなカフェです。",
    shortDescription: "いつものまちにある、ほっとひと息つける居場所。安心できる大人と一緒に、自分らしい時間を過ごせます。",
    visualCaption: "みんなの「好き」が集まる場所",
    tags: ["だれでも歓迎", "参加無料", "ふらっと立ち寄れる", "地域の見守り"],
    schedule: "毎週 月〜金 13:00〜17:00（祝日を除く）",
    address: "千葉市中央区仁戸名町543-5 松ヶ丘町七区睦会町内会館",
    price: "無料（高校生以下無料 / おやつあり）",
    guardian: "未就学児は保護者同伴 / 小学生以上はお子様単独OK",
    capacity: "20人",
    ageTarget: "幅広い年齢のこども（乳幼児〜中高生）",
    accessDetail: "松ヶ丘町七区睦会町内会館で開催しています。初めての方は事前に開催状況をご確認ください。",
    monthlyVisitors: 86,
    ageGroups: [["未就学", 18], ["小学生", 52], ["中高生", 22], ["その他", 8]],
    gender: [52, 48],
    moods: ["のんびり", "あたたかい", "初めてでも安心", "自由に過ごせる"],
    facilities: [
      ["🧸", "キッズスペース", true],
      ["📚", "本・絵本", true],
      ["🎨", "工作・お絵描き", true],
      ["📶", "フリーWi-Fi", true],
      ["🚲", "駐輪スペース", true],
      ["🅿️", "駐車場（2台）", true]
    ],
    hero1: "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1000&q=85",
    hero2: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=85",
    hero3: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=700&q=85",
    hostPhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=85",
    hostName: "高橋 陽子（ひだまりスタッフ代表）",
    hostRole: "地域ボランティア・保育士有資格者",
    hostMessage: "子どもたちが「今日はここに行こう」と思える、安心できる場所でありたいと思っています。お話ししたい日も、静かに過ごしたい日も、その子らしい時間を大切にしています。保護者の方もお茶を飲みに気軽にいらしてくださいね。",
    hostHistory: "千葉市内の保育所で勤務後、地域のボランティア仲間とともに立ち上げ。季節の交流会や遊び・学びの見守り活動を継続しています。",
    news: [
      ["2026.10.25", "イベント", "【11/15開催】秋の収穫祭＆みんなで作るスイートポテト体験！", "地元の畑で採れたサツマイモを使って、みんなでおいしいおやつを作ります。アレルギー対応もお気軽にご相談ください。"],
      ["2026.10.12", "活動記録", "ハロウィン工作教室を開催！お菓子バッグを作ったよ", "色とりどりの素材を使って個性あふれる作品が完成しました。学生ボランティアのお兄さんお姉さんも参加してくれました。"],
      ["2026.09.28", "お知らせ", "見学・お問い合わせについて", "見学をご希望の方は、フォームまたはお電話にて事前に主催者までご連絡ください。"]
    ],
    activities: [
      ["01", "好きな遊びを見つけよう", "ボードゲームやカードゲーム、絵本読書など。その日の気分で自由に選んで過ごせます。", "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80"],
      ["02", "つくる・ためす・表現する", "折り紙や廃材工作など、身近な材料で気軽にものづくり。完成した作品はお土産に持ち帰れます。", "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80"],
      ["03", "おしゃべり・ほっとひと息", "手作りおやつを食べながらスタッフやお友達とおしゃべり。何もしないでゆっくり過ごすのも大歓迎です。", "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80"]
    ],
    videoUrl: "",
    videoCaption: "いつものカフェの温かい日常風景を動画でご紹介します。",
    officialUrl: "https://www.city.chiba.jp/kodomomirai/kodomomirai/kikaku/cafe.html",
    lineUrl: "https://line.me/",
    phone: "",
    email: ""
  },
  {
    id: "hanazono-tomo",
    name: "花園みんなのカフェTOMO",
    ward: "花見川区",
    tagline: "ちがう世代が出会う、\nまちのリビング。",
    intro: "お茶を飲むように、気軽に立ち寄れる地域の居場所。子どもも大人も、それぞれのペースで一緒に過ごせるあたたかな空間です。",
    shortDescription: "地域の人とつながりながら、ゆったり過ごせるみんなの居場所です。",
    visualCaption: "世代をこえて、つながる時間",
    tags: ["多世代交流", "地域の居場所", "参加無料", "おしゃべり歓迎"],
    schedule: "毎週火曜 12:00〜17:00 / 第1土曜 11:00〜14:00 / 偶数月第3土曜 11:00〜14:00",
    address: "千葉市花見川区花園2-14-4 1F オープンルームTOMO",
    price: "無料（軽食・ドリンク実費あり）",
    guardian: "保護者同伴大歓迎 / 小学生以上はお子様だけの参加もOK",
    capacity: "15人",
    ageTarget: "年齢を問わず（未就学児〜シニアまで）",
    accessDetail: "JR総武線「新検見川駅」北口より徒歩5分。オープンルームTOMOで開催しています。",
    monthlyVisitors: 112,
    ageGroups: [["未就学", 15], ["小学生", 35], ["中高生", 15], ["大人・保護者", 35]],
    gender: [45, 55],
    moods: ["多世代交流", "おしゃべり", "地域密着", "ゆったり"],
    facilities: [
      ["☕", "お茶・軽食スペース", true],
      ["📚", "本・絵本コーナー", true],
      ["🎲", "ボードゲーム・将棋", true],
      ["📶", "フリーWi-Fi", true],
      ["🚲", "駐輪スペース", true],
      ["🅿️", "駐車場（近隣Pあり）", false]
    ],
    hero1: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85",
    hero2: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=700&q=85",
    hero3: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=700&q=85",
    hostPhoto: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=85",
    hostName: "山本 健一（TOMO運営スタッフ）",
    hostRole: "地域ボランティア連絡会幹事",
    hostMessage: "ここに来ると誰かがいて、自然と会話が生まれる。そんな、まちのリビングのような場所を地域のみんなで育てています。お仕事帰りの合流もお待ちしています。",
    hostHistory: "元教員。地域交流イベントや放課後の子どもの居場所づくり、シニアと子どもの多世代交流活動を長年手がけています。",
    news: [
      ["2026.10.20", "イベント", "【夜カフェ企画】親子で楽しむキャンドルナイト＆アコースティック演奏会", "夕食後のひとときに温かいハーブティーと音楽を。事前申込受付中です。"],
      ["2026.10.05", "活動記録", "みんなでテーブルを囲んで手作りおにぎり会", "世代をこえて、ゆっくりおしゃべりを楽しみました。"],
      ["2026.09.22", "お知らせ", "初めての方へ・見学のご案内", "見学・参加については主催者へお気軽にご相談ください。"]
    ],
    activities: [
      ["01", "おしゃべりタイム", "お茶を片手に、学校のことや地域のことなど、気軽なおしゃべりを楽しみます。", "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80"],
      ["02", "みんなで遊ぼう", "世代をこえてボードゲームやオセロ・将棋。初めてのお子様でも自然と輪に入れます。", "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80"],
      ["03", "季節の小さなイベント", "季節に合わせた工作やクッキング企画を開催。参加できるものから気軽にご参加ください。", "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80"]
    ],
    videoUrl: "",
    videoCaption: "カフェの日常やイベントの様子を紹介します。",
    officialUrl: "https://www.city.chiba.jp/kodomomirai/kodomomirai/kikaku/cafe.html",
    lineUrl: "https://line.me/",
    phone: "",
    email: ""
  },
  {
    id: "catch",
    name: "こども広場「キャッチ」",
    ward: "緑区",
    tagline: "遊んで、笑って、\nまた明日。",
    intro: "子どもたちが安心して集まり、遊びや交流を楽しめる地域の居場所。ひとりで来ても、友だちと来ても大丈夫です。",
    shortDescription: "おゆみ野ふれあい館で開かれる、子どもたちのための元気な広場です。",
    visualCaption: "遊びの中から、友だちができる",
    tags: ["土曜日開催", "外遊び＆工作", "地域の見守り", "参加無料"],
    schedule: "毎週土曜日 14:00〜16:00",
    address: "千葉市緑区おゆみ野中央8-2 おゆみ野ふれあい館",
    price: "無料",
    guardian: "屋外活動時は保護者同伴推奨 / 館内は小学生以上単独OK",
    capacity: "20人",
    ageTarget: "こども（未就学児〜中学生）",
    accessDetail: "京成千原線「おゆみ野駅」徒歩10分。おゆみ野ふれあい館で開催しています。",
    monthlyVisitors: 74,
    ageGroups: [["未就学", 20], ["小学生", 60], ["中高生", 15], ["その他", 5]],
    gender: [50, 50],
    moods: ["にぎやか", "遊び中心", "友だちづくり", "自然体験"],
    facilities: [
      ["🧸", "キッズスペース", true],
      ["🎲", "ボードゲーム", true],
      ["🎨", "木工・工作", true],
      ["📶", "フリーWi-Fi", true],
      ["🚲", "駐輪スペース", true],
      ["🅿️", "専用駐車場（8台）", true]
    ],
    hero1: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=85",
    hero2: "https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&w=700&q=85",
    hero3: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=700&q=85",
    hostPhoto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85",
    hostName: "小林 誠司（キャッチ運営スタッフ）",
    hostRole: "地域ボランティア・自然体験活動指導者",
    hostMessage: "子どもたちが思いきり遊び、自分の好きなことを見つけられる時間を大切にしています。ゲームから少し離れて、土や木に触れたり工作を楽しんだり、気軽に遊びに来てくださいね。",
    hostHistory: "地域の子ども向け自然観察会、遊びの場づくり、季節のキャンプや工作イベント運営などを20年間行っています。",
    news: [
      ["2026.10.18", "イベント", "【天体観測会】秋の夜空を見上げよう！望遠鏡で月と星を観察", "専門の天文ボランティアをお招きして、ふれあい館の広場から星空を観察します。"],
      ["2026.10.04", "活動記録", "秋のどんぐりアートと工作を楽しみました", "公園で拾った木の実を使ってオリジナル写真立てを作りました。"],
      ["2026.09.20", "お知らせ", "見学について", "初めての方も大歓迎です。汚れても良い服装でお気軽にお立ち寄りください。"]
    ],
    activities: [
      ["01", "みんなでゲーム＆外遊び", "ボードゲームや広場でのボール遊びなど、みんなで楽しめる遊びを用意しています。", "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=900&q=80"],
      ["02", "季節の工作・自然体験", "身近な材料や木の実を使って自由に作ってみよう。スタッフやボランティアがお手伝いします。", "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80"],
      ["03", "自由に過ごす時間", "おしゃべりしたり、読書をしたり、宿題をしたり。自分のお気に入りの過ごし方を見つけてください。", "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80"]
    ],
    videoUrl: "",
    videoCaption: "活動の元気な様子を動画でご紹介します。",
    officialUrl: "https://www.city.chiba.jp/kodomomirai/kodomomirai/kikaku/cafe.html",
    lineUrl: "https://line.me/",
    phone: "",
    email: ""
  }
];
