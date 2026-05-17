/**
 * 文件名称：src/services/name-service.js
 * 文件作用：姓名解析模块，包含笔画计算、五行分析、三才配置等逻辑。
 */

/**
 * 常用汉字笔画数（简繁通用）
 */
const STROKE_COUNT = {
  '一': 1, '二': 2, '三': 3, '四': 5, '五': 4, '六': 4, '七': 2, '八': 2, '九': 2, '十': 2,
  '人': 2, '大': 3, '小': 3, '口': 3, '手': 4, '山': 3, '水': 4, '火': 4, '土': 3, '金': 8,
  '木': 4, '日': 4, '月': 4, '星': 9, '风': 9, '雨': 8, '雷': 13, '电': 5, '云': 4, '天': 4,
  '地': 6, '中': 4, '国': 8, '王': 4, '李': 7, '张': 7, '刘': 6, '陈': 7, '杨': 7, '黄': 11,
  '赵': 9, '周': 8, '吴': 7, '徐': 10, '孙': 6, '马': 3, '朱': 6, '胡': 9, '林': 8, '郭': 10,
  '何': 7, '罗': 8, '高': 10, '郑': 8, '梁': 11, '谢': 12, '宋': 7, '唐': 10, '许': 6, '韩': 12,
  '冯': 5, '邓': 4, '曹': 11, '彭': 12, '曾': 12, '萧': 11, '田': 5, '董': 12, '袁': 10, '潘': 15,
  '于': 3, '蒋': 12, '蔡': 17, '余': 7, '杜': 7, '叶': 5, '程': 12, '苏': 7, '魏': 17, '吕': 6,
  '丁': 2, '任': 6, '沈': 8, '姚': 9, '卢': 5, '姜': 9, '崔': 11, '钟': 17, '谭': 19, '陆': 10,
  '汪': 7, '范': 8, '金': 8, '石': 5, '廖': 14, '贾': 13, '夏': 10, '韦': 9, '傅': 12, '方': 4,
  '白': 5, '邹': 12, '孟': 8, '熊': 14, '秦': 10, '邱': 7, '江': 6, '尹': 4, '薛': 19, '闫': 6,
  '段': 9, '雷': 13, '侯': 9, '龙': 16, '史': 5, '陶': 10, '黎': 15, '贺': 12, '顾': 21, '毛': 4,
  '郝': 9, '龚': 22, '邵': 7, '万': 3, '钱': 16, '严': 19, '覃': 12, '武': 8, '戴': 17, '莫': 13,
  '孔': 4, '向': 6, '汤': 6, '常': 11, '温': 12, '康': 11, '施': 9, '文': 4, '牛': 4, '樊': 15,
  '葛': 15, '邢': 6, '安': 6, '齐': 6, '易': 8, '乔': 6, '伍': 6, '庞': 19, '颜': 18, '倪': 10,
  '庄': 6, '聂': 18, '章': 11, '鲁': 15, '岳': 8, '翟': 14, '殷': 10, '詹': 13, '申': 5, '欧': 8,
  '耿': 10, '关': 6, '兰': 5, '焦': 12, '俞': 9, '左': 5, '柳': 9, '甘': 5, '祝': 10, '包': 5,
  '宁': 5, '尚': 8, '符': 11, '舒': 12, '阮': 6, '柯': 9, '纪': 6, '梅': 11, '童': 12, '凌': 10,
  '毕': 6, '单': 8, '季': 8, '裴': 14, '霍': 16, '涂': 11, '成': 6, '苗': 8, '谷': 7, '盛': 11,
  '曲': 6, '翁': 10, '冉': 5, '骆': 16, '蓝': 13, '路': 13, '辛': 7, '靳': 13, '管': 14, '柴': 10,
  '蒙': 13, '鲍': 13, '华': 6, '喻': 12, '祁': 6, '蒲': 13, '房': 8, '滕': 14, '屈': 8, '饶': 9,
  '解': 13, '牟': 6, '艾': 5, '尤': 4, '阳': 6, '时': 7, '穆': 16, '农': 6, '司': 5, '卓': 8,
  '古': 5, '吉': 6, '缪': 17, '简': 18, '项': 12, '连': 7, '麦': 7, '褚': 13, '娄': 9, '窦': 13,
  '戚': 11, '岑': 7, '景': 12, '党': 10, '宫': 9, '费': 12, '卜': 2, '冷': 7, '晏': 10, '席': 10,
  '卫': 6, '米': 6, '柏': 9, '宗': 8, '翟': 14, '桂': 10, '全': 6, '应': 7, '臧': 14, '闵': 7,
  '苟': 8, '邬': 6, '边': 5, '卞': 4, '姬': 10, '师': 6, '和': 8, '仇': 4, '栾': 10, '隋': 11,
  '商': 11, '刁': 2, '沙': 7, '巫': 7, '寇': 11, '桑': 10, '郎': 8, '甄': 13, '丛': 5, '仲': 6,
  '虞': 13, '敖': 10, '巩': 6, '明': 8, '佘': 7, '池': 6, '查': 9, '麻': 11, '苑': 8, '郁': 8,
  '胥': 9, '南': 9, '浦': 10, '厉': 5, '伊': 6, '封': 9, '谈': 15, '匡': 6, '鞠': 17, '惠': 12,
  '荆': 9, '乐': 5, '冀': 16, '郁': 8, '胥': 9, '南': 9, '浦': 10, '厉': 5, '伊': 6, '封': 9,
  '谈': 15, '匡': 6, '鞠': 17, '惠': 12, '荆': 9, '乐': 5, '冀': 16
};

