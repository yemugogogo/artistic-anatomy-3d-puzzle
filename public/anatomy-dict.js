// 藝用解剖中英對照字典與分組規則（對應 body.glb 內 80 種骨骼與 190 種肌肉網格）

export const ARTISTIC_GROUPS = [
  // ==================== 🦴 骨骼系統（13 核心藝用區塊）====================
  {
    id: 'bone_skull',
    type: 'bone',
    name: '頭顱骨',
    en: 'Skull (Cranium & Mandible)',
    region: '頭部',
    cameraHint: { az: 0.35, el: 0.15, y: 0.72, dist: 0.9 },
    landmark: '額結節、眉弓、顴骨弓、下頷角（腮幫轉折）是畫頭像體塊與光影轉折的核心骨點。',
    desc: '包含額骨、頂骨、枕骨、顳骨、顴骨、上頷骨與唯一可活動的下頷骨，決定頭部球體與五官深度。',
    match: ['frontal bone', 'parietal bone', 'temporal bone', 'occipital bone', 'zygomatic bone', 'maxilla', 'mandible', 'nasal bone', 'nasal cartilages', 'sphenoid', 'ethmoid', 'vomer', 'lacrimal', 'palatine', 'hyoid', 'concha', 'alar cartilage', 'incisor', 'canine tooth', 'premolar', 'molar', 'malleus', 'incus', 'stapes', 'thyroid cartilage', 'cricoid', 'arytenoid', 'corniculate']
  },
  {
    id: 'bone_cervical',
    type: 'bone',
    name: '頸椎（C1–C7）',
    en: 'Cervical Vertebrae',
    region: '頸部',
    cameraHint: { az: 2.6, el: 0.12, y: 0.52, dist: 1.0 },
    landmark: '低頭時後頸最凸出的點是「第 7 頸椎棘突（隆椎）」，為藝用背頸分界的關鍵定位骨點。',
    desc: '由 7 節頸椎（含寰椎、樞椎）構成，呈微向前凸的弧度，決定頭部傾仰與旋轉。',
    match: ['cervical vertebrae', 'atlas', 'axis']
  },
  {
    id: 'bone_thoracic_lumbar',
    type: 'bone',
    name: '胸椎、腰椎與薦骨',
    en: 'Thoracic, Lumbar & Sacrum',
    region: '軀幹中軸',
    cameraHint: { az: 2.55, el: 0.08, y: 0.18, dist: 1.5 },
    landmark: '胸椎向後凸、腰椎向前凸，構成動態線的核心 S 型曲線；薦骨呈倒三角形構成臀上平面。',
    desc: '12 節胸椎連接肋骨，5 節粗壯腰椎承載上半身重量，最下方與薦骨、尾骨相連。',
    match: ['thoracic vertebrae', 'lumbar vertebrae', 'sacrum', 'coccyx']
  },
  {
    id: 'bone_sternum',
    type: 'bone',
    name: '胸骨',
    en: 'Sternum (Manubrium, Body, Xiphoid)',
    region: '前胸中線',
    cameraHint: { az: 0.15, el: 0.12, y: 0.34, dist: 1.1 },
    landmark: '胸骨柄上緣的「頸靜脈切跡（鎖骨窩）」是正面人體定中線、定肩高的第一個必抓骨點！',
    desc: '由胸骨柄、胸骨體與劍突三段組成，直貼皮下無肌肉覆蓋，在左右胸大肌之間形成胸骨溝。',
    match: ['sternum', 'xiphoid process']
  },
  {
    id: 'bone_ribcage',
    type: 'bone',
    name: '肋骨與肋軟骨（12 對）',
    en: 'Rib Cage & Costal Cartilages',
    region: '胸廓',
    cameraHint: { az: 0.45, el: 0.12, y: 0.28, dist: 1.35 },
    landmark: '第 7–10 肋軟骨匯合形成的「肋弓（倒 V 胸廓下緣）」在吸氣、挺胸或側彎時非常清晰。',
    desc: '12 對肋骨（7 真肋、3 假肋、2 浮肋）圍成上窄下寬的卵形胸腔體塊，保護心肺。',
    match: ['rib cage', 'second rib', 'eleventh rib', 'twelfth rib', 'costal cartilage']
  },
  {
    id: 'bone_clavicle',
    type: 'bone',
    name: '鎖骨',
    en: 'Clavicle',
    region: '肩帶前側',
    cameraHint: { az: 0.2, el: 0.22, y: 0.44, dist: 1.1 },
    landmark: '從胸骨柄延伸至肩峰的「S 型衣架」，會隨舉手動作大幅上揚，是頸肩轉折的核心線條。',
    desc: '全程位於皮下，將手臂重量傳遞至軀幹中軸，決定雙肩寬度與斜度。',
    match: ['clavicle']
  },
  {
    id: 'bone_scapula',
    type: 'bone',
    name: '肩胛骨',
    en: 'Scapula',
    region: '上背',
    cameraHint: { az: 2.8, el: 0.12, y: 0.36, dist: 1.2 },
    landmark: '背面的「肩胛岡」、「內側緣」與「下角」會隨手臂舉起向外滑動旋轉，決定整個背部的體塊變化！',
    desc: '貼附於第 2–7 肋骨後方的倒三角形扁骨，外側肩峰與鎖骨相接，關節盂承接肱骨頭。',
    match: ['scapula']
  },
  {
    id: 'bone_pelvis',
    type: 'bone',
    name: '骨盆（髖骨）',
    en: 'Pelvis / Hip Bone',
    region: '骨盆',
    cameraHint: { az: 0.3, el: 0.12, y: -0.02, dist: 1.25 },
    landmark: '前方的「髂前上棘（ASIS）」與後方的「髂後上棘（腰窩）」是決定骨盆傾斜角與站姿重心的黃金四點。',
    desc: '由左右髖骨（腸骨、坐骨、恥骨融合）組成盆狀體塊，承接軀幹重量並連接下肢股骨。',
    match: ['hip bone']
  },
  {
    id: 'bone_humerus',
    type: 'bone',
    name: '肱骨',
    en: 'Humerus',
    region: '上臂',
    cameraHint: { az: 0.55, el: 0.08, y: 0.24, dist: 1.4 },
    landmark: '手肘內側凸出的「內上髁」與外側「外上髁」決定肘關節寬度，也是前臂屈伸肌群的起點。',
    desc: '上臂唯一長骨，上端球狀肱骨頭構成肩關節，骨幹承載三角肌、胸大肌與肱二/三頭肌。',
    match: ['humerus']
  },
  {
    id: 'bone_forearm',
    type: 'bone',
    name: '橈骨與尺骨',
    en: 'Radius & Ulna',
    region: '前臂',
    cameraHint: { az: 0.4, el: 0.05, y: 0.0, dist: 1.45 },
    landmark: '手肘尖端是「尺骨鷹嘴突」，沿小指側直達手腕「尺骨莖突」構成皮下清晰可見的尺骨溝！',
    desc: '拇指側為橈骨、小指側為尺骨；翻轉手掌時橈骨會交叉繞過尺骨，造成前臂肌肉走向扭轉。',
    match: ['radius', 'ulna']
  },
  {
    id: 'bone_hand',
    type: 'bone',
    name: '手骨（腕 / 掌 / 指骨）',
    en: 'Hand Bones',
    region: '手部',
    cameraHint: { az: 0.35, el: 0.05, y: -0.22, dist: 1.4 },
    landmark: '握拳時突出的「掌指關節（指節山峰）」呈扇形弧線排列，以中指關節為最高點。',
    desc: '由 8 塊腕骨、5 根掌骨與 14 節指骨構成，精密的小骨結構賦予手指高度靈活性。',
    match: ['carpal', 'metacarpal', 'scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate', 'sesamoid', 'phalanx']
  },
  {
    id: 'bone_femur',
    type: 'bone',
    name: '股骨與髕骨（膝蓋骨）',
    en: 'Femur & Patella',
    region: '大腿與膝',
    cameraHint: { az: 0.35, el: 0.05, y: -0.28, dist: 1.5 },
    landmark: '臀部外側可摸到「股骨大轉子」（站姿最寬點）；前方「髕骨」是膝蓋造型與受力支撐的核心。',
    desc: '人體最長最堅硬的長骨，骨幹由外向內斜指膝蓋以維持雙足直立平衡。',
    match: ['femur', 'patella']
  },
  {
    id: 'bone_shin',
    type: 'bone',
    name: '脛骨與腓骨',
    en: 'Tibia & Fibula',
    region: '小腿',
    cameraHint: { az: 0.35, el: 0.02, y: -0.62, dist: 1.5 },
    landmark: '小腿前側「脛骨前嵴」直貼皮下；腳踝「內踝（脛骨）高、外踝（腓骨）低」是藝用必背口訣！',
    desc: '內側粗大的脛骨承受全身重量，外側細長的腓骨頭位於膝外下方，穩定腳踝並提供肌肉附著。',
    match: ['tibia', 'fibula']
  },
  {
    id: 'bone_foot',
    type: 'bone',
    name: '足骨（跗 / 蹠 / 趾骨）',
    en: 'Foot Bones',
    region: '足部',
    cameraHint: { az: 0.55, el: 0.12, y: -0.82, dist: 1.2 },
    landmark: '內側高拱的「內側足弓」與後方突出的「跟骨（腳跟）」構成穩定的楔形足部體積。',
    desc: '包含跟骨、距骨、舟骨、骰骨、楔骨、蹠骨與趾骨，形成三點承重拱橋結構。',
    match: ['calcaneus', 'talus', 'navicular', 'cuboid', 'cuneiform', 'metatarsal']
  },

  // ==================== 💪 肌肉系統（17 核心藝用肌群）====================
  {
    id: 'mus_scm',
    type: 'muscle',
    name: '胸鎖乳突肌',
    en: 'Sternocleidomastoid',
    region: '頸部',
    cameraHint: { az: 0.4, el: 0.15, y: 0.56, dist: 0.95 },
    landmark: '轉頭時從耳後乳突斜向鎖骨窩拉出明顯的「V 字型」條索，是畫頸部動態的第一條線！',
    desc: '起自胸骨柄與鎖骨內側，止於顳骨乳突，決定頸部前側與側面的分界。',
    match: ['sternocleidomastoid']
  },
  {
    id: 'mus_trapezius',
    type: 'muscle',
    name: '斜方肌',
    en: 'Trapezius',
    region: '頸背',
    cameraHint: { az: 2.8, el: 0.15, y: 0.42, dist: 1.25 },
    landmark: '正面決定「頸肩斜坡」厚度，背面呈現覆蓋上背的大菱形（風箏形），上束與胸鎖乳突肌夾出鎖骨上窩。',
    desc: '起自枕骨與頸胸椎棘突，止於鎖骨外側、肩峰與肩胛岡，負責聳肩與後縮肩胛骨。',
    match: ['trapezius']
  },
  {
    id: 'mus_deltoid',
    type: 'muscle',
    name: '三角肌',
    en: 'Deltoid',
    region: '肩膀',
    cameraHint: { az: 0.75, el: 0.12, y: 0.36, dist: 1.2 },
    landmark: '像倒三角護肩般包覆肩頭，下端尖角楔入肱二頭肌與肱三頭肌之間！',
    desc: '分前、中、後三束，起自鎖骨外側與肩胛岡，止於肱骨三角肌粗隆，決定肩部飽滿造型。',
    match: ['deltoid']
  },
  {
    id: 'mus_pectoralis',
    type: 'muscle',
    name: '胸大肌（含胸小肌）',
    en: 'Pectoralis Major & Minor',
    region: '前胸',
    cameraHint: { az: 0.25, el: 0.12, y: 0.34, dist: 1.25 },
    landmark: '扇形肌纖維向外扭轉穿入腋下附著於肱骨；與三角肌前束之間有一條明顯的「三角胸肌溝」。',
    desc: '覆蓋前胸肋骨的主要表層大肌，上臂舉高時其下緣會拉長成筆直斜線。',
    match: ['pectoralis']
  },
  {
    id: 'mus_serratus',
    type: 'muscle',
    name: '前鋸肌',
    en: 'Serratus Anterior',
    region: '胸廓側壁',
    cameraHint: { az: 0.95, el: 0.1, y: 0.25, dist: 1.25 },
    landmark: '位於胸廓側壁，像「交錯的手指（子彈肌）」與腹外斜肌呈齒狀咬合，舉手時極為明顯。',
    desc: '起自第 1–9 肋骨外側，向後繞至肩胛骨內側緣，負責穩定並前引肩胛骨。',
    match: ['serratus anterior']
  },
  {
    id: 'mus_rectus_abdominis',
    type: 'muscle',
    name: '腹直肌',
    en: 'Rectus Abdominis',
    region: '前腹',
    cameraHint: { az: 0.15, el: 0.08, y: 0.12, dist: 1.3 },
    landmark: '上寬下窄，三道橫向腱劃切出 6–8 塊肌腹，肚臍下方長段收斂指向恥骨聯合。',
    desc: '起自第 5–7 肋軟骨與劍突，止於恥骨，構成腹部正面的平整體塊與動態中線。',
    match: ['rectus abdominis', 'linea alba', 'pyramidalis']
  },
  {
    id: 'mus_obliques',
    type: 'muscle',
    name: '腹外斜肌（含腹內斜/腹橫肌）',
    en: 'Abdominal External Oblique',
    region: '腰側',
    cameraHint: { az: 0.65, el: 0.08, y: 0.10, dist: 1.3 },
    landmark: '在骨盆髂嵴上方形成厚實的「側腰肉墊」，下緣界定出經典的「人魚線（腹股溝韌帶上方）」。',
    desc: '覆蓋側腹，上方與前鋸肌齒狀交錯，下方附著於髂嵴形成腰部轉折面。',
    match: ['external oblique', 'internal oblique', 'transverse abdominal']
  },
  {
    id: 'mus_latissimus',
    type: 'muscle',
    name: '背闊肌與大圓肌',
    en: 'Latissimus Dorsi & Teres Major',
    region: '中下背',
    cameraHint: { az: 2.65, el: 0.1, y: 0.24, dist: 1.35 },
    landmark: '與大圓肌共同構成「腋後壁」，撐起背面標誌性的倒三角形寬度；下背腰部則轉為扁平菱形筋膜。',
    desc: '背部面積最大的扁平肌，從下背脊椎與髂嵴向上外扭轉繞至肱骨前側。',
    match: ['latissimus dorsi', 'teres major', 'teres minor', 'infraspinatus', 'supraspinatus', 'rhomboid']
  },
  {
    id: 'mus_erector',
    type: 'muscle',
    name: '豎脊肌（下背核心肌群）',
    en: 'Erector Spinae',
    region: '下背脊柱兩側',
    cameraHint: { az: 3.0, el: 0.08, y: 0.14, dist: 1.35 },
    landmark: '在腰椎兩側隆起如兩根圓柱，中間夾出深邃的「背正中溝（脊椎溝）」。',
    desc: '由髂肋肌、最長肌與棘肌組成，貫穿整個背部脊柱兩側，維持人體直立。',
    match: ['iliocostalis', 'longissimus', 'spinalis', 'multifidus', 'semispinalis', 'rotatores', 'interspinales', 'quadratus lumborum']
  },
  {
    id: 'mus_biceps',
    type: 'muscle',
    name: '肱二頭肌與肱肌',
    en: 'Biceps Brachii & Brachialis',
    region: '上臂前側',
    cameraHint: { az: 0.55, el: 0.08, y: 0.24, dist: 1.35 },
    landmark: '肱二頭肌位於前側，底下的「肱肌」在手肘外側像枕頭般凸出，撐起上臂側面的厚度！',
    desc: '屈肘與旋後前臂的主力，向下以二頭肌腱膜跨過肘窩附著於橈骨。',
    match: ['biceps', 'brachialis', 'coracobrachialis']
  },
  {
    id: 'mus_triceps',
    type: 'muscle',
    name: '肱三頭肌',
    en: 'Triceps Brachii',
    region: '上臂後側',
    cameraHint: { az: 2.5, el: 0.08, y: 0.24, dist: 1.35 },
    landmark: '外側頭高、長頭居中、內側頭低，三頭圍繞一塊扁平的「馬蹄形肌腱」連至尺骨鷹嘴突！',
    desc: '佔上臂體積三分之二，決定手臂側面與背面的主要強壯輪廓。',
    match: ['triceps', 'anconeus']
  },
  {
    id: 'mus_forearm',
    type: 'muscle',
    name: '前臂肌群（肱橈肌 / 屈伸肌）',
    en: 'Brachioradialis & Forearm Muscles',
    region: '前臂',
    cameraHint: { az: 0.45, el: 0.05, y: 0.02, dist: 1.4 },
    landmark: '「肱橈肌」從上臂外側跨過手肘連向拇指側，與上臂形成藝用著名的「鎖鏈交扣」造型！',
    desc: '肌腹集中於近肘端（粗壯），近手腕處全數轉為細長肌腱（纖細）。',
    match: ['brachioradialis', 'flexor carpi', 'extensor carpi', 'extensor digitorum', 'flexor digitorum', 'pronator', 'supinator', 'palmaris', 'pollicis', 'indicis', 'extensor digiti', 'flexor digiti', 'lumbricals', 'interossei', 'opponens', 'abductor digiti']
  },
  {
    id: 'mus_gluteus',
    type: 'muscle',
    name: '臀大肌與臀中肌',
    en: 'Gluteus Maximus & Medius',
    region: '臀部',
    cameraHint: { az: 2.85, el: 0.06, y: -0.06, dist: 1.3 },
    landmark: '「臀中肌」撐起骨盆側上方，「臀大肌」呈蝶翼狀向下外收束並在大轉子處形成側面凹窩！',
    desc: '人體最強壯的伸髖肌群，包覆骨盆後方並連向股骨外側與髂脛束。',
    match: ['gluteus', 'piriformis', 'obturator', 'gemelli', 'quadratus femoris', 'iliacus', 'psoas']
  },
  {
    id: 'mus_quadriceps',
    type: 'muscle',
    name: '股四頭肌',
    en: 'Quadriceps Femoris',
    region: '大腿前側',
    cameraHint: { az: 0.35, el: 0.05, y: -0.28, dist: 1.4 },
    landmark: '「股外側肌」位置高、「股內側肌」位置低（緊貼膝蓋內上方的淚滴形），左右高低錯落是畫大腿的精髓！',
    desc: '由股直肌、股外側肌、股內側肌與股中間肌組成，向下匯合包住髕骨並連至脛骨粗隆。',
    match: ['quadriceps']
  },
  {
    id: 'mus_sartorius_adductors',
    type: 'muscle',
    name: '縫匠肌與內收肌群',
    en: 'Sartorius & Adductors',
    region: '大腿內側',
    cameraHint: { az: 0.2, el: 0.04, y: -0.26, dist: 1.4 },
    landmark: '「縫匠肌」從髂前上棘斜劃過大腿前側連到膝蓋內側，是最長、最優雅的 S 型帶狀分界線！',
    desc: '縫匠肌、股薄肌與長短大內收肌共同填滿大腿內側三角區域，決定大腿內緣柔和斜坡。',
    match: ['sartorius', 'adductor', 'gracilis', 'pectineus']
  },
  {
    id: 'mus_hamstrings',
    type: 'muscle',
    name: '膕旁肌（大腿後側肌群）',
    en: 'Hamstrings (Biceps Femoris / Semitendinosus)',
    region: '大腿後側',
    cameraHint: { az: 2.8, el: 0.05, y: -0.30, dist: 1.4 },
    landmark: '屈膝時在膝蓋後方（膕窩）兩側拉出兩條硬朗的肌腱索（外側股二頭肌腱、內側半腱肌腱）。',
    desc: '起自坐骨結節，分為外側的股二頭肌與內側的半腱肌、半膜肌，負責屈膝與伸髖。',
    match: ['biceps femoris', 'semitendinosus', 'semimembranosus', 'popliteus']
  },
  {
    id: 'mus_calves',
    type: 'muscle',
    name: '腓腸肌與比目魚肌（小腿肚）',
    en: 'Gastrocnemius & Soleus',
    region: '小腿後側',
    cameraHint: { az: 2.75, el: 0.02, y: -0.60, dist: 1.4 },
    landmark: '小腿肚「外側頭高、內側頭低」（與大腿錯落節奏呼應！），下方匯入筆直硬朗的阿基里斯腱。',
    desc: '腓腸肌呈倒心形位於表層，深層比目魚肌自兩側露出，共同撐起小腿肚造型。',
    match: ['gastrocnemius', 'soleus', 'plantaris', 'tibialis posterior', 'flexor hallucis', 'flexor digitorum longus']
  },
  {
    id: 'mus_shin',
    type: 'muscle',
    name: '脛骨前肌與腓骨長短肌',
    en: 'Tibialis Anterior & Peroneus',
    region: '小腿前外側',
    cameraHint: { az: 0.55, el: 0.02, y: -0.60, dist: 1.4 },
    landmark: '緊貼脛骨前嵴外側形成飽滿的外弧線，與內側平直的脛骨形成強烈的剛柔對比！',
    desc: '包含脛骨前肌、伸趾長肌與外側腓骨長短肌，負責勾腳尖與足部外翻。',
    match: ['tibialis anterior', 'peroneus', 'fibularis', 'extensor hallucis', 'extensor digitorum longus']
  }
];

