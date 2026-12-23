// ==UserScript==
// @name         抖音电影切片助手：博主库 + 高清全片片单
// @namespace    dmb.douyin.tools
// @version      1.1.1
// @description  在抖音页面加载悬浮助手：63个电影博主（含"原片分段全片"专区，如M2电影式连载号）、69部高清全片片单（去重校验）。支持搜索、筛选、片名查重、已做标记、搜全片/搜解说双入口、导出JSON。快捷键 Alt+D 开关面板。
// @author       workspace-01a18c2f
// @match        *://*.douyin.com/*
// @match        https://www.douyin.com/*
// @match        https://douyin.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_setClipboard
// @noframes
// @run-at       document-idle
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  /* ==========================================================
   * 数据区（可自行维护：改这里即可，其余逻辑不用动）
   * 粉丝数为 2026-11/12 飞瓜榜单及公开主页口径，仅供选号参考
   * 豆瓣评分与全片渠道为整理时口径，渠道会随版权轮换，以站内搜索为准
   * ========================================================== */
  const DATA = {
    updatedAt: '2026-12-18',

    // 博主库：n 名称 / f 粉丝 / t 类型 / s 风格备注 / id 抖音号
    bloggers: [
      { n: '毒舌电影', f: '5619w', t: '解说', s: '行业第一，选题风向标，经典+新片通吃，爆款拆解必看', id: '' },
      { n: '贤于Tube（贤于葛格）', f: '2459w', t: '解说', s: '抖音影评团成员，高产稳定，剧综电影都做', id: 'A9264998' },
      { n: '布衣探案', f: '2174w', t: '解说', s: '悬疑/犯罪赛道标杆，强钩子开头值得模仿', id: 'buyitanan' },
      { n: '小侠来了', f: '1895w', t: '解说', s: '高频更新剧情流，量大管饱', id: '' },
      { n: '火龙果讲电影', f: '1407w', t: '解说', s: '老牌影视解说，节奏快', id: 'hanzichen1100' },
      { n: '力哥影视', f: '1187w', t: '解说', s: '厦门，商业解说套路样本', id: 'LiGeYS2020' },
      { n: '猫眼电影', f: '1147w', t: '官方', s: '官方媒体号，新片物料/热点营销集散地', id: '' },
      { n: '顾我电影', f: '1049w', t: '原片', s: '无解说原片向："没有任何解说可以替代原片"，高清切片范本', id: 'guwodianying' },
      { n: '酱婶儿电影', f: '1047w', t: '解说', s: '女性视角剧情解说', id: 'jiangsherdy' },
      { n: '伦帝电影说', f: '1032w', t: '解说', s: '作品量极大（2000+），系列化运营样本', id: '' },
      { n: '瓦斯讲故事', f: '966w', t: '解说', s: '故事流讲法，文案张力强', id: '' },
      { n: '乌鸦电影', f: '992w', t: '解说', s: '广州，老牌影评解说', id: 'Crowmovie' },
      { n: '电影探长', f: '903w', t: '解说', s: '青岛，均赞高，悬疑犯罪见长', id: 'tanzhangmovie' },
      { n: '董电影', f: '872w', t: '解说', s: '娱评团/影评团/首发团成员，新片快评', id: 'DRHHH' },
      { n: '流心影者', f: '792w', t: '解说', s: '稳定更新，情感向', id: '' },
      { n: '硬核卡子', f: '759w', t: '解说', s: '《毒舌电影》《Sir电影》前主编，逐帧拆解细节彩蛋，专业主义天花板', id: '' },
      { n: '鹿哥电影', f: '746w', t: '解说', s: '短平快解说', id: 'tangary888' },
      { n: '楚门聊电影', f: '695w', t: '解说', s: '影评向，选题品位好', id: '' },
      { n: '电影判官', f: '606w', t: '解说', s: '锐评风格', id: '' },
      { n: '奇奇电影', f: '573w', t: '解说', s: '量大更新勤', id: '' },
      { n: '唐唐频道', f: '567w', t: '盘点', s: '吐槽讲电影，段子化表达', id: '' },
      { n: '野人电影', f: '530w', t: '解说', s: '山西，沉浸式深度解说，精讲团成员，系列分集结构可借鉴', id: '199457070' },
      { n: '阿瘾是条咸鱼', f: '510w', t: '解说', s: '近月增速快，周榜常客', id: '' },
      { n: '长片短解', f: '404w', t: '解说', s: '长片压缩流，名字即定位', id: '' },
      { n: '无限', f: '402w', t: '原片', s: '混剪/切片向，均赞70w互动率极高，卡点BGM范本', id: '' },
      { n: '电影冷知识', f: '388w', t: '盘点', s: '冷知识盘点赛道，差异化选题', id: '' },
      { n: '佳片说', f: '351w', t: '解说', s: '月榜常客，稳', id: '' },
      { n: '小胖说剧', f: '351w', t: '解说', s: '剧向为主可参考', id: '' },
      { n: '电影有罗辑', f: '307w', t: '解说', s: '逻辑流拆解', id: '' },
      { n: '觉罗', f: '283w', t: '解说', s: '风格化配音', id: '' },
      { n: '泪沐讲电影', f: '274w', t: '解说', s: '催泪情感赛道，评论区运营好', id: '' },
      { n: '飞鱼影库', f: '274w', t: '盘点', s: '片库型账号，选片清单可参考', id: '' },
      { n: 'HK电影', f: '266w', t: '解说', s: '港片垂直赛道', id: '' },
      { n: '莉莉周影探', f: '206w', t: '解说', s: '文艺片向，周榜黑马', id: '' },
      { n: 'M2电影', f: '192w', t: '原片', s: '无解说原片分段连载范本：合集"第1集/第2集…"自动连播，悬疑/惊悚新片快更（用户样例账号），独立运营', id: '88020396820' },
      { n: '恐怖地带', f: '179w', t: '解说', s: '恐怖片垂直赛道', id: '' },
      { n: '蓝狐电影', f: '165w', t: '解说', s: '均赞20w+，效率高', id: '' },
      { n: '知书电影', f: '143w', t: '解说', s: '日榜黑马，涨粉快', id: '' },
      { n: '怪兽AI', f: '151w', t: '盘点', s: 'AI辅助生产样本', id: '' },
      { n: '影视通缉令', f: '119w', t: '解说', s: '稳更，三榜常客', id: '' },
      { n: '老酱电影', f: '126w', t: '解说', s: '月榜在列', id: '' },
      { n: '浮生说剧', f: '121w', t: '解说', s: '周榜黑马', id: '' },
      { n: '厂花刘翠翠', f: '121w', t: '解说', s: '风格化人设', id: '' },
      { n: '胶片团子', f: '113w', t: '解说', s: '小而美高互动样本', id: '' },
      { n: '华人影视Cut', f: '102w', t: '原片', s: '名场面Cut向，切片标题/封面可参考', id: '' },
      { n: '李牧电影', f: '104w', t: '解说', s: '转发率高，传播型选题', id: '' },
      { n: '三分君', f: '91w', t: '解说', s: '三分钟讲完型', id: '' },
      { n: '稻草人工作室', f: '87w', t: '盘点', s: '盘点/合集向', id: '' },
      { n: '纪视录', f: '88w', t: '解说', s: '纪录向，题材差异化', id: '' },
      { n: '硬盘电影', f: '81w', t: '解说', s: '片库冷门向，蓝海选题参考', id: '' },
      { n: '锦公子', f: '66w', t: '解说', s: '日榜黑马，小号起号样本', id: '' },
      { n: '刺猬不优雅', f: '63w', t: '解说', s: '6万粉做到均赞38w，小号高互动教科书', id: '' },
      { n: '空蝉记', f: '41w', t: '解说', s: '41万粉均赞37w，文艺高互动样本', id: '' },
      { n: '王同学的信箱', f: '43w', t: '解说', s: '信件体叙事，差异化文案', id: '' },
      { n: '飓风唠电影', f: '56w', t: '解说', s: '周榜在列，转发率高', id: '' },
      { n: '宁夏放电影', f: '4w', t: '修复', s: '邵氏/香港老片4K修复全片合集（分段完整版），老片修复赛道样本', id: '65063981680' },
      { n: '爱奇艺电影', f: '65w', t: '官方', s: '平台官号，正版新片物料与AIGC短片风向', id: '625565951' },
      { n: '莫白电影', f: '—', t: '原片', s: '抖音精选长视频：电影完整版（无间道）+美剧分集精讲（绝命毒师/豺狼的日子），完整成片+分期二创混合形态', id: '' },
      { n: '小龙影视', f: '—', t: '原片', s: '韩剧/外语剧原版无删减分集连载（"第1集 | 全集原版无删减"标题式）', id: '' },
      { n: '平安好剧（无解说）', f: '—', t: '原片', s: '无解说剧向分段，账号名直接标注"无解说"——命名可借鉴', id: '' },
      { n: 'Respect影视经典', f: '—', t: '原片', s: '"只看不评，致敬经典"：纯原片+文案分享，港片/国产犯罪向', id: '1123045230' },
      { n: '伯乐电影', f: '—', t: '解说', s: '"一口气看完"30分钟+长解说，灾难/惊悚新片快更（介于解说与全片之间）', id: '' },
      { n: '李白说', f: '—', t: '解说', s: '"一剪到底"恐怖片长解说，抖音午夜放映厅话题常客', id: '' },
    ],

    // 片单：t 片名 / y 年份 / d 豆瓣 / r 地区 / g 类型 / k 切片卖点 / s 饱和度(低=蓝海优先) / c 常见全片渠道
    movies: [
      { t: '肖申克的救赎', y: 1994, d: 9.7, r: '欧美', g: '剧情·犯罪', k: '越狱雨夜·希望主题', s: '高', c: '腾讯/爱奇艺/优酷' },
      { t: '阿甘正传', y: 1994, d: 9.5, r: '欧美', g: '剧情', k: '羽毛开场·横跨美国', s: '高', c: '腾讯/爱奇艺' },
      { t: '泰坦尼克号', y: 1997, d: 9.5, r: '欧美', g: '爱情·灾难', k: '沉船全段·船头经典', s: '高', c: '腾讯/优酷' },
      { t: '这个杀手不太冷', y: 1994, d: 9.4, r: '欧美', g: '犯罪·剧情', k: '绿萝结尾·大叔萝莉', s: '高', c: '腾讯' },
      { t: '盗梦空间', y: 2010, d: 9.4, r: '欧美', g: '科幻·悬疑', k: '陀螺结局·多层梦', s: '高', c: '腾讯' },
      { t: '星际穿越', y: 2014, d: 9.4, r: '欧美', g: '科幻', k: '五维书房·父女泪点', s: '高', c: '腾讯' },
      { t: '楚门的世界', y: 1998, d: 9.4, r: '欧美', g: '剧情·科幻', k: '阶梯鞠躬·真人秀隐喻', s: '高', c: '腾讯/优酷' },
      { t: '辛德勒的名单', y: 1993, d: 9.5, r: '欧美', g: '战争·历史', k: '红衣女孩·名单是人名', s: '中', c: '腾讯/爱奇艺' },
      { t: '美丽人生', y: 1997, d: 9.5, r: '欧美', g: '战争·亲情', k: '集中营谎言·滑稽正步', s: '高', c: '腾讯' },
      { t: '教父', y: 1972, d: 9.3, r: '欧美', g: '犯罪·黑帮', k: '婚礼开场·卫生间枪响', s: '高', c: '腾讯' },
      { t: '控方证人', y: 1957, d: 9.6, r: '欧美', g: '悬疑·法庭', k: '终审三重反转', s: '低', c: '腾讯' },
      { t: '忠犬八公的故事', y: 2009, d: 9.4, r: '欧美', g: '亲情·宠物', k: '车站十年等待', s: '高', c: '腾讯/爱奇艺' },
      { t: '海上钢琴师', y: 1998, d: 9.3, r: '欧美', g: '音乐·剧情', k: '斗琴名场面·弃船独白', s: '高', c: '腾讯' },
      { t: '放牛班的春天', y: 2004, d: 9.3, r: '欧美', g: '音乐·教育', k: '纸飞机窗口·天籁合唱', s: '中', c: '腾讯/优酷' },
      { t: '三傻大闹宝莱坞', y: 2009, d: 9.2, r: '欧美', g: '喜剧·励志', k: 'All is well·教育的意义', s: '中', c: '优酷/腾讯' },
      { t: '机器人总动员', y: 2008, d: 9.3, r: '欧美', g: '科幻·动画', k: '太空灭火舞·无对白叙事', s: '中', c: '腾讯' },
      { t: '疯狂动物城', y: 2016, d: 9.2, r: '欧美', g: '动画·喜剧', k: '树懒闪电·偏见隐喻', s: '中', c: '腾讯/爱奇艺' },
      { t: '寻梦环游记', y: 2017, d: 9.1, r: '欧美', g: '动画·亲情', k: 'Remember Me·亡灵世界', s: '中', c: '腾讯/爱奇艺' },
      { t: '千与千寻', y: 2001, d: 9.4, r: '日韩', g: '动画·奇幻', k: '海上列车·勿忘名字', s: '高', c: '腾讯/优酷' },
      { t: '幽灵公主', y: 1997, d: 8.9, r: '日韩', g: '动画·奇幻', k: '白狼神·人与自然', s: '中', c: '优酷/腾讯' },
      { t: '蝙蝠侠：黑暗骑士', y: 2008, d: 9.2, r: '欧美', g: '犯罪·超英', k: '双船实验·小丑审讯', s: '中', c: '腾讯' },
      { t: '拯救大兵瑞恩', y: 1998, d: 9.1, r: '欧美', g: '战争', k: '奥马哈滩头26分钟', s: '中', c: '腾讯/优酷' },
      { t: '2001太空漫游', y: 1968, d: 8.9, r: '欧美', g: '科幻', k: '骨头转切·星门迷幻', s: '低', c: '腾讯' },
      { t: '闪灵', y: 1980, d: 8.3, r: '欧美', g: '恐怖', k: '双胞胎·斧破门·打字机', s: '中', c: '腾讯' },
      { t: '恐怖游轮', y: 2009, d: 8.5, r: '欧美', g: '悬疑·惊悚', k: '死循环结构·满地尸体', s: '中', c: '腾讯/B站' },
      { t: '看不见的客人', y: 2016, d: 8.8, r: '欧美', g: '悬疑·推理', k: '三版叙述·层层反转', s: '高', c: '爱奇艺/腾讯' },
      { t: '寄生虫', y: 2019, d: 8.8, r: '日韩', g: '剧情·黑色', k: '气味隐喻·暴雨夜逃亡', s: '高', c: '腾讯/爱奇艺' },
      { t: '完美陌生人', y: 2016, d: 8.5, r: '欧美', g: '喜剧·悬疑', k: '公开手机游戏·人性炸场', s: '低', c: '爱奇艺' },
      { t: '触不可及', y: 2011, d: 9.3, r: '欧美', g: '剧情·喜剧', k: '黑白配·跳伞·古典乐梗', s: '中', c: '腾讯' },
      { t: '荒蛮故事', y: 2014, d: 8.7, r: '欧美', g: '黑色幽默', k: '婚礼崩塌·公路复仇', s: '中', c: '腾讯' },
      { t: '被解救的姜戈', y: 2012, d: 8.8, r: '欧美', g: '西部·犯罪', k: '糖果屋血战·暴力美学', s: '中', c: '腾讯' },
      { t: '百万美元宝贝', y: 2004, d: 8.8, r: '欧美', g: '剧情·体育', k: '拳台命运·教练独白', s: '低', c: '腾讯' },
      { t: '两杆大烟枪', y: 1998, d: 9.1, r: '欧美', g: '犯罪·喜剧', k: '多线收网·盖里奇剪辑', s: '中', c: '腾讯' },
      { t: '窃听风暴', y: 2006, d: 9.2, r: '欧美', g: '剧情·历史', k: '结尾买书·无声泪目', s: '中', c: '腾讯/爱奇艺' },
      { t: '利刃出鞘', y: 2019, d: 8.1, r: '欧美', g: '悬疑·推理', k: '一杯到底·家族群像', s: '中', c: '腾讯/爱奇艺' },
      { t: '天才瑞普利', y: 1999, d: 8.3, r: '欧美', g: '犯罪·惊悚', k: '顶替人生·身份焦虑', s: '低', c: '腾讯' },
      { t: '焦土之城', y: 2010, d: 8.6, r: '欧美', g: '战争·剧情', k: '终局真相·震撼收尾', s: '低', c: '爱奇艺' },
      { t: '逃出绝命镇', y: 2017, d: 7.7, r: '欧美', g: '悬疑·惊悚', k: '拍卖会·茶杯 hypnotize', s: '中', c: '腾讯/爱奇艺' },
      { t: '心迷宫', y: 2014, d: 8.7, r: '华语', g: '国产·悬疑', k: '环形叙事·小成本神作', s: '低', c: '腾讯/B站' },
      { t: '霸王别姬', y: 1993, d: 9.6, r: '华语', g: '剧情·历史', k: '不疯魔不成活·一黑到底', s: '高', c: '腾讯/优酷' },
      { t: '无间道', y: 2002, d: 9.3, r: '华语', g: '犯罪·港片', k: '天台对峙·音响店试听', s: '高', c: '优酷/腾讯' },
      { t: '大话西游之大圣娶亲', y: 1995, d: 9.2, r: '华语', g: '爱情·喜剧', k: '一万年誓言·城墙告别', s: '高', c: '腾讯/优酷' },
      { t: '喜剧之王', y: 1999, d: 8.8, r: '华语', g: '喜剧·爱情', k: '我养你啊·其实我是演员', s: '高', c: '腾讯' },
      { t: '活着', y: 1994, d: 9.3, r: '华语', g: '剧情·历史', k: '皮影箱·时代碾压', s: '中', c: '爱奇艺' },
      { t: '让子弹飞', y: 2010, d: 9.0, r: '华语', g: '喜剧·犯罪', k: '站着挣钱·台词梗富矿', s: '高', c: '腾讯/优酷' },
      { t: '疯狂的石头', y: 2006, d: 8.6, r: '华语', g: '喜剧·犯罪', k: '易拉罐掉落·多线撞车', s: '中', c: '腾讯/优酷' },
      { t: '钢的琴', y: 2010, d: 8.5, r: '华语', g: '剧情·喜剧', k: '铸琴·工业时代挽歌', s: '低', c: '腾讯' },
      { t: '一一', y: 2000, d: 9.1, r: '华语', g: '剧情·家庭', k: '墙背面·我们都老了', s: '低', c: '爱奇艺' },
      { t: '末代皇帝', y: 1987, d: 9.3, r: '华语', g: '传记·历史', k: '蝈蝈笼·买票回宫', s: '中', c: '腾讯/B站' },
      { t: '天堂电影院', y: 1988, d: 9.2, r: '欧美', g: '剧情·音乐', k: '删减吻戏合集·结尾泪点', s: '中', c: '腾讯' },
      { t: '血观音', y: 2017, d: 8.6, r: '华语', g: '剧情·悬疑', k: '全员恶女·长命百岁', s: '中', c: '爱奇艺' },
      { t: '岁月神偷', y: 2010, d: 8.7, r: '华语', g: '港片·亲情', k: '鞋字半边难·港味旧时光', s: '低', c: '腾讯/爱奇艺' },
      { t: 'Hello!树先生', y: 2011, d: 8.4, r: '华语', g: '国产·剧情', k: '抽烟手势梗·魔幻乡土', s: '高', c: '优酷' },
      { t: '夏洛特烦恼', y: 2015, d: 7.8, r: '华语', g: '喜剧', k: '一剪梅·马冬梅楼下', s: '中', c: '放映厅/腾讯' },
      { t: '西虹市首富', y: 2018, d: 6.6, r: '华语', g: '喜剧', k: '十亿花钱任务·王多鱼', s: '中', c: '放映厅/腾讯' },
      { t: '美人鱼', y: 2016, d: 6.7, r: '华语', g: '喜剧·奇幻', k: '八爪鱼·环保梗', s: '中', c: '放映厅/腾讯' },
      { t: '大鱼海棠', y: 2016, d: 6.7, r: '华语', g: '动画·奇幻', k: '椿湫·画风出片', s: '中', c: '放映厅/腾讯' },
      { t: '战狼2', y: 2017, d: 7.1, r: '华语', g: '动作', k: '撤侨·钢网拦RPG', s: '中', c: '放映厅/腾讯' },
      { t: '鬼子来了', y: 2000, d: 9.3, r: '华语', g: '战争·黑色', k: '黑白终章·荒诞胜利', s: '低', c: '优酷/西瓜' },
      { t: '熔炉', y: 2011, d: 9.3, r: '日韩', g: '剧情', k: '色盲眼镜·水龙头台词', s: '高', c: '西瓜/咪咕' },
      { t: '素媛', y: 2013, d: 9.3, r: '日韩', g: '剧情', k: '素媛的问·爸爸出场', s: '高', c: '西瓜/咪咕' },
      { t: '杀人回忆', y: 2003, d: 8.9, r: '日韩', g: '犯罪·悬疑', k: '麦田结尾凝视', s: '高', c: '西瓜/咪咕' },
      { t: '黄海', y: 2010, d: 8.5, r: '日韩', g: '犯罪·动作', k: '斧头追凶·延边黑工', s: '中', c: '西瓜/咪咕' },
      { t: '老男孩', y: 2003, d: 8.3, r: '日韩', g: '犯罪·复仇', k: '生蚝独白·走廊长镜头', s: '中', c: '西瓜/咪咕' },
      { t: '恶人传', y: 2019, d: 7.8, r: '日韩', g: '犯罪·动作', k: '雨中让伞·黑警联手', s: '中', c: '西瓜/咪咕' },
      { t: '暗杀', y: 2015, d: 8.1, r: '日韩', g: '动作·谍战', k: '全智贤狙击·三线会师', s: '中', c: '西瓜/咪咕' },
      { t: '假如爱有天意', y: 2003, d: 8.5, r: '日韩', g: '爱情', k: '雨中奔跑·两代信物', s: '中', c: '西瓜/咪咕' },
      { t: '情书', y: 1995, d: 8.9, r: '日韩', g: '爱情', k: '你好吗·我很好·借书卡', s: '高', c: '腾讯/优酷' },
      { t: '姥姥的外孙', y: 2024, d: 8.8, r: '日韩', g: '剧情·亲情', k: '卖房外孙·遗产与陪伴', s: '低', c: '腾讯/爱奇艺' },
    ],
  };

  /* ==================== 工具 ==================== */
  const KEY_MARKS = 'dmb_marks_v1';
  const KEY_POS = 'dmb_pos_v1';

  const norm = (s) => String(s).replace(/[《》\s:：·,，.。!！?？'"]/g, '').toLowerCase();

  function gmGet(k, d) {
    try { if (typeof GM_getValue === 'function') { const v = GM_getValue(k, d); if (v !== undefined) return v; } } catch (e) {}
    try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function gmSet(k, v) {
    try { if (typeof GM_getValue === 'function') { GM_setValue(k, v); return; } } catch (e) {}
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function copyText(t) {
    try { if (typeof GM_setClipboard === 'function') { GM_setClipboard(t); return true; } } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove(); return ok;
    } catch (e) { return false; }
  }

  // 片单去重校验：同名（归一化后）只保留第一条，重复在控制台告警
  function dedupeMovies(list) {
    const seen = new Map();
    const kept = [];
    for (const m of list) {
      const k = norm(m.t);
      if (seen.has(k)) { console.warn('[电影切片助手] 片单存在重复，已自动忽略后者:', m.t, '<->', seen.get(k)); continue; }
      seen.set(k, m.t); kept.push(m);
    }
    return { kept, count: seen.size };
  }

  const movieDedup = dedupeMovies(DATA.movies);
  const MOVIES = movieDedup.kept;
  const BLOGGERS = DATA.bloggers;

  /* ==================== 状态 ==================== */
  let marks = new Set(gmGet(KEY_MARKS, []));
  let state = { tab: 'movie', q: '', region: '全部', sat: '全部', btype: '全部' };
  let dedupInput = '';
  let dedupResult = null;

  const douyinSearch = (q) => 'https://www.douyin.com/search/' + encodeURIComponent(q);
  const doubanSearch = (q) => 'https://www.douban.com/search?cat=1002&q=' + encodeURIComponent(q);

  /* ==================== UI ==================== */
  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}
  .ball{position:fixed;right:18px;bottom:86px;width:42px;height:42px;border-radius:50%;background:#fe2c55;color:#fff;
    display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;z-index:2147483646;
    box-shadow:0 4px 14px rgba(0,0,0,.45);user-select:none;transition:transform .15s}
  .ball:hover{transform:scale(1.1)}
  .panel{position:fixed;z-index:2147483646;width:440px;height:min(660px,88vh);background:#17191c;color:#e7e9ea;
    border:1px solid #2c2f33;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden}
  .head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1d2023;cursor:move;user-select:none;border-bottom:1px solid #2c2f33}
  .head .title{font-size:14px;font-weight:700}
  .head .sub{font-size:11px;color:#9aa0a6}
  .head .sp{flex:1}
  .head button{background:#2c2f33;color:#cfd3d7;border:0;border-radius:6px;padding:4px 9px;font-size:12px;cursor:pointer}
  .head button:hover{background:#3a3e43}
  .tabs{display:flex;background:#17191c;border-bottom:1px solid #2c2f33}
  .tabs button{flex:1;background:none;border:0;color:#9aa0a6;padding:9px 0;font-size:13px;cursor:pointer;border-bottom:2px solid transparent}
  .tabs button.on{color:#fff;border-bottom-color:#fe2c55;font-weight:600}
  .bar{padding:8px 10px;border-bottom:1px solid #232629;display:flex;flex-direction:column;gap:6px}
  .bar input[type=text]{width:100%;background:#232629;border:1px solid #2c2f33;border-radius:8px;color:#e7e9ea;padding:7px 10px;font-size:12px;outline:none}
  .bar input[type=text]:focus{border-color:#fe2c55}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
  .chip{font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid #2c2f33;background:#1d2023;color:#9aa0a6;cursor:pointer}
  .chip.on{background:#fe2c55;border-color:#fe2c55;color:#fff}
  .body{flex:1;overflow-y:auto;padding:6px 8px;scrollbar-width:thin;scrollbar-color:#3a3e43 transparent}
  .body::-webkit-scrollbar{width:6px}
  .body::-webkit-scrollbar-thumb{background:#3a3e43;border-radius:3px}
  .row{display:flex;gap:8px;padding:9px 8px;border-bottom:1px solid #202327;border-radius:8px;align-items:flex-start}
  .row:hover{background:#1d2023}
  .row .main{flex:1;min-width:0}
  .row .l1{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:600}
  .row .l1 .yr,.row .l1 .db{font-weight:400;font-size:11px;color:#9aa0a6}
  .row .l1 .db{color:#f5c518}
  .row .l2{font-size:11px;color:#9aa0a6;margin-top:3px;line-height:1.5}
  .row .l3{font-size:11px;color:#6f757b;margin-top:3px}
  .badge{font-size:10px;padding:1px 6px;border-radius:4px;border:1px solid #3a3e43;color:#9aa0a6;font-weight:400}
  .badge.t-jieshuo{color:#7cc4ff;border-color:#2c4a5e}
  .badge.t-yuanpian{color:#7ce2a0;border-color:#2c5e3a}
  .badge.t-pandian{color:#f5c518;border-color:#5e4d2c}
  .badge.t-guanfang{color:#c79bff;border-color:#4a2c5e}
  .badge.t-xiufu{color:#ff9d7c;border-color:#5e3a2c}
  .sat{font-size:10px;padding:1px 6px;border-radius:4px;font-weight:400}
  .sat.s-低{background:#123d24;color:#7ce2a0}
  .sat.s-中{background:#3d3212;color:#f5c518}
  .sat.s-高{background:#3d1212;color:#ff7c7c}
  .done{color:#7ce2a0;font-size:11px}
  .ops{display:flex;flex-direction:column;gap:4px}
  .ops button{background:#232629;border:1px solid #2c2f33;color:#cfd3d7;border-radius:6px;font-size:11px;padding:3px 8px;cursor:pointer;white-space:nowrap}
  .ops button:hover{background:#fe2c55;border-color:#fe2c55;color:#fff}
  .ops button.primary{background:#fe2c55;border-color:#fe2c55;color:#fff}
  .foot{border-top:1px solid #2c2f33;padding:8px 10px;font-size:11px;color:#6f757b;display:flex;gap:6px;align-items:center}
  .foot input{flex:1;background:#232629;border:1px solid #2c2f33;border-radius:6px;color:#e7e9ea;padding:5px 8px;font-size:11px;outline:none}
  .foot .msg{flex:1}
  .msg.ok{color:#7ce2a0}.msg.bad{color:#ff7c7c}
  .empty{padding:30px 0;text-align:center;color:#6f757b;font-size:12px}
  .tip{font-size:10px;color:#6f757b;line-height:1.6}
  a{color:inherit;text-decoration:none}
  `;

  const host = document.createElement('div');
  host.id = 'dmb-host';
  const root = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);

  function rowOpsMovie(i, m, marked) {
    return `
      <div class="ops">
        <button class="primary" data-act="m-search" data-i="${i}">搜全片</button>
        <button data-act="m-jieshuo" data-i="${i}">搜解说</button>
        <button data-act="m-douban" data-i="${i}">豆瓣</button>
        <button data-act="m-copy" data-i="${i}">复制</button>
        <button data-act="m-mark" data-i="${i}">${marked ? '取消做' : '标已做'}</button>
      </div>`;
  }
  function rowOpsBlogger(i, b) {
    return `
      <div class="ops">
        <button class="primary" data-act="b-home" data-i="${i}">去主页</button>
        <button data-act="b-copy" data-i="${i}">复制号</button>
      </div>`;
  }

  function movieRow(i, m) {
    const marked = marks.has(m.t);
    return `<div class="row">
      <div class="main">
        <div class="l1"><span>${m.t}</span><span class="yr">${m.y}</span><span class="db">★${m.d}</span>
          <span class="sat s-${m.s}">${m.s}饱和</span>${marked ? '<span class="done">✔已做</span>' : ''}</div>
        <div class="l2">${m.g} · ${m.k}</div>
        <div class="l3">全片渠道：${m.c}</div>
      </div>${rowOpsMovie(i, m, marked)}</div>`;
  }
  function bloggerRow(i, b) {
    const typeMap = { '解说': 't-jieshuo', '原片': 't-yuanpian', '盘点': 't-pandian', '官方': 't-guanfang', '修复': 't-xiufu' };
    return `<div class="row">
      <div class="main">
        <div class="l1"><span>${b.n}</span><span class="yr">${b.f}粉</span><span class="badge ${typeMap[b.t] || ''}">${b.t}</span></div>
        <div class="l2">${b.s}</div>
        <div class="l3">${b.id ? '抖音号：' + b.id : '抖音号未收录，搜索昵称直达'}</div>
      </div>${rowOpsBlogger(i, b)}</div>`;
  }

  function filteredMovies() {
    const q = norm(state.q);
    return MOVIES.map((m, i) => ({ m, i }))
      .filter(({ m }) => (state.region === '全部' || m.r === state.region))
      .filter(({ m }) => (state.sat === '全部' || m.s === state.sat))
      .filter(({ m }) => !q || norm(m.t + m.g + m.k + m.c).includes(q));
  }
  function filteredBloggers() {
    const q = norm(state.q);
    return BLOGGERS.map((b, i) => ({ b, i }))
      .filter(({ b }) => (state.btype === '全部' || b.t === state.btype))
      .filter(({ b }) => !q || norm(b.n + b.s + (b.id || '')).includes(q));
  }

  function render() {
    const isMovie = state.tab === 'movie';
    const chipsRegion = ['全部', '欧美', '华语', '日韩'].map(x =>
      `<span class="chip ${state.region === x ? 'on' : ''}" data-chip="region" data-v="${x}">${x}</span>`).join('');
    const chipsSat = ['全部', '低', '中', '高'].map(x =>
      `<span class="chip ${state.sat === x ? 'on' : ''}" data-chip="sat" data-v="${x}">${x === '全部' ? '饱和度' : x + '饱和'}</span>`).join('');
    const typeList = ['全部', '解说', '原片', '盘点', '官方', '修复'];
    const chipsType = typeList.map(x =>
      `<span class="chip ${state.btype === x ? 'on' : ''}" data-chip="btype" data-v="${x}">${x}</span>`).join('');

    let listHtml = '';
    if (isMovie) {
      const arr = filteredMovies();
      listHtml = arr.length
        ? arr.map(({ m, i }) => movieRow(i, m)).join('')
        : '<div class="empty">没有匹配的影片，换个关键词试试</div>';
    } else {
      const arr = filteredBloggers();
      listHtml = arr.length
        ? arr.map(({ b, i }) => bloggerRow(i, b)).join('')
        : '<div class="empty">没有匹配的博主，换个关键词试试</div>';
    }

    const dedupMsg = dedupResult === null
      ? '<span class="tip">输入片名回车查重：判断你想切的片是否已在片单/已标记</span>'
      : dedupResult
        ? '<span class="msg bad">⚠ 已在片单中（避免重复）</span>'
        : '<span class="msg ok">✔ 不在片单中，可作为新选题</span>';

    root.querySelector('.panel').innerHTML = `
      <div class="head" id="dmb-drag">
        <span class="title">🎬 切片助手</span>
        <span class="sub">博主 ${BLOGGERS.length} · 片单 ${MOVIES.length} · 数据 ${DATA.updatedAt}</span>
        <span class="sp"></span>
        <button data-act="export">导出</button>
        <button data-act="close">✕</button>
      </div>
      <div class="tabs">
        <button class="${isMovie ? 'on' : ''}" data-act="tab-movie">片单（高清全片）</button>
        <button class="${isMovie ? '' : 'on'}" data-act="tab-blogger">博主库</button>
      </div>
      <div class="bar">
        <input type="text" id="dmb-q" placeholder="${isMovie ? '搜索片名 / 类型 / 卖点 / 渠道…' : '搜索博主 / 风格 / 抖音号…'}" value="${state.q.replace(/"/g, '&quot;')}">
        <div class="chips">${isMovie ? (chipsRegion + chipsSat) : chipsType}</div>
      </div>
      <div class="body">${listHtml}</div>
      ${isMovie ? `<div class="foot"><input type="text" id="dmb-dedup" placeholder="片名查重，回车执行" value="${dedupInput.replace(/"/g, '&quot;')}">${dedupMsg}</div>` : ''}
    `;
    bindPanel();
  }

  function bindPanel() {
    const q = root.querySelector('#dmb-q');
    if (q) {
      q.addEventListener('input', () => { state.q = q.value; renderListOnly(); });
    }
    const dd = root.querySelector('#dmb-dedup');
    if (dd) {
      dd.addEventListener('input', () => { dedupInput = dd.value; });
      dd.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const k = norm(dd.value);
        dedupResult = k ? MOVIES.some(m => norm(m.t) === k) : null;
        render();
      });
    }
    const drag = root.querySelector('#dmb-drag');
    if (drag) makeDraggable(drag);
  }

  // 输入时只重绘列表，避免搜索框失焦
  function renderListOnly() {
    const body = root.querySelector('.body');
    if (!body) return;
    const isMovie = state.tab === 'movie';
    if (isMovie) {
      const arr = filteredMovies();
      body.innerHTML = arr.length ? arr.map(({ m, i }) => movieRow(i, m)).join('') : '<div class="empty">没有匹配的影片</div>';
    } else {
      const arr = filteredBloggers();
      body.innerHTML = arr.length ? arr.map(({ b, i }) => bloggerRow(i, b)).join('') : '<div class="empty">没有匹配的博主</div>';
    }
  }

  function toggleMark(title) {
    if (marks.has(title)) marks.delete(title); else marks.add(title);
    gmSet(KEY_MARKS, [...marks]);
  }

  function exportJSON() {
    const payload = {
      exportedAt: new Date().toISOString(),
      dataUpdatedAt: DATA.updatedAt,
      bloggers: BLOGGERS,
      movies: MOVIES.map(m => ({ ...m, marked: marks.has(m.t) })),
    };
    const json = JSON.stringify(payload, null, 2);
    copyText(json);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'douyin-movie-tools-' + Date.now() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    } catch (e) {}
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],[data-chip]');
    if (!t) return;
    const act = t.dataset.act;
    const chip = t.dataset.chip;
    const i = t.dataset.i !== undefined ? Number(t.dataset.i) : -1;

    if (chip) {
      if (chip === 'region') state.region = t.dataset.v;
      if (chip === 'sat') state.sat = t.dataset.v;
      if (chip === 'btype') state.btype = t.dataset.v;
      render(); return;
    }
    switch (act) {
      case 'tab-movie': state.tab = 'movie'; render(); break;
      case 'tab-blogger': state.tab = 'blogger'; render(); break;
      case 'close': hide(); break;
      case 'export': exportJSON(); break;
      case 'm-search': {
        const m = MOVIES[i];
        window.open(douyinSearch(m.t + ' 完整版'), '_blank', 'noreferrer');
        break;
      }
      case 'm-jieshuo': {
        const m = MOVIES[i];
        window.open(douyinSearch(m.t + ' 解说'), '_blank', 'noreferrer');
        break;
      }
      case 'm-douban': window.open(doubanSearch(MOVIES[i].t), '_blank', 'noreferrer'); break;
      case 'm-copy': copyText(MOVIES[i].t); flash(t, '已复制'); break;
      case 'm-mark': toggleMark(MOVIES[i].t); renderListOnly(); break;
      case 'b-home': {
        const b = BLOGGERS[i];
        window.open(douyinSearch(b.n), '_blank', 'noreferrer');
        break;
      }
      case 'b-copy': {
        const b = BLOGGERS[i];
        copyText(b.id || b.n); flash(t, b.id ? '已复制抖音号' : '无抖音号，已复制昵称');
        break;
      }
    }
  });

  function flash(btn, txt) {
    const old = btn.textContent;
    btn.textContent = txt;
    setTimeout(() => { btn.textContent = old; }, 900);
  }

  /* 拖拽 + 显隐 */
  function makeDraggable(head) {
    const panel = root.querySelector('.panel');
    head.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = panel.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      const move = (ev) => {
        panel.style.left = Math.max(0, ev.clientX - ox) + 'px';
        panel.style.top = Math.max(0, ev.clientY - oy) + 'px';
        panel.style.right = 'auto';
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        const r2 = panel.getBoundingClientRect();
        gmSet(KEY_POS, { left: r2.left, top: r2.top });
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  }

  let visible = false;
  function show() {
    const panel = root.querySelector('.panel');
    const ball = root.querySelector('.ball');
    const pos = gmGet(KEY_POS, null);
    panel.style.display = 'flex';
    if (pos && pos.left != null) {
      panel.style.left = Math.min(pos.left, window.innerWidth - 120) + 'px';
      panel.style.top = Math.min(pos.top, window.innerHeight - 80) + 'px';
      panel.style.right = 'auto';
    }
    ball.style.display = 'none';
    visible = true;
  }
  function hide() {
    const panel = root.querySelector('.panel');
    const ball = root.querySelector('.ball');
    panel.style.display = 'none';
    ball.style.display = 'flex';
    visible = false;
  }

  function mount() {
    root.querySelector('.panel')?.remove();
    root.querySelector('.ball')?.remove();

    const panel = document.createElement('div');
    panel.className = 'panel';
    panel.style.display = 'none';
    panel.style.left = (window.innerWidth - 470) + 'px';
    panel.style.top = '60px';
    root.appendChild(panel);

    const ball = document.createElement('div');
    ball.className = 'ball';
    ball.title = '电影切片助手（Alt+D）';
    ball.textContent = '🎬';
    ball.addEventListener('click', show);
    root.appendChild(ball);

    render();
  }

  document.addEventListener('keydown', (e) => {
    if (e.altKey && (e.key === 'd' || e.key === 'D')) { visible ? hide() : show(); }
  });

  // SPA 防护：DOM 被框架清掉时自动重挂
  setInterval(() => {
    if (!host.isConnected) document.documentElement.appendChild(host);
  }, 4000);

  function boot() {
    try {
      document.documentElement.appendChild(host);
      mount();
      console.log('[电影切片助手] v1.1.1 已加载 — 右下角 🎬 悬浮球或 Alt+D 打开面板');
    } catch (err) {
      console.error('[电影切片助手] 初始化失败:', err);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