/**
 * 五行与数字对应
 */
const NUMBER_ELEMENTS = {
  1: '水', 2: '火', 3: '木', 4: '金', 5: '土',
  6: '水', 7: '火', 8: '木', 9: '金', 0: '土'
};

/**
 * 五行相生相克
 */
const ELEMENT_RELATIONS = {
  '金': { generates: '水', restricts: '木' },
  '木': { generates: '火', restricts: '土' },
  '水': { generates: '木', restricts: '火' },
  '火': { generates: '土', restricts: '金' },
  '土': { generates: '金', restricts: '水' }
};

/**
 * 三才配置表
 */
const SANCAI_TABLE = {
  '木木木': { grade: '吉', description: '性情温厚平静，一般与同事和朋友的关系好，并具有努力奋斗不屈不挠的精神' },
  '木木火': { grade: '吉', description: '成功运佳，境遇安定，配置吉。唯数理之故易遭病难、家庭不幸等烦恼' },
  '木木土': { grade: '吉', description: '成功顺调，无障碍而向上发展，基础境遇也得安泰，终生享受幸福繁荣长寿的吉配' },
  '木木金': { grade: '凶', description: '虽有成功运，多受环境或他人所迫害，有变动转移，难得平安，受部下的损害劳烦' },
  '木木水': { grade: '平', description: '一时虽可以发展，但基础不稳，易生急变急祸，有病难。男性克妻' },
  '木火木': { grade: '吉', description: '得上下惠助，顺调成功发展，基础强固，境遇安泰。子孙繁荣，心身健康而获得幸福及长寿的配置' },
  '木火火': { grade: '平', description: '虽有一时的顺调发展，基础不安定致家庭突变，为不幸，易患脑及呼吸器官之疾' },
  '木火土': { grade: '吉', description: '受上司的引进，得成功顺调发展，基础强固，身心平安，能得长寿，幸福理想' },
  '木火金': { grade: '平', description: '虽有一时的成功，但因基础不稳，易生突发之灾变，尤其易遭难急死' },
  '木火水': { grade: '凶', description: '非常不安定的命运数，易生意外之灾变，有失生命之虑，易患脑及血管之疾' },
  '木土木': { grade: '平', description: '成功运不佳，颇为消极，不易达到目的，或身心过劳而瘦弱，或陷于不测之灾' },
  '木土火': { grade: '平', description: '乏成功运，有不平不满的念头，易患呼吸器官及肠胃疾病，但数理良好者，多有进展成功' },
  '木土土': { grade: '平', description: '向上进取容易成功而富贵，基础犹如立于磐石，泰然安康，心身健康，得享长寿' },
  '木土金': { grade: '凶', description: '境遇不安定，屡次变化，漂浮不定，易患胃肠疾病。虽有才智与毅力，也难有作为' },
  '木土水': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '木金木': { grade: '凶', description: '成功运被压抑，不易成功，有突发灾祸，易有病弱之象' },
  '木金火': { grade: '凶', description: '成功运不佳，基础不稳，易生神经衰弱及呼吸器官疾病等，甚至会发狂自杀' },
  '木金土': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '木金金': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '木金水': { grade: '凶', description: '有异常大成功者，名利双收，但大都陷于病弱短命或流离失所' },
  '木水木': { grade: '平', description: '虽可顺利成功发展，但终流亡失败，多发生困难困苦心劳，有变动、病难、短命之虑' },
  '木水火': { grade: '凶', description: '绝对不安定，多遇小人陷害，身心过劳，基础不稳，易遭意外之灾' },
  '木水土': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '木水金': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '木水水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '火木木': { grade: '吉', description: '得上下惠助，顺调成功发展，基础强固，境遇安泰，子孙繁荣，心身健康而获得幸福及长寿' },
  '火木火': { grade: '吉', description: '成功运佳，境遇安定，配置吉，唯数理之故易遭病难、家庭不幸等烦恼' },
  '火木木': { grade: '吉', description: '得上下惠助，顺调成功发展，基础强固，境遇安泰，子孙繁荣，心身健康而获得幸福及长寿' },
  '火木土': { grade: '吉', description: '受上司的引进，得成功顺调发展，基础强固，身心平安，能得长寿，幸福理想' },
  '火木金': { grade: '平', description: '虽有一时的成功，但因基础不稳，易生突发之灾变，尤其易遭难急死' },
  '火木水': { grade: '凶', description: '非常不安定的命运数，易生意外之灾变，有失生命之虑，易患脑及血管之疾' },
  '火火木': { grade: '平', description: '虽有一时的顺调发展，基础不安定致家庭突变，为不幸，易患脑及呼吸器官之疾' },
  '火火火': { grade: '凶', description: '极度不安定，易生意外灾祸，易患心脑血管疾病' },
  '火火土': { grade: '吉', description: '外表吉祥，虽可成功发达，但过于急迫，且缺乏忍耐力，因而易生分离作用' },
  '火火金': { grade: '凶', description: '一时虽可成功，但内心充满辛苦烦恼，易受迫害，时常不安' },
  '火火水': { grade: '凶', description: '非常不安定，易生意外灾祸，易患心脑血管疾病' },
  '火土木': { grade: '平', description: '乏成功运，有不平不满的念头，易患呼吸器官及肠胃疾病，但数理良好者，多有进展成功' },
  '火土火': { grade: '吉', description: '得上级提拔，享父母余德，易成功，心身健全，得长寿享荣誉' },
  '火土土': { grade: '吉', description: '得上级提拔，享父母余德，易成功，心身健全，得长寿享荣誉' },
  '火土金': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '火土水': { grade: '平', description: '成功运不佳，颇为消极，不易达到目的，或身心过劳而瘦弱，或陷于不测之灾' },
  '火金木': { grade: '凶', description: '成功运被压抑，不易成功，有突发灾祸，易有病弱之象' },
  '火金火': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '火金土': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '火金金': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '火金水': { grade: '凶', description: '有异常大成功者，名利双收，但大都陷于病弱短命或流离失所' },
  '火水木': { grade: '凶', description: '绝对不安定，多遇小人陷害，身心过劳，基础不稳，易遭意外之灾' },
  '火水火': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '火水土': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '火水金': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '火水水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '土木木': { grade: '吉', description: '成功顺调，无障碍而向上发展，基础境遇也得安泰，终生享受幸福繁荣长寿的吉配' },
  '土木火': { grade: '吉', description: '得上级提拔，享父母余德，易成功，心身健全，得长寿享荣誉' },
  '土木土': { grade: '吉', description: '向上进取容易成功而富贵，基础犹如立于磐石，泰然安康，心身健康，得享长寿' },
  '土木金': { grade: '平', description: '虽可顺利成功发展，但终流亡失败，多发生困难困苦心劳，有变动、病难、短命之虑' },
  '土木水': { grade: '凶', description: '成功运不佳，颇为消极，不易达到目的，或身心过劳而瘦弱，或陷于不测之灾' },
  '土火木': { grade: '吉', description: '受上司的引进，得成功顺调发展，基础强固，身心平安，能得长寿，幸福理想' },
  '土火火': { grade: '吉', description: '外表吉祥，虽可成功发达，但过于急迫，且缺乏忍耐力，因而易生分离作用' },
  '土火土': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '土火金': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '土火水': { grade: '平', description: '成功运不佳，颇为消极，不易达到目的，或身心过劳而瘦弱，或陷于不测之灾' },
  '土土木': { grade: '吉', description: '向上进取容易成功而富贵，基础犹如立于磐石，泰然安康，心身健康，得享长寿' },
  '土土火': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '土土土': { grade: '吉', description: '成功运佳，境遇安定，配置吉，唯数理之故易遭病难、家庭不幸等烦恼' },
  '土土金': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '土土水': { grade: '平', description: '虽可顺利成功发展，但终流亡失败，多发生困难困苦心劳，有变动、病难、短命之虑' },
  '土金木': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '土金火': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '土金土': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '土金金': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '土金水': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '土水木': { grade: '平', description: '虽可顺利成功发展，但终流亡失败，多发生困难困苦心劳，有变动、病难、短命之虑' },
  '土水火': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '土水土': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '土水金': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '土水水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '金木木': { grade: '凶', description: '虽有成功运，多受环境或他人所迫害，有变动转移，难得平安，受部下的损害劳烦' },
  '金木火': { grade: '凶', description: '成功运不佳，基础不稳，易生神经衰弱及呼吸器官疾病等，甚至会发狂自杀' },
  '金木土': { grade: '凶', description: '境遇不安定，屡次变化，漂浮不定，易患胃肠疾病。虽有才智与毅力，也难有作为' },
  '金木金': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '金木水': { grade: '凶', description: '有异常大成功者，名利双收，但大都陷于病弱短命或流离失所' },
  '金火木': { grade: '平', description: '虽有一时的成功，但因基础不稳，易生突发之灾变，尤其易遭难急死' },
  '金火火': { grade: '凶', description: '一时虽可成功，但内心充满辛苦烦恼，易受迫害，时常不安' },
  '金火土': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '金火金': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '金火水': { grade: '凶', description: '有异常大成功者，名利双收，但大都陷于病弱短命或流离失所' },
  '金土木': { grade: '凶', description: '境遇不安定，屡次变化，漂浮不定，易患胃肠疾病。虽有才智与毅力，也难有作为' },
  '金土火': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '金土土': { grade: '吉', description: '向上进取容易成功而富贵，基础犹如立于磐石，泰然安康，心身健康，得享长寿' },
  '金土金': { grade: '吉', description: '承蒙上师引进易获成功发展，基础坚固，心身健全，繁荣隆昌，得长寿幸福' },
  '金土水': { grade: '平', description: '虽可顺利成功发展，但终流亡失败，多发生困难困苦心劳，有变动、病难、短命之虑' },
  '金金木': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '金金火': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '金金土': { grade: '平', description: '成功运虽不佳，但只要肯努力，也可获得相当的发展，惟易心身过劳而招致不幸之病' },
  '金金金': { grade: '凶', description: '成功运不佳，顽固过刚，易生不和及争论，陷于非难，遭难，孤单甚至损害大脑' },
  '金金水': { grade: '凶', description: '有异常大成功者，名利双收，但大都陷于病弱短命或流离失所' },
  '金水木': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '金水火': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '金水土': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '金水金': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '金水水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水木木': { grade: '平', description: '一时虽可以发展，但基础不稳，易生急变急祸，有病难。男性克妻' },
  '水木火': { grade: '凶', description: '绝对不安定，多遇小人陷害，身心过劳，基础不稳，易遭意外之灾' },
  '水木土': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '水木金': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '水木水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水火木': { grade: '凶', description: '非常不安定的命运数，易生意外之灾变，有失生命之虑，易患脑及血管之疾' },
  '水火火': { grade: '凶', description: '非常不安定，易生意外灾祸，易患心脑血管疾病' },
  '水火土': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '水火金': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '水火水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水土木': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '水土火': { grade: '平', description: '成功运不佳，颇为消极，不易达到目的，或身心过劳而瘦弱，或陷于不测之灾' },
  '水土土': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '水土金': { grade: '平', description: '一时可以成功，但会逐渐崩破而归于失败，基础易生突变，遭遇病难和灾祸' },
  '水土水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水金木': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '水金火': { grade: '凶', description: '成功运被压抑，不能有所伸张，尤其容易遭遇急变、没落及招来不测之死' },
  '水金土': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '水金金': { grade: '平', description: '虽可获得发展，成功运佳，但家境不稳，易生变动，有眼前的迫害，心身过劳' },
  '水金水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水水木': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水水火': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水水土': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水水金': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' },
  '水水水': { grade: '凶', description: '易生急变死亡之灾，或失妻子，生活困苦' }
};