// 細部解剖名詞繁體中文速查表（讓點擊單一細小網格時也能看到精準中文）
const DETAIL_ZH_MAP = {
  'frontal bone': '額骨',
  'parietal bone': '頂骨',
  'temporal bone': '顳骨',
  'occipital bone': '枕骨',
  'zygomatic bone': '顴骨',
  'maxilla': '上頷骨',
  'mandible': '下頷骨',
  'nasal bone': '鼻骨',
  'sphenoid bone': '蝶骨',
  'ethmoid bone': '篩骨',
  'hyoid bone': '舌骨',
  'atlas': '寰椎（第 1 頸椎）',
  'axis': '樞椎（第 2 頸椎）',
  'cervical vertebrae': '頸椎',
  'thoracic vertebrae': '胸椎',
  'lumbar vertebrae': '腰椎',
  'sacrum': '薦骨',
  'coccyx': '尾骨',
  'manubrium of sternum': '胸骨柄',
  'body of sternum': '胸骨體',
  'xiphoid process': '胸骨劍突',
  'rib cage': '肋骨群（胸廓）',
  'second rib': '第 2 肋骨',
  'eleventh rib': '第 11 肋骨（浮肋）',
  'twelfth rib': '第 12 肋骨（浮肋）',
  'clavicle': '鎖骨',
  'scapula': '肩胛骨',
  'hip bone': '髖骨（骨盆）',
  'humerus': '肱骨',
  'radius': '橈骨',
  'ulna': '尺骨',
  'femur': '股骨',
  'patella': '髕骨（膝蓋骨）',
  'tibia': '脛骨',
  'fibula': '腓骨',
  'calcaneus': '跟骨（腳跟）',
  'talus bone': '距骨',
  'sternocleidomastoid': '胸鎖乳突肌',
  'trapezius': '斜方肌',
  'deltoid': '三角肌',
  'pectoralis major': '胸大肌',
  'pectoralis minor': '胸小肌',
  'serratus anterior': '前鋸肌',
  'rectus abdominis': '腹直肌',
  'abdominal external oblique': '腹外斜肌',
  'abdominal internal oblique': '腹內斜肌',
  'transverse abdominal': '腹橫肌',
  'latissimus dorsi': '背闊肌',
  'teres major': '大圓肌',
  'teres minor': '小圓肌',
  'infraspinatus': '棘下肌',
  'supraspinatus': '棘上肌',
  'rhomboid major': '大菱形肌',
  'rhomboid minor': '小菱形肌',
  'biceps': '肱二頭肌',
  'brachialis': '肱肌',
  'triceps': '肱三頭肌',
  'brachioradialis': '肱橈肌',
  'gluteus maximus': '臀大肌',
  'gluteus medius': '臀中肌',
  'gluteus minimus': '臀小肌',
  'quadriceps femoris': '股四頭肌',
  'sartorius': '縫匠肌',
  'gracilis': '股薄肌',
  'adductor magnus': '內收大肌',
  'adductor longus': '內收長肌',
  'biceps femoris': '股二頭肌',
  'semitendinosus': '半腱肌',
  'semimembranosus': '半膜肌',
  'gastrocnemius': '腓腸肌',
  'soleus': '比目魚肌',
  'tibialis anterior': '脛骨前肌',
  'peroneus longus': '腓骨長肌',
  'peroneus brevis': '腓骨短肌',
  'masseter': '咬肌',
  'temporal': '顳肌',
  'frontalis': '額肌',
  'orbicularis oculi': '眼輪匝肌',
  'orbicularis oris': '口輪匝肌',
  'platysma': '頸闊肌',
  'scalene muscles': '斜角肌群',
  'levator scapulae': '提肩胛肌'
};

export function matchArtisticGroup(userData, fallbackName = '') {
  const type = userData?.type === 'muscle' ? 'muscle' : 'bone';
  const raw = `${userData?.name || ''} ${userData?.nameDetail || ''} ${fallbackName}`.toLowerCase();

  for (const g of ARTISTIC_GROUPS) {
    if (g.type !== type) continue;
    for (const kw of g.match) {
      if (raw.includes(kw)) return g;
    }
  }
  return null;
}

export function translateDetailName(rawName = '') {
  const lower = rawName.toLowerCase().trim();
  if (lower.startsWith('costal cartilage of ')) {
    const map = { first: '第 1', second: '第 2', third: '第 3', fourth: '第 4', fifth: '第 5', sixth: '第 6', seventh: '第 7', eighth: '第 8', ninth: '第 9', tenth: '第 10' };
    for (const [en, zh] of Object.entries(map)) {
      if (lower.includes(en)) return `${zh} 肋軟骨`;
    }
    return '肋軟骨';
  }
  for (const [en, zh] of Object.entries(DETAIL_ZH_MAP)) {
    if (lower.includes(en)) return zh;
  }
  return rawName || '細部解剖構造';
}
