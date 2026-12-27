/* ==========================================================================
   UQ vs Monash · 南半球双校终极抉择实验室 — Verified Domain Data (2026–2027)
   ========================================================================== */

window.UQ_MONASH_DATA = {
  defaults: {
    uniA: '昆士兰大学 UQ',
    uniB: '莫纳什大学 Monash',
    cityA: '布里斯班 · St Lucia',
    cityB: '墨尔本 · Clayton / Caulfield'
  },

  stages: [
    { key: 'dossier',   no: '00', name: '硬核情报舱', scored: false },
    { key: 'rational',  no: '01', name: '理性雷达矩阵', scored: true, short: '理性矩阵' },
    { key: 'daylife',   no: '02', name: '双城24h穿越', scored: true, short: '双城体感' },
    { key: 'intuition', no: '03', name: '潜意识测谎仪', scored: true, short: '潜意识' },
    { key: 'roast',     no: '04', name: '劝退毒舌测试', scored: true, short: '痛苦耐受' },
    { key: 'mystic',    no: '05', name: '南十字星玄学', scored: true, short: '赛博玄学' },
    { key: 'random',    no: '06', name: '混沌破局机', scored: true, short: '混沌随机' },
    { key: 'abstract',  no: '07', name: '2032平行宇宙', scored: true, short: '平行宇宙' }
  ],

  /* 4 One-Click Decision Persona Weight Presets (for Stage 01 Criteria c1..c8) */
  personas: [
    {
      id: 'balanced',
      label: '均衡综合视角（默认）',
      desc: '兼顾 QS 排名、就业前景、留学预算与四年生活幸福感',
      weights: [4, 5, 4, 4, 4, 3, 3, 3]
    },
    {
      id: 'returnee',
      label: '回国卷简历 · HR光环党',
      desc: '拉满 QS 排名档位、校友圈密度与大厂选调/网申第一眼辨识度',
      weights: [5, 5, 3, 2, 2, 2, 3, 4]
    },
    {
      id: 'career_au',
      label: '留澳实战 · 实习找工党',
      desc: '高度重视本地产业生态、名企总部密度、生活成本控制与实战资源',
      weights: [3, 5, 5, 4, 3, 3, 3, 5]
    },
    {
      id: 'sunshine',
      label: '阳光反EMO · 生活松弛党',
      desc: '拒绝冬季阴雨内耗，把气候阳光、校园颜值与学业幸福感放在首位',
      weights: [3, 4, 3, 4, 5, 5, 5, 3]
    },
    {
      id: 'budget',
      label: '精算性价比 · 省钱回血党',
      desc: '重点考核房租差价、昆州 50 美分公共交通红利与整体 ROI',
      weights: [4, 4, 4, 5, 4, 3, 4, 3]
    }
  ],

  /* Stage 00: 6 Verified Real-World Head-to-Head Intel Cards */
  intelCards: [
    {
      id: 'qs_rank',
      title: 'QS 2027 全球排名 & 王牌学科底牌',
      cat: 'RANKING & FACULTY',
      a: {
        head: '昆士兰大学 UQ · 澳洲砂岩六校元老',
        val: 'QS 2027 全球 #=40（常年稳居 Top 40–50）',
        desc: '体育科学全球前 2、矿业工程全球前 3、环境/农业/生物科技/心理学/教育全澳顶尖；百年砂岩古典名校底蕴深厚。'
      },
      b: {
        head: '莫纳什大学 Monash · 八大最猛冲榜王',
        val: 'QS 2027 全球 #31（历史新高 · 挺进前35）',
        desc: '药剂与药理学常年全球 #1–#2，商科三皇冠认证、工程、IT数据科学、护理与法学规模庞大，回国网申 Top 35 卡位优势极强。'
      }
    },
    {
      id: 'major_showdown',
      title: '专业对照 · Monash BA (A2000) vs UQ 传媒 major',
      cat: 'MAJOR SHOWDOWN',
      a: {
        head: 'UQ · BA 下的 Journalism & Mass Communication major',
        val: '16 门专业链 · 大一定课 · 新闻实务线完整',
        desc: 'UQ BA 共 24 门课，JOURMC major 占 16 门：大一 JOUR1112 新闻实务起步，中段调查报道、国际新闻、传播法律伦理，大三毕业作品集 JOUR3401 和 JOUR3801 媒体实习课收尾——一条从采写训练到作品集落地的完整新闻线，方向从第一天就清晰，不用纠结换轨。'
      },
      b: {
        head: 'Monash · BA (A2000) 自选 Journalism major',
        val: '8 门 major + 8 门作品集课 + 8 门全自由',
        desc: 'A2000 共 24 门课：8 门 Journalism major（gateway 进门课到 capstone 毕业项目）+ 24 分职业作品集课 Career Focus + 8 门全自由选修（可凑第二 major）。大一先试 4 个领域、大二才定方向，灵活性拉满；另想更实操可看传媒专科学位 A2002（Journalism/Media/PR/Screen 四方向 + Media Lab 实训）。'
      }
    },
    {
      id: 'uq_reform',
      title: 'UQ 课改情报 · 2027 课程考核真相',
      cat: 'CURRICULUM INTEL',
      a: {
        head: 'UQ · JOUR1112 已改名 News Practice',
        val: '期中手写导语 20%（60 分钟禁 AI）',
        desc: '大一核心课 JOUR1112 现名 News Practice：期中手写新闻导语考 20%、选题 pitch 占 30%（信源必须是真人，家人朋友不算数）、多媒体终稿占 50%（500-650 字 + 2 图 + 30-45 秒视频）。国际新闻 JOUR2221 更狠——期末闭卷占 60%，全 major 最考试型的一门。选课前以 mySI-net 当年 program rules 为准。'
      },
      b: {
        head: 'Monash · 换课自由但单课考核要自查',
        val: 'Major 大二可换 · 逐门查 handbook',
        desc: 'Monash BA 大二前换 major 几乎无痛，第一年通用序列打底；但单门课的期末占比、hurdle 门槛逐门不同，坊间“水课传说”换年份换老师就失效——无论选哪边，动手前都去当年 handbook / Course Profile 查 Assessment 表，别赌。'
      }
    },
    {
      id: 'fees_2027',
      title: '学费实锤 2027 · 两校几乎打平',
      cat: 'TUITION VERIFIED',
      a: {
        head: 'UQ BA · 官网 2027 入学挂牌价',
        val: 'A$48,080 / 年（三年约 A$144,240）',
        desc: 'UQ 官网 2027 国际生 BA 标价 A$48,080/年（16 units），2027 年 2 月 22 日 S1 开学。原以为布村学费便宜？实锤：与 Monash 只差约 A$740/年，学费维度基本打平。'
      },
      b: {
        head: 'Monash BA · 官方 2027 国际生价',
        val: 'A$47,340 / 年（三年约 A$142,020）',
        desc: 'Monash 2027 国际本科指南 BA 标价 A$47,340/年（48 credit points），Clayton/Caulfield 双校区 2 月、7 月两季入学。三年总学费只比 UQ 省 A$2,220（约 1 万人民币）——真正拉开差距的是房租和交通——见下方计算器，布村三年约省 5-8 万人民币。注意专业档位：Commerce A$59,140 / Engineering A$63,040 / Science A$60,040，UQ 同档为 56,800 / 60,952 / 56,800——除传媒外 Monash 反而更贵。'
      }
    },
    {
      id: 'transit_cost',
      title: '公共交通暴击 & 日常生活账单',
      cat: 'COST & 50¢ TRANSIT',
      a: {
        head: '昆士兰州永久 0.5 澳元公交船票',
        val: '全城公交/火车/轮渡封顶 A$0.50 / 趟',
        desc: '昆州已立法永久实行 50c 票价！坐 CityCat 游船上学或坐火车跨城去黄金海岸冲浪都只要约 ¥2.4 元；合租房租普遍比墨尔本省 10%–15%。'
      },
      b: {
        head: '墨尔本 Myki 通勤 & 大都市账单',
        val: 'Myki 每日封顶约 A$11（CBD 免费电车区）',
        desc: '住 Clayton 或 Caulfield 往返市区需刷 Myki，一年交通费比布村多花约 A$1,600–2,200；但墨尔本中餐馆、亚超极度密集，促销选择多。'
      }
    },
    {
      id: 'climate_vibe',
      title: '城市气候体感 & 冬季抗 EMO 指数',
      cat: 'CLIMATE & MOOD',
      a: {
        head: '布里斯班 · 年均 280+ 天阳光之城',
        val: '冬季白天 21°C 穿卫衣 · 10月紫云蓝花楹',
        desc: '亚热带温暖气候，几乎没有凛冽寒冬；每年 10–11 月 Final 季满园蓝花楹盛放，河风与阳光对心理健康极其友好（夏季偏湿热需空调）。'
      },
      b: {
        head: '墨尔本 · 全球咖啡文艺之都',
        val: '“一天四季”随机播放 · 秋冬阴雨偏冷',
        desc: '满街世界级精品咖啡、Livehouse、美术馆、澳网与 F1 赛事，都市审美品味拉满；但 6–8 月阴冷多风、日照短，怕冷体质需备好羽绒服。'
      }
    },
    {
      id: 'campus_life',
      title: '主校区颜值格局 & 通勤生活圈',
      cat: 'CAMPUS & COMMUTE',
      a: {
        head: 'St Lucia 校区 · 三面环河砂岩半岛',
        val: '距 CBD 仅约 7km · 轮渡/公交直达',
        desc: '114 公顷花园式独立半岛，中心 Great Court 砂岩回廊宛如霍格沃茨，松弛感拉满，去 Toowong / Indooroopilly 商圈与市区都很近。'
      },
      b: {
        head: 'Clayton 宇宙大校 + Caulfield 商圈校区',
        val: 'Clayton 距市区约 20km · 沉浸式学术重镇',
        desc: 'Clayton 设施极现代化但周边偏郊区（俗称“克莱顿修仙村”），适合心无旁骛搞学术；商科/传媒常驻的 Caulfield 紧邻火车站与商场，更便利。'
      }
    },
    {
      id: 'career_485',
      title: '实习就业生态 & 485 工签真相辟谣',
      cat: 'CAREER & VISA FACT',
      a: {
        head: '2032 奥运红利城 · 资源/基建/生物强',
        val: '与墨尔本同属一类大城市（标准 2–3 年 485）',
        desc: '辟谣：布里斯班 St Lucia 并非偏远地区加分校区，工签时长与墨尔本一致；优势在于 2032 奥运基建潮、矿业能源与医疗科研岗位竞争相对温和。'
      },
      b: {
        head: '澳洲商业科技重镇 · 名企总部云集',
        val: '标准 2–3 年 485 工签 · 岗位基数大但更卷',
        desc: '墨尔本汇聚四大行、咨询投行、科技独角兽与大型药企总部，Networking 咖啡局与实习岗位总量更大，同时也需直面墨大+莫纳什庞大毕业生同台竞争。'
      }
    },
    {
      id: 'academic_pressure',
      title: '学业强度、Hurdle 门槛 & 江湖传说',
      cat: 'ACADEMIC RIGOR',
      a: {
        head: '古典硬核派 · 平时节奏稳、期末见真章',
        val: '课程结构扎实 · 1–7 分 GPA 计分制',
        desc: 'UQ 教学大纲非常严谨，部分理工与商科设有 Final Hurdle（期末及格门槛），但整体校园节奏张弛有度，图书馆草坪躺平回血极快。'
      },
      b: {
        head: '“莫纳什不养闲人” · 高密度实战高压锅',
        val: '小组作业密集 · 严格 Hurdle 与学术训练',
        desc: '坊间戏称“Money + Smash”，商科/IT/工程平时 Quiz、Assignment 与期末双及格要求紧凑，抗压练级效果极猛，华人学霸抱团刷题氛围浓厚。'
      }
    }
  ],

  /* Budget Model for Interactive Cost Calculator (AUD per year estimates 2026-2027) */
  budgetModel: {
    faculties: {
      biz:  { label: '商科 / 金融 / 管理（2027 官方实锤）', tuitionA: 56800, tuitionB: 59140 },
      eng:  { label: '工程 / 计算机 / 数据科学（2027 官方实锤）', tuitionA: 60952, tuitionB: 63040 },
      sci:  { label: '生物 / 理学 / 药学健康（2027 官方实锤）', tuitionA: 56800, tuitionB: 60040 },
      arts: { label: '传媒 / 教育 / 人文社科（2027 官方价）', tuitionA: 48080, tuitionB: 47340 }
    },
    lifestyles: {
      frugal:  { label: '精打细算（合租单间 + 自己做饭为主）', rentWkA: 295, rentWkB: 340, foodMoA: 650, foodMoB: 700 },
      standard:{ label: '舒适均衡（品质公寓合租 + 周末探店）', rentWkA: 365, rentWkB: 420, foodMoA: 950, foodMoB: 1050 },
      cozy:    { label: '独立 Studio（单人卫浴公寓 + 高频外食）', rentWkA: 495, rentWkB: 575, foodMoA: 1350, foodMoB: 1480 }
    },
    // Annual public transport AUD (50 weeks, ~10 trips/wk): QLD 50c = ~$250/yr; Melbourne Myki student/full mix ~$1,950/yr
    transitYrA: 260,
    transitYrB: 1980
  },

  /* Stage 01: Default 8 Calibrated UQ vs Monash Weighted Criteria */
  defaultCriteria: [
    { id: 'c1', name: 'QS 排名档位与回国 HR 第一眼印象', weight: 4, scoreA: 8, scoreB: 9 },
    { id: 'c2', name: '目标专业实力与课程实战契合度',   weight: 5, scoreA: 8, scoreB: 9 },
    { id: 'c3', name: '本地名企总部、商业展演与实习密度', weight: 4, scoreA: 7, scoreB: 9 },
    { id: 'c4', name: '留学总预算性价比与 50c 交通红利', weight: 4, scoreA: 9, scoreB: 7 },
    { id: 'c5', name: '阳光气候舒适度与冬季抗 EMO 指数', weight: 4, scoreA: 9, scoreB: 6 },
    { id: 'c6', name: '校园建筑自然颜值与生活松弛感',   weight: 3, scoreA: 9, scoreB: 7 },
    { id: 'c7', name: '学业节奏友好度与毕业 GPA 性价比', weight: 3, scoreA: 8, scoreB: 7 },
    { id: 'c8', name: '华人生活圈、亚超中餐与校友网络', weight: 3, scoreA: 8, scoreB: 9 }
  ],

  /* Stage 02: 24-Hour Dual-City Time-Travel Simulator (5 Scenes) */
  dayScenes: [
    {
      slot: '08:15 AM · 早八通勤',
      prompt: '闹钟响起，开启普通周三的早八课，你更愿意推门走进哪一帧画面？',
      a: {
        time: 'BRISBANE · 22°C 晴空微风',
        title: '刷 50 美分登上 CityCat 双体轮渡',
        desc: '阳光洒在布里斯班河面上，你端着冰美式坐在船头甲板吹风，看着两岸紫色的蓝花楹一路掠过，15 分钟后慢悠悠踏进 St Lucia 砂岩拱廊。',
        vibe: '关键词：阳光多巴胺 · 度假感通勤'
      },
      b: {
        time: 'MELBOURNE · 13°C 薄雾微凉',
        title: '穿风衣走进巷弄买一杯神级 Flat White',
        desc: '空气里飘着烘焙咖啡豆的香气，你裹紧卡其色风衣，和来自各国的同学一起刷卡进站，在车厢里戴着降噪耳机听播客，奔赴节奏飞快的课堂。',
        vibe: '关键词：电影感都市 · 清醒自律魂'
      }
    },
    {
      slot: '01:10 PM · 午休间隙',
      prompt: '上完两节硬核专业课，中午两个小时空档你想怎么回血？',
      a: {
        time: 'UQ · GREAT COURT 草坪',
        title: '在百年砂岩回廊草坪晒太阳发呆',
        desc: '买一份 Poke Bowl 坐在大草坪树荫下，旁边有火鸡慢吞吞路过，抬头是湛蓝得没有一丝云的天空，焦虑瞬间被晒化了一半。',
        vibe: '关键词：自然治愈 · 慢节奏充电'
      },
      b: {
        time: 'MONASH · CAMPUS CENTRE',
        title: '在热闹沸腾的学生活动中心组局',
        desc: '下楼就有地道麻辣烫、日料和精品咖啡档口，顺便和小组大神约了讨论 Case Competition，转角还偶遇了秋招投行宣讲会的学长。',
        vibe: '关键词：高能量社交 · 机会扑面而来'
      }
    },
    {
      slot: '05:45 PM · 周五傍晚',
      prompt: '终于熬到周五下课！今晚你的理想夜生活打开方式是？',
      a: {
        time: 'SOUTH BANK · 河畔日落',
        title: '南岸公园人造白沙滩看粉紫色晚霞',
        desc: '约三两好友在河边草地野餐烧烤，看着市中心摩天轮亮灯，晚风依旧是舒服的 23°C，T 恤短裤晃到晚上十点也不觉得冷。',
        vibe: '关键词：松弛烟火气 · 永夏少年感'
      },
      b: {
        time: 'MELBOURNE CBD · 文化夜游',
        title: 'NGV 夜场看展 + 唐人街火锅 + 爵士酒馆',
        desc: '先去维州国立美术馆看国际特展，再去 CBD 吃一顿沸腾的重庆老火锅，深夜钻进隐秘涂鸦小巷听一场微醺的 Live 爵士演出。',
        vibe: '关键词：极致文艺范 · 永不无聊的大都会'
      }
    },
    {
      slot: '11:40 PM · 期末破防夜',
      prompt: 'Final Week 赶完 4000 字论文大脑过载，此刻哪种深夜更能接住你的情绪？',
      a: {
        time: 'ST LUCIA · 24h 图书馆外',
        title: '走出自习室，被温暖的夏夜河风抱住',
        desc: '没有凄风苦雨，沿着灯火柔和的校园湖畔散步十分钟，听着虫鸣深呼吸，感觉天塌下来明天太阳照样灿烂升起。',
        vibe: '关键词：温柔托底 · 拒绝精神内耗'
      },
      b: {
        time: 'CLAYTON · 深夜战友局',
        title: '推门撞见满屋并肩作战的同袍与热宵夜',
        desc: '整层楼依然灯火通明，室友给你带了热腾腾的生煎和奶茶，大家一边吐槽 Hurdle 一边互相押题对答案，突然生出一种热血战友情。',
        vibe: '关键词：强者同频 · 并肩通关快感'
      }
    },
    {
      slot: 'SUNDAY · 周末大逃离',
      prompt: '难得一整个周末没有任何 Due，你的“回血短途旅行”首选哪条路线？',
      a: {
        time: 'GOLD COAST · 黄金海岸 / 摩顿岛',
        title: '花 50 美分坐火车直奔黄金海岸冲浪看海豚',
        desc: '单程车票不到人民币三块钱！一小时直达冲浪者天堂踩细软白沙、学冲浪，或者去摩顿岛喂野生海豚、潜入沉船珊瑚礁。',
        vibe: '关键词：海洋冒险家 · 低成本高快乐'
      },
      b: {
        time: 'GREAT OCEAN ROAD · 大洋路 / 亚拉河谷',
        title: '租车自驾大洋路十二门徒岩与酒庄微醺',
        desc: '沿着世界最美海岸公路看南大洋巨浪拍击悬崖，或者去亚拉河谷百年酒庄品黑皮诺红酒，冬天甚至还能去布勒山滑雪场滑雪！',
        vibe: '关键词：史诗级风光 · 四季皆有浪漫'
      }
    }
  ],

  /* Stage 03: Rapid-fire 3 Gut Questions */
  rapidQuestions: [
    '如果在小红书刷到别人晒开学 Vlog，看到哪所学校的画面更让你心里“咯噔”一下发酸？',
    '现在立刻把其中一封 Offer 拖进回收站彻底清空，你手指悬在哪个名字上更舍不得点下去？',
    '五年后别人问你“当年在澳洲哪儿读书？”，脱口而出哪个名字让你嘴角更自然上扬？'
  ],

  /* Stage 04: Devil's Advocate Brutal Roast / Pain-Tolerance Lists */
  roastLists: {
    a: [
      { id: 'uq1', title: '夏季湿热暴晒 + 偶尔午后雷暴', desc: '12–2 月紫外线极强且闷热潮湿，出门五分钟可能流汗，没空调的房子绝对住不了。' },
      { id: 'uq2', title: '昆州“神奇大自然”室友出没', desc: '绿化太好导致校园火鸡横行、夜晚屋顶可能有负鼠跑酷，夏天偶尔还会邂逅体型感人的昆虫。' },
      { id: 'uq3', title: '城市商业体量与文艺演出不如墨尔本', desc: '布村晚上九点后商场大多打烊，国际高奢展演、独立音乐节和金融总部数量比墨尔本少一截。' },
      { id: 'uq4', title: 'QS #40 比 #31 略输几个身位', desc: '虽然同属世界前 50 顶尖八大，但如果遇到死卡“QS 前 35”极端门槛的个别机构会吃一点小亏。' },
      { id: 'uq5', title: '太过安逸容易让人丧失紧迫感', desc: '阳光沙滩太舒服，如果自制力一般，很容易不知不觉开启“度假养老模式”忘了卷实习。' }
    ],
    b: [
      { id: 'mon1', title: '墨尔本妖风阴雨 + 漫长湿冷冬季', desc: '上午短袖下午羽绒服不是段子；6–8 月五点天黑且连绵阴雨，日照不足真的容易触发季节性 EMO。' },
      { id: 'mon2', title: 'Clayton 主校区“村里修仙”距离市区远', desc: '如果专业在 Clayton，周边以居民区和工业园为主，进城吃喝玩乐单程往往要折腾 40–50 分钟。' },
      { id: 'mon3', title: '传说级学业高压与 Final Hurdle 警告', desc: '平时大作业与小组Pre连轴转，部分硬核科目期末设有严格及格线，挂一科重修费就是近 3 万人民币起步。' },
      { id: 'mon4', title: '交通与租房账单实打实更肉疼', desc: '没有 50c 公交福利，Myki 卡每月固定放血，热门地段租房抢房激烈且溢价明显。' },
      { id: 'mon5', title: '中国留学生密度极高，同质化内卷', desc: '热门商科/IT大课满眼同胞，如果不主动破圈很容易全程说中文，本地找工也要和海量同校大神内卷。' }
    ]
  },

  /* Stage 05: Southern Cross Campus Tarot Arcana & I Ching Hexagrams */
  tarotPool: [
    {
      code: 'ARCANA · I',
      name: '蓝花楹之冠 · Jacaranda Crown',
      bias: 'A',
      desc: '紫云漫卷砂岩回廊，牌面指向温暖与舒展的磁场——在阳光充沛之地，你的创造力与情绪韧性将迎来盛放。'
    },
    {
      code: 'ARCANA · II',
      name: '弗林德斯街钟声 · Flinders Clock',
      bias: 'B',
      desc: '百年车站人潮涌动，象征精密的都市齿轮与高密度机遇——快节奏的大都会将替你打开意想不到的事业大门。'
    },
    {
      code: 'ARCANA · III',
      name: '河湾摆渡人 · River Ferryman',
      bias: 'A',
      desc: '顺水行舟而不争一时疾徐。此牌暗示不必盲从拥挤赛道，张弛有度的水岸学府反而能让你弯道超车。'
    },
    {
      code: 'ARCANA · IV',
      name: '克莱顿炼金炉 · Clayton Forge',
      bias: 'B',
      desc: '烈火淬真金，高压出锋芒。密集的试炼与强劲的同侪竞争虽苦犹甜，终将把你的专业护城河锻造得无坚不摧。'
    },
    {
      code: 'ARCANA · V',
      name: '黄金海岸潮汐 · Pacific Tide',
      bias: 'A',
      desc: '广阔太平洋吹来自由之风，提醒你留学不仅是拿一纸文凭，更是一场重塑身心生命力的黄金旅程。'
    },
    {
      code: 'ARCANA · VI',
      name: '巷弄炼咖师 · Laneway Alchemist',
      bias: 'B',
      desc: '于细微处见品味，在碰撞中生灵感。多元文化交织的街巷与思想盛宴，将赋予你独一无二的审美与视野。'
    }
  ],

  ichingPool: [
    {
      name: '离为火 · 明两作离（上上卦）',
      bias: 'A',
      ci: '《象》曰：明两作，离；大人以继明照于四方。',
      desc: '离火主南方与光明温暖之象！向阳择校大吉，北上昆士兰沐浴晴空暖阳，学业心境澄明通透，贵人运自然汇聚。'
    },
    {
      name: '乾为天 · 飞龙在天（上上卦）',
      bias: 'B',
      ci: '《象》曰：天行健，君子以自强不息。',
      desc: '乾金刚健，利赴风云际会之大都会！莫纳什势头正盛（QS #31），在强者云集的赛场迎难而上，必得大成。'
    },
    {
      name: '地天泰 · 三阳开泰（中上卦）',
      bias: 'A',
      ci: '《象》曰：天地交泰，后以财成天地之道。',
      desc: '安泰和顺、性价比兼得之象！布里斯班水土温和、开支从容，不必过度紧绷即可收获高绩点与舒心四年。'
    },
    {
      name: '火天大有 · 丰收满仓（上上卦）',
      bias: 'B',
      ci: '《象》曰：火在天上，大有；君子以遏恶扬善，顺天休命。',
      desc: '资源丰沛、百业繁茂之象！墨尔本商贸文创与名企人脉如繁星汇聚，主动出击必能满载实习与高含金量履历而归。'
    },
    {
      name: '风山渐 · 鸿渐于陆（中吉卦）',
      bias: 'A',
      ci: '《象》曰：山上有木，渐；君子以居贤德善俗。',
      desc: '循序渐进、厚积薄发之象！百年砂岩学府根基深厚，远离浮躁喧嚣稳扎稳打，科研深造与长线发展尤为顺遂。'
    },
    {
      name: '雷水解 · 乘势破局（中上卦）',
      bias: 'B',
      ci: '《象》曰：雷雨作，解；君子以赦过宥罪。',
      desc: '春雷伴雨、破茧化蝶之象！墨尔本虽多风雨，却正是淬炼锋芒的试金石，果断落子即可解开眼下一切纠结。'
    }
  ],

  /* Stage 07: 2032 Parallel Universe Time-Capsule Scenarios */
  parallelQuestions: [
    {
      tag: 'TIMELINE 01 / 05 · 2032 布里斯班奥运会开幕夜',
      q: '2032 年 7 月布里斯班奥运会主火炬点燃那一晚，你更希望自己处于哪个平行时空？',
      sub: '想象六年后的那个夜晚，母校记忆在烟花里突然翻涌——',
      optA: '重返布里斯班母校河畔，指着熟悉的街角骄傲地说：“看，这就是当年我刷 50 美分坐船读书的地方！”',
      optB: '坐在墨尔本高空公寓或律所投行酒会里举杯看转播，感叹当年在墨村淋过的雨、熬过的夜都成了今天的底气。'
    },
    {
      tag: 'TIMELINE 02 / 05 · 澳洲校园末日求生',
      q: '假如南半球突然爆发神秘危机，你必须立刻困在自己的大学校园里坚守 30 天，你选哪座堡垒？',
      sub: '抛开一切虚名，纯粹凭地形、气候、物资与队友靠谱度做本能判断。',
      optA: 'St Lucia 砂岩半岛：三面布里斯班河天然护城河、四季温暖冻不着，还有生物农学大神种菜自给自足。',
      optB: 'Clayton 超级基地：全澳规模最庞大的现代实验室集群、药学全球第一医疗保障，外加数万卷王高智商抱团防御。'
    },
    {
      tag: 'TIMELINE 03 / 05 · 毕业行李箱的最后一件纪念品',
      q: '毕业离澳封箱去机场前，行李箱只剩最后一个角落，你更想塞进哪件带有母校灵魂的信物？',
      sub: '物件承载的是你对整段青春最具体的眷恋。',
      optA: '夹着一片紫色蓝花楹干花的 UQ 砂岩烫金笔记本，翻开还带着昆士兰阳光的味道。',
      optB: '墨尔本巷弄老店淘来的复古手冲咖啡壶与印着 Monash 蓝色盾徽的厚重连帽卫衣。'
    },
    {
      tag: 'TIMELINE 04 / 05 · AI 抹除记忆实验',
      q: '未来科技可以让你免费体验其中一所大学的完整人生，但代价是永远忘记另一座城市的全部可能——你保留谁？',
      sub: '人不怕选对，只怕多年后午夜梦回说一句“早知道去那边看看”。',
      optA: '死死保住阳光、河湾、黄金海岸冲浪与百年紫花树下的昆士兰记忆。',
      optB: '死死保住电车叮当声、咖啡香、展览夜巷与和全球强者过招的墨尔本记忆。'
    },
    {
      tag: 'TIMELINE 05 / 05 · 35 岁自己的跨时空加密电报',
      q: '35 岁的你从未来发回一封只有六个字的电报：“别犹豫，去＿＿”，你睁开眼最希望看到哪两个字？',
      sub: '深呼吸一秒，不要算分，直接点你瞳孔最先聚焦的那一边。',
      optA: '“别犹豫，去布村（昆士兰大学）！”',
      optB: '“别犹豫，去墨村（莫纳什大学）！”'
    }
  ]
};