/**
 * 计算单个汉字笔画数
 */
function calculateStroke(char) {
  if (STROKE_COUNT[char]) {
    return STROKE_COUNT[char];
  }
  // 默认按Unicode编码估算
  const code = char.charCodeAt(0);
  if (code >= 0x4E00 && code <= 0x9FFF) {
    // 常用汉字平均笔画约10画
    return 10;
  }
  return 1;
}

/**
 * 计算姓名笔画数
 */
function calculateNameStrokes(name) {
  if (!name || typeof name !== 'string') {
    return { total: 0, surname: 0, given: 0 };
  }
  
  const chars = name.split('');
  let total = 0;
  let surname = 0;
  let given = 0;
  
  if (chars.length >= 1) {
    surname = calculateStroke(chars[0]);
    total += surname;
  }
  
  if (chars.length >= 2) {
    for (let i = 1; i < chars.length; i++) {
      const stroke = calculateStroke(chars[i]);
      given += stroke;
      total += stroke;
    }
  }
  
  return { total, surname, given };
}

/**
 * 获取数字对应的五行
 */
function getElementFromNumber(num) {
  const lastDigit = num % 10;
  return NUMBER_ELEMENTS[lastDigit];
}

/**
 * 分析三才配置
 */
function analyzeSancai(surname, given) {
  const sky = Math.floor(surname / 10) % 10 || surname % 10;
  const person = Math.floor(given / 10) % 10 || given % 10;
  const earth = ((surname + given) % 100) % 10;
  
  const skyElement = getElementFromNumber(sky);
  const personElement = getElementFromNumber(person);
  const earthElement = getElementFromNumber(earth);
  
  const sancaiKey = skyElement + personElement + earthElement;
  const sancaiInfo = SANCAI_TABLE[sancaiKey] || { grade: '平', description: '三才配置一般' };
  
  return {
    skyElement,
    personElement,
    earthElement,
    sancaiKey,
    ...sancaiInfo
  };
}

/**
 * 分析五行分布
 */
function analyzeElements(strokes) {
  const elements = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
  
  // 根据笔画数分析五行
  const numbers = [strokes.surname, strokes.given, strokes.total];
  
  numbers.forEach(num => {
    const element = getElementFromNumber(num);
    if (element) {
      elements[element]++;
    }
  });
  
  return elements;
}

/**
 * 构建姓名解读
 */
export function buildNameInterpretation(answers) {
  const fullName = answers.fullName || '';
  
  if (!fullName || fullName.trim().length === 0) {
    return {
      coreResult: '请提供姓名以便解读',
      analysis: [],
      advice: []
    };
  }
  
  const strokes = calculateNameStrokes(fullName);
  const sancai = analyzeSancai(strokes.surname, strokes.given);
  const elements = analyzeElements(strokes);
  
  const analysis = [];
  
  analysis.push({
    title: '笔画分析',
    content: `姓名：${fullName}，总笔画：${strokes.total}画（姓：${strokes.surname}画，名：${strokes.given}画）`
  });
  
  analysis.push({
    title: '三才配置',
    content: `天格(${sancai.skyElement})-人格(${sancai.personElement})-地格(${sancai.earthElement})，配置等级：${sancai.grade}。${sancai.description}`
  });
  
  analysis.push({
    title: '五行分布',
    content: `金${elements['金']}、木${elements['木']}、水${elements['水']}、火${elements['火']}、土${elements['土']}。${describeElementBalance(elements)}`
  });
  
  const advice = [
    `姓名总笔画${strokes.total}画，笔画数理${judgeStrokeLuck(strokes.total)}`,
    `三才配置${sancai.grade === '吉' ? '吉祥' : sancai.grade === '凶' ? '凶险' : '一般'}，${sancai.grade === '吉' ? '宜保持' : '可适当调整'}`,
    `五行${describeElementBalance(elements)}，建议${getElementAdvice(elements)}`
  ];
  
  return {
    coreResult: `${fullName}，总笔画${strokes.total}画，三才${sancai.grade}`,
    analysis,
    advice
  };
}

/**
 * 判断笔画数理吉凶
 */
function judgeStrokeLuck(total) {
  const luckyNumbers = [1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 57, 61, 63, 65, 67, 68, 81];
  
  if (luckyNumbers.includes(total)) {
    return '吉祥';
  }
  
  const unluckyNumbers = [2, 4, 9, 10, 12, 14, 19, 20, 22, 26, 27, 28, 34, 36, 38, 40, 42, 43, 44, 46, 49, 50, 53, 54, 55, 56, 58, 59, 60, 62, 64, 66, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80];
  
  if (unluckyNumbers.includes(total)) {
    return '凶';
  }
  
  return '一般';
}

/**
 * 描述五行平衡情况
 */
function describeElementBalance(elements) {
  const counts = Object.values(elements);
  const maxCount = Math.max(...counts);
  const minCount = Math.min(...counts);
  
  if (maxCount - minCount <= 1) {
    return '五行均衡';
  }
  
  const dominant = Object.entries(elements).filter(([, count]) => count === maxCount).map(([elem]) => elem);
  const weak = Object.entries(elements).filter(([, count]) => count === minCount).map(([elem]) => elem);
  
  let result = '';
  if (dominant.length > 0) {
    result += `${dominant.join('')}偏旺`;
  }
  if (weak.length > 0) {
    result += `${result ? '，' : ''}${weak.join('')}偏弱`;
  }
  
  return result || '五行分布较均衡';
}

/**
 * 根据五行给出建议
 */
function getElementAdvice(elements) {
  const maxCount = Math.max(...Object.values(elements));
  const dominant = Object.entries(elements).filter(([, count]) => count === maxCount).map(([elem]) => elem);
  
  if (dominant.length === 0) {
    return '保持平衡即可';
  }
  
  const advices = {
    '金': '可多接触火元素（红色、南方）调和',
    '木': '可多接触金元素（白色、西方）制衡',
    '水': '可多接触土元素（黄色、中央）稳定',
    '火': '可多接触水元素（黑色、北方）降温',
    '土': '可多接触木元素（绿色、东方）疏通'
  };
  
  return dominant.map(elem => advices[elem] || '').join('；');
}
