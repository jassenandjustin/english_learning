import type { Word, Book } from '@/types'
import { DK_WORDS, DK_BOOKS } from '@/data/dkData'

// ============ 单词库（与后端 seed 同步，8 分类 × 3 等级，共 141 词） ============
export const MOCK_WORDS: Word[] = [
  // ─── Level 1 · 动物 (10) ───
  { id: 'w1',  word: 'Cat',    translation: '猫',       phonetic: '/kæt/',         audioUrl: 'mock://cat',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w2',  word: 'Dog',    translation: '狗',       phonetic: '/dɒɡ/',         audioUrl: 'mock://dog',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w3',  word: 'Pig',    translation: '猪',       phonetic: '/pɪɡ/',         audioUrl: 'mock://pig',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w4',  word: 'Bird',   translation: '鸟',       phonetic: '/bɜːrd/',       audioUrl: 'mock://bird',   imageUrl: '', category: 'animals', level: 1 },
  { id: 'w5',  word: 'Fish',   translation: '鱼',       phonetic: '/fɪʃ/',         audioUrl: 'mock://fish',   imageUrl: '', category: 'animals', level: 1 },
  { id: 'w6',  word: 'Duck',   translation: '鸭子',     phonetic: '/dʌk/',          audioUrl: 'mock://duck',   imageUrl: '', category: 'animals', level: 1 },
  { id: 'w7',  word: 'Cow',    translation: '牛',       phonetic: '/kaʊ/',          audioUrl: 'mock://cow',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w8',  word: 'Hen',    translation: '母鸡',     phonetic: '/hɛn/',          audioUrl: 'mock://hen',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w9',  word: 'Fox',    translation: '狐狸',     phonetic: '/fɒks/',         audioUrl: 'mock://fox',    imageUrl: '', category: 'animals', level: 1 },
  { id: 'w10', word: 'Bear',   translation: '熊',       phonetic: '/bɛər/',         audioUrl: 'mock://bear',   imageUrl: '', category: 'animals', level: 1 },

  // ─── Level 1 · 颜色 (8) ───
  { id: 'w11', word: 'Red',    translation: '红色',     phonetic: '/rɛd/',          audioUrl: 'mock://red',    imageUrl: '', category: 'colors', level: 1 },
  { id: 'w12', word: 'Blue',   translation: '蓝色',     phonetic: '/bluː/',         audioUrl: 'mock://blue',   imageUrl: '', category: 'colors', level: 1 },
  { id: 'w13', word: 'Yellow', translation: '黄色',     phonetic: '/ˈjɛl.oʊ/',      audioUrl: 'mock://yellow', imageUrl: '', category: 'colors', level: 1 },
  { id: 'w14', word: 'Green',  translation: '绿色',     phonetic: '/ɡriːn/',        audioUrl: 'mock://green',  imageUrl: '', category: 'colors', level: 1 },
  { id: 'w15', word: 'Pink',   translation: '粉色',     phonetic: '/pɪŋk/',         audioUrl: 'mock://pink',   imageUrl: '', category: 'colors', level: 1 },
  { id: 'w16', word: 'Black',  translation: '黑色',     phonetic: '/blæk/',         audioUrl: 'mock://black',  imageUrl: '', category: 'colors', level: 1 },
  { id: 'w17', word: 'White',  translation: '白色',     phonetic: '/waɪt/',         audioUrl: 'mock://white',  imageUrl: '', category: 'colors', level: 1 },
  { id: 'w18', word: 'Purple', translation: '紫色',     phonetic: '/ˈpɜːrp.əl/',    audioUrl: 'mock://purple', imageUrl: '', category: 'colors', level: 1 },

  // ─── Level 1 · 食物 (10) ───
  { id: 'w19', word: 'Apple',     translation: '苹果',   phonetic: '/ˈæp.əl/',       audioUrl: 'mock://apple',     imageUrl: '', category: 'food', level: 1 },
  { id: 'w20', word: 'Banana',    translation: '香蕉',   phonetic: '/bəˈnɑː.nə/',   audioUrl: 'mock://banana',    imageUrl: '', category: 'food', level: 1 },
  { id: 'w21', word: 'Cake',      translation: '蛋糕',   phonetic: '/keɪk/',         audioUrl: 'mock://cake',      imageUrl: '', category: 'food', level: 1 },
  { id: 'w22', word: 'Milk',      translation: '牛奶',   phonetic: '/mɪlk/',         audioUrl: 'mock://milk',      imageUrl: '', category: 'food', level: 1 },
  { id: 'w23', word: 'Egg',       translation: '鸡蛋',   phonetic: '/ɛɡ/',           audioUrl: 'mock://egg',       imageUrl: '', category: 'food', level: 1 },
  { id: 'w24', word: 'Bread',     translation: '面包',   phonetic: '/brɛd/',         audioUrl: 'mock://bread',     imageUrl: '', category: 'food', level: 1 },
  { id: 'w25', word: 'Rice',      translation: '米饭',   phonetic: '/raɪs/',         audioUrl: 'mock://rice',      imageUrl: '', category: 'food', level: 1 },
  { id: 'w26', word: 'Cookie',    translation: '饼干',   phonetic: '/ˈkʊk.i/',      audioUrl: 'mock://cookie',    imageUrl: '', category: 'food', level: 1 },
  { id: 'w27', word: 'Pear',      translation: '梨',     phonetic: '/pɛər/',         audioUrl: 'mock://pear',      imageUrl: '', category: 'food', level: 1 },
  { id: 'w28', word: 'Strawberry',translation: '草莓',   phonetic: '/ˈstrɔːˌbɛr.i/',audioUrl: 'mock://strawberry',imageUrl: '', category: 'food', level: 1 },

  // ─── Level 1 · 身体 (8) ───
  { id: 'w29', word: 'Eye',   translation: '眼睛',     phonetic: '/aɪ/',           audioUrl: 'mock://eye',   imageUrl: '', category: 'body', level: 1 },
  { id: 'w30', word: 'Nose',  translation: '鼻子',     phonetic: '/noʊz/',         audioUrl: 'mock://nose',  imageUrl: '', category: 'body', level: 1 },
  { id: 'w31', word: 'Hand',  translation: '手',       phonetic: '/hænd/',         audioUrl: 'mock://hand',  imageUrl: '', category: 'body', level: 1 },
  { id: 'w32', word: 'Ear',   translation: '耳朵',     phonetic: '/ɪər/',          audioUrl: 'mock://ear',   imageUrl: '', category: 'body', level: 1 },
  { id: 'w33', word: 'Mouth', translation: '嘴巴',     phonetic: '/maʊθ/',         audioUrl: 'mock://mouth', imageUrl: '', category: 'body', level: 1 },
  { id: 'w34', word: 'Foot',  translation: '脚',       phonetic: '/fʊt/',          audioUrl: 'mock://foot',  imageUrl: '', category: 'body', level: 1 },
  { id: 'w35', word: 'Head',  translation: '头',       phonetic: '/hɛd/',          audioUrl: 'mock://head',  imageUrl: '', category: 'body', level: 1 },
  { id: 'w36', word: 'Face',  translation: '脸',       phonetic: '/feɪs/',         audioUrl: 'mock://face',  imageUrl: '', category: 'body', level: 1 },

  // ─── Level 1 · 家人 (7) ───
  { id: 'w37', word: 'Mom',     translation: '妈妈',       phonetic: '/mɒm/',         audioUrl: 'mock://mom',     imageUrl: '', category: 'family', level: 1 },
  { id: 'w38', word: 'Dad',     translation: '爸爸',       phonetic: '/dæd/',          audioUrl: 'mock://dad',     imageUrl: '', category: 'family', level: 1 },
  { id: 'w39', word: 'Baby',    translation: '宝宝',       phonetic: '/ˈbeɪ.bi/',     audioUrl: 'mock://baby',    imageUrl: '', category: 'family', level: 1 },
  { id: 'w40', word: 'Sister',  translation: '姐姐/妹妹',   phonetic: '/ˈsɪs.tər/',    audioUrl: 'mock://sister',  imageUrl: '', category: 'family', level: 1 },
  { id: 'w41', word: 'Brother', translation: '哥哥/弟弟',   phonetic: '/ˈbrʌð.ər/',    audioUrl: 'mock://brother', imageUrl: '', category: 'family', level: 1 },
  { id: 'w42', word: 'Grandma', translation: '奶奶/外婆',   phonetic: '/ˈɡræn.mɑː/',   audioUrl: 'mock://grandma', imageUrl: '', category: 'family', level: 1 },
  { id: 'w43', word: 'Grandpa', translation: '爷爷/外公',   phonetic: '/ˈɡræn.pɑː/',   audioUrl: 'mock://grandpa', imageUrl: '', category: 'family', level: 1 },

  // ─── Level 1 · 数字 (6: 0-5) ───
  { id: 'w44', word: 'Zero',  translation: '零', phonetic: '/ˈzɪər.oʊ/', audioUrl: 'mock://zero',  imageUrl: '', category: 'numbers', level: 1 },
  { id: 'w45', word: 'One',   translation: '一', phonetic: '/wʌn/',  audioUrl: 'mock://one',   imageUrl: '', category: 'numbers', level: 1 },
  { id: 'w46', word: 'Two',   translation: '二', phonetic: '/tuː/',  audioUrl: 'mock://two',   imageUrl: '', category: 'numbers', level: 1 },
  { id: 'w47', word: 'Three', translation: '三', phonetic: '/θriː/', audioUrl: 'mock://three', imageUrl: '', category: 'numbers', level: 1 },
  { id: 'w48', word: 'Four',  translation: '四', phonetic: '/fɔːr/', audioUrl: 'mock://four',  imageUrl: '', category: 'numbers', level: 1 },
  { id: 'w49', word: 'Five',  translation: '五', phonetic: '/faɪv/', audioUrl: 'mock://five',  imageUrl: '', category: 'numbers', level: 1 },

  // ─── Level 1 · 形状 (5) ───
  { id: 'w50', word: 'Circle',   translation: '圆形',   phonetic: '/ˈsɜːk.əl/', audioUrl: 'mock://circle',   imageUrl: '', category: 'shapes', level: 1 },
  { id: 'w51', word: 'Square',   translation: '正方形', phonetic: '/skwɛər/',    audioUrl: 'mock://square',   imageUrl: '', category: 'shapes', level: 1 },
  { id: 'w52', word: 'Star',     translation: '星星',   phonetic: '/stɑːr/',    audioUrl: 'mock://star',     imageUrl: '', category: 'shapes', level: 1 },
  { id: 'w53', word: 'Heart',    translation: '心形',   phonetic: '/hɑːrt/',    audioUrl: 'mock://heart',    imageUrl: '', category: 'shapes', level: 1 },
  { id: 'w54', word: 'Triangle', translation: '三角形', phonetic: '/ˈtraɪˌæŋ.ɡəl/', audioUrl: 'mock://triangle', imageUrl: '', category: 'shapes', level: 1 },

  // ─── Level 1 · 衣服 (5) ───
  { id: 'w55', word: 'Hat',    translation: '帽子',   phonetic: '/hæt/',  audioUrl: 'mock://hat',    imageUrl: '', category: 'clothes', level: 1 },
  { id: 'w56', word: 'Shirt',  translation: '衬衫',   phonetic: '/ʃɜːrt/', audioUrl: 'mock://shirt',  imageUrl: '', category: 'clothes', level: 1 },
  { id: 'w57', word: 'Shoe',   translation: '鞋子',   phonetic: '/ʃuː/',   audioUrl: 'mock://shoe',   imageUrl: '', category: 'clothes', level: 1 },
  { id: 'w58', word: 'Sock',   translation: '袜子',   phonetic: '/sɒk/',   audioUrl: 'mock://sock',   imageUrl: '', category: 'clothes', level: 1 },
  { id: 'w59', word: 'Shorts', translation: '短裤',   phonetic: '/ʃɔːrts/', audioUrl: 'mock://shorts', imageUrl: '', category: 'clothes', level: 1 },

  // ─── Level 2 · 动物 (10) ───
  { id: 'w60', word: 'Elephant', translation: '大象',   phonetic: '/ˈɛl.ɪ.fənt/', audioUrl: 'mock://elephant', imageUrl: '', category: 'animals', level: 2 },
  { id: 'w61', word: 'Lion',      translation: '狮子',   phonetic: '/ˈlaɪ.ən/',     audioUrl: 'mock://lion',      imageUrl: '', category: 'animals', level: 2 },
  { id: 'w62', word: 'Tiger',     translation: '老虎',   phonetic: '/ˈtaɪ.ɡər/',   audioUrl: 'mock://tiger',     imageUrl: '', category: 'animals', level: 2 },
  { id: 'w63', word: 'Monkey',    translation: '猴子',   phonetic: '/ˈmʌŋ.ki/',     audioUrl: 'mock://monkey',    imageUrl: '', category: 'animals', level: 2 },
  { id: 'w64', word: 'Rabbit',    translation: '兔子',   phonetic: '/ˈræb.ɪt/',     audioUrl: 'mock://rabbit',    imageUrl: '', category: 'animals', level: 2 },
  { id: 'w65', word: 'Frog',      translation: '青蛙',   phonetic: '/frɒɡ/',         audioUrl: 'mock://frog',      imageUrl: '', category: 'animals', level: 2 },
  { id: 'w66', word: 'Snake',     translation: '蛇',     phonetic: '/sneɪk/',        audioUrl: 'mock://snake',     imageUrl: '', category: 'animals', level: 2 },
  { id: 'w67', word: 'Horse',     translation: '马',     phonetic: '/hɔːrs/',        audioUrl: 'mock://horse',     imageUrl: '', category: 'animals', level: 2 },
  { id: 'w68', word: 'Sheep',     translation: '绵羊',   phonetic: '/ʃiːp/',         audioUrl: 'mock://sheep',     imageUrl: '', category: 'animals', level: 2 },
  { id: 'w69', word: 'Goat',      translation: '山羊',   phonetic: '/ɡoʊt/',          audioUrl: 'mock://goat',      imageUrl: '', category: 'animals', level: 2 },

  // ─── Level 2 · 颜色 (2) ───
  { id: 'w70', word: 'Silver', translation: '银色', phonetic: '/ˈsɪlv.ər/', audioUrl: 'mock://silver', imageUrl: '', category: 'colors', level: 2 },
  { id: 'w71', word: 'Gold',   translation: '金色', phonetic: '/ɡoʊld/',    audioUrl: 'mock://gold',   imageUrl: '', category: 'colors', level: 2 },

  // ─── Level 2 · 食物 (8) ───
  { id: 'w72', word: 'Orange',     translation: '橙子',   phonetic: '/ˈɒr.ɪndʒ/',         audioUrl: 'mock://orange',     imageUrl: '', category: 'food', level: 2 },
  { id: 'w73', word: 'Grape',      translation: '葡萄',   phonetic: '/ɡreɪp/',            audioUrl: 'mock://grape',      imageUrl: '', category: 'food', level: 2 },
  { id: 'w74', word: 'Watermelon',  translation: '西瓜',   phonetic: '/ˈwɔː.tərˌmɛl.ən/', audioUrl: 'mock://watermelon', imageUrl: '', category: 'food', level: 2 },
  { id: 'w75', word: 'Cheese',      translation: '奶酪',   phonetic: '/tʃiːz/',            audioUrl: 'mock://cheese',     imageUrl: '', category: 'food', level: 2 },
  { id: 'w76', word: 'Soup',        translation: '汤',     phonetic: '/suːp/',             audioUrl: 'mock://soup',       imageUrl: '', category: 'food', level: 2 },
  { id: 'w77', word: 'Candy',       translation: '糖果',   phonetic: '/ˈkænd.i/',          audioUrl: 'mock://candy',      imageUrl: '', category: 'food', level: 2 },
  { id: 'w78', word: 'Carrot',      translation: '胡萝卜', phonetic: '/ˈkær.ət/',           audioUrl: 'mock://carrot',     imageUrl: '', category: 'food', level: 2 },
  { id: 'w79', word: 'Corn',        translation: '玉米',   phonetic: '/kɔːrn/',             audioUrl: 'mock://corn',       imageUrl: '', category: 'food', level: 2 },

  // ─── Level 2 · 身体 (7) ───
  { id: 'w80', word: 'Leg',     translation: '腿',     phonetic: '/lɛɡ/',         audioUrl: 'mock://leg',     imageUrl: '', category: 'body', level: 2 },
  { id: 'w81', word: 'Finger',  translation: '手指',   phonetic: '/ˈfɪŋ.ɡər/',   audioUrl: 'mock://finger',  imageUrl: '', category: 'body', level: 2 },
  { id: 'w82', word: 'Tooth',   translation: '牙齿',   phonetic: '/tuːθ/',        audioUrl: 'mock://tooth',   imageUrl: '', category: 'body', level: 2 },
  { id: 'w83', word: 'Knee',    translation: '膝盖',   phonetic: '/niː/',         audioUrl: 'mock://knee',    imageUrl: '', category: 'body', level: 2 },
  { id: 'w84', word: 'Arm',     translation: '手臂',   phonetic: '/ɑːrm/',        audioUrl: 'mock://arm',     imageUrl: '', category: 'body', level: 2 },
  { id: 'w85', word: 'Neck',    translation: '脖子',   phonetic: '/nɛk/',         audioUrl: 'mock://neck',    imageUrl: '', category: 'body', level: 2 },
  { id: 'w86', word: 'Elbow',   translation: '手肘',   phonetic: '/ˈɛl.boʊ/',     audioUrl: 'mock://elbow',   imageUrl: '', category: 'body', level: 2 },

  // ─── Level 2 · 家人 (5) ───
  { id: 'w87', word: 'Uncle',   translation: '叔叔',     phonetic: '/ˈʌŋ.kəl/',   audioUrl: 'mock://uncle',   imageUrl: '', category: 'family', level: 2 },
  { id: 'w88', word: 'Aunt',    translation: '阿姨',     phonetic: '/ænt/',        audioUrl: 'mock://aunt',    imageUrl: '', category: 'family', level: 2 },
  { id: 'w89', word: 'Cousin',  translation: '表亲',     phonetic: '/ˈkʌz.ən/',   audioUrl: 'mock://cousin',  imageUrl: '', category: 'family', level: 2 },
  { id: 'w90', word: 'Family',  translation: '家庭',     phonetic: '/ˈfæm.əl.i/', audioUrl: 'mock://family',  imageUrl: '', category: 'family', level: 2 },
  { id: 'w91', word: 'Parents', translation: '父母',     phonetic: '/ˈpɛr.ənts/',  audioUrl: 'mock://parents', imageUrl: '', category: 'family', level: 2 },

  // ─── Level 2 · 数字 (5: 6-10) ───
  { id: 'w92',  word: 'Six',   translation: '六', phonetic: '/sɪks/',    audioUrl: 'mock://six',   imageUrl: '', category: 'numbers', level: 2 },
  { id: 'w93',  word: 'Seven', translation: '七', phonetic: '/ˈsɛv.ən/', audioUrl: 'mock://seven', imageUrl: '', category: 'numbers', level: 2 },
  { id: 'w94',  word: 'Eight', translation: '八', phonetic: '/eɪt/',     audioUrl: 'mock://eight', imageUrl: '', category: 'numbers', level: 2 },
  { id: 'w95',  word: 'Nine',  translation: '九', phonetic: '/naɪn/',    audioUrl: 'mock://nine',  imageUrl: '', category: 'numbers', level: 2 },
  { id: 'w96',  word: 'Ten',   translation: '十', phonetic: '/tɛn/',      audioUrl: 'mock://ten',   imageUrl: '', category: 'numbers', level: 2 },

  // ─── Level 2 · 形状 (5) ───
  { id: 'w97',  word: 'Oval',      translation: '椭圆形', phonetic: '/ˈoʊ.vəl/',          audioUrl: 'mock://oval',      imageUrl: '', category: 'shapes', level: 2 },
  { id: 'w98',  word: 'Diamond',   translation: '菱形',   phonetic: '/ˈdaɪ.mənd/',        audioUrl: 'mock://diamond',   imageUrl: '', category: 'shapes', level: 2 },
  { id: 'w99',  word: 'Rectangle', translation: '长方形', phonetic: '/ˈrɛkˌtæŋ.ɡəl/',     audioUrl: 'mock://rectangle', imageUrl: '', category: 'shapes', level: 2 },
  { id: 'w100', word: 'Cone',      translation: '圆锥',   phonetic: '/koʊn/',              audioUrl: 'mock://cone',       imageUrl: '', category: 'shapes', level: 2 },
  { id: 'w101', word: 'Cube',      translation: '立方体', phonetic: '/kjuːb/',              audioUrl: 'mock://cube',       imageUrl: '', category: 'shapes', level: 2 },

  // ─── Level 2 · 衣服 (6) ───
  { id: 'w102', word: 'Dress',   translation: '裙子',   phonetic: '/drɛs/',      audioUrl: 'mock://dress',   imageUrl: '', category: 'clothes', level: 2 },
  { id: 'w103', word: 'Pants',   translation: '裤子',   phonetic: '/pænts/',     audioUrl: 'mock://pants',   imageUrl: '', category: 'clothes', level: 2 },
  { id: 'w104', word: 'Cap',     translation: '鸭舌帽', phonetic: '/kæp/',       audioUrl: 'mock://cap',     imageUrl: '', category: 'clothes', level: 2 },
  { id: 'w105', word: 'Scarf',   translation: '围巾',   phonetic: '/skɑːrf/',    audioUrl: 'mock://scarf',   imageUrl: '', category: 'clothes', level: 2 },
  { id: 'w106', word: 'Skirt',   translation: '短裙',   phonetic: '/skɜːrt/',    audioUrl: 'mock://skirt',   imageUrl: '', category: 'clothes', level: 2 },
  { id: 'w107', word: 'T-shirt', translation: 'T恤',    phonetic: '/ˈtiːˌʃɜːrt/', audioUrl: 'mock://t-shirt', imageUrl: '', category: 'clothes', level: 2 },

  // ─── Level 3 · 动物 (9) ───
  { id: 'w108', word: 'Kangaroo',  translation: '袋鼠',   phonetic: '/ˌkæŋ.ɡəˈruː/', audioUrl: 'mock://kangaroo',  imageUrl: '', category: 'animals', level: 3 },
  { id: 'w109', word: 'Penguin',   translation: '企鹅',   phonetic: '/ˈpɛŋ.ɡwɪn/',    audioUrl: 'mock://penguin',   imageUrl: '', category: 'animals', level: 3 },
  { id: 'w110', word: 'Giraffe',   translation: '长颈鹿', phonetic: '/dʒəˈræf/',       audioUrl: 'mock://giraffe',   imageUrl: '', category: 'animals', level: 3 },
  { id: 'w111', word: 'Dolphin',   translation: '海豚',   phonetic: '/ˈdɒl.fɪn/',      audioUrl: 'mock://dolphin',   imageUrl: '', category: 'animals', level: 3 },
  { id: 'w112', word: 'Butterfly', translation: '蝴蝶',   phonetic: '/ˈbʌt.ər.flaɪ/', audioUrl: 'mock://butterfly', imageUrl: '', category: 'animals', level: 3 },
  { id: 'w113', word: 'Spider',    translation: '蜘蛛',   phonetic: '/ˈspaɪ.dər/',     audioUrl: 'mock://spider',    imageUrl: '', category: 'animals', level: 3 },
  { id: 'w114', word: 'Dinosaur',  translation: '恐龙',   phonetic: '/ˈdaɪ.nə.sɔːr/',  audioUrl: 'mock://dinosaur',  imageUrl: '', category: 'animals', level: 3 },
  { id: 'w115', word: 'Deer',      translation: '鹿',     phonetic: '/dɪər/',           audioUrl: 'mock://deer',      imageUrl: '', category: 'animals', level: 3 },
  { id: 'w116', word: 'Owl',       translation: '猫头鹰', phonetic: '/aʊl/',            audioUrl: 'mock://owl',       imageUrl: '', category: 'animals', level: 3 },

  // ─── Level 3 · 颜色 (2) ───
  { id: 'w117', word: 'Gray',  translation: '灰色', phonetic: '/ɡreɪ/', audioUrl: 'mock://gray',  imageUrl: '', category: 'colors', level: 3 },
  { id: 'w118', word: 'Brown', translation: '棕色', phonetic: '/braʊn/', audioUrl: 'mock://brown', imageUrl: '', category: 'colors', level: 3 },

  // ─── Level 3 · 食物 (8) ───
  { id: 'w119', word: 'Sandwich',  translation: '三明治',  phonetic: '/ˈsænd.wɪtʃ/',      audioUrl: 'mock://sandwich',  imageUrl: '', category: 'food', level: 3 },
  { id: 'w120', word: 'Hamburger', translation: '汉堡包',  phonetic: '/ˈhæmˌbɜːr.ɡər/',   audioUrl: 'mock://hamburger', imageUrl: '', category: 'food', level: 3 },
  { id: 'w121', word: 'Ice cream', translation: '冰淇淋',  phonetic: '/aɪs kriːm/',        audioUrl: 'mock://ice cream', imageUrl: '', category: 'food', level: 3 },
  { id: 'w122', word: 'Juice',     translation: '果汁',    phonetic: '/dʒuːs/',            audioUrl: 'mock://juice',     imageUrl: '', category: 'food', level: 3 },
  { id: 'w123', word: 'Tea',       translation: '茶',      phonetic: '/tiː/',             audioUrl: 'mock://tea',       imageUrl: '', category: 'food', level: 3 },
  { id: 'w124', word: 'Noodle',    translation: '面条',    phonetic: '/ˈnuːd.əl/',        audioUrl: 'mock://noodle',    imageUrl: '', category: 'food', level: 3 },
  { id: 'w125', word: 'Tomato',    translation: '番茄',    phonetic: '/təˈmeɪ.toʊ/',      audioUrl: 'mock://tomato',    imageUrl: '', category: 'food', level: 3 },
  { id: 'w126', word: 'Chocolate', translation: '巧克力',  phonetic: '/ˈtʃɒk.lət/',       audioUrl: 'mock://chocolate', imageUrl: '', category: 'food', level: 3 },

  // ─── Level 3 · 身体 (6) ───
  { id: 'w127', word: 'Shoulder', translation: '肩膀',   phonetic: '/ˈʃoʊl.dər/', audioUrl: 'mock://shoulder', imageUrl: '', category: 'body', level: 3 },
  { id: 'w128', word: 'Hair',     translation: '头发',   phonetic: '/hɛər/',        audioUrl: 'mock://hair',     imageUrl: '', category: 'body', level: 3 },
  { id: 'w129', word: 'Tongue',   translation: '舌头',   phonetic: '/tʌŋ/',        audioUrl: 'mock://tongue',   imageUrl: '', category: 'body', level: 3 },
  { id: 'w130', word: 'Stomach',  translation: '肚子',   phonetic: '/ˈstʌm.ək/',   audioUrl: 'mock://stomach',  imageUrl: '', category: 'body', level: 3 },
  { id: 'w131', word: 'Thumb',    translation: '大拇指', phonetic: '/θʌm/',        audioUrl: 'mock://thumb',    imageUrl: '', category: 'body', level: 3 },
  { id: 'w132', word: 'Nail',     translation: '指甲',   phonetic: '/neɪl/',       audioUrl: 'mock://nail',     imageUrl: '', category: 'body', level: 3 },

  // ─── Level 3 · 家人 (2) ───
  { id: 'w133', word: 'Niece',  translation: '侄女', phonetic: '/niːs/',       audioUrl: 'mock://niece',  imageUrl: '', category: 'family', level: 3 },
  { id: 'w134', word: 'Nephew', translation: '侄子', phonetic: '/ˈnɛf.juː/',  audioUrl: 'mock://nephew', imageUrl: '', category: 'family', level: 3 },

  // ─── Level 3 · 形状 (2) ───
  { id: 'w135', word: 'Sphere',   translation: '球体',   phonetic: '/sfɪər/',           audioUrl: 'mock://sphere',   imageUrl: '', category: 'shapes', level: 3 },
  { id: 'w136', word: 'Cylinder', translation: '圆柱体', phonetic: '/ˈsɪl.ɪn.dər/',     audioUrl: 'mock://cylinder', imageUrl: '', category: 'shapes', level: 3 },

  // ─── Level 3 · 衣服 (5) ───
  { id: 'w137', word: 'Jacket', translation: '夹克', phonetic: '/ˈdʒæk.ɪt/', audioUrl: 'mock://jacket', imageUrl: '', category: 'clothes', level: 3 },
  { id: 'w138', word: 'Gloves', translation: '手套', phonetic: '/ɡlʌvz/',     audioUrl: 'mock://gloves', imageUrl: '', category: 'clothes', level: 3 },
  { id: 'w139', word: 'Boots',  translation: '靴子', phonetic: '/buːts/',     audioUrl: 'mock://boots',  imageUrl: '', category: 'clothes', level: 3 },
  { id: 'w140', word: 'Tie',    translation: '领带', phonetic: '/taɪ/',       audioUrl: 'mock://tie',    imageUrl: '', category: 'clothes', level: 3 },
  { id: 'w141', word: 'Belt',   translation: '腰带', phonetic: '/bɛlt/',      audioUrl: 'mock://belt',   imageUrl: '', category: 'clothes', level: 3 },
  // ─── DK 1000 Useful Words 扩展词库（976 词，23 分类）───
  ...DK_WORDS,
]

// ============ 绘本（与后端 seed 同步，每页一句话） ============
export const MOCK_BOOKS: Book[] = [
  {
    id: 'b1',
    title: 'My Family',
    coverUrl: '', level: 1, description: '认识我的家人', totalPages: 5,
    pages: [
      { id: 'p1',  pageNumber: 1, imageUrl: '', text: 'This is my mom.',     audioUrl: 'mock://This is my mom.',     translation: '这是我的妈妈。' },
      { id: 'p2',  pageNumber: 2, imageUrl: '', text: 'This is my dad.',     audioUrl: 'mock://This is my dad.',     translation: '这是我的爸爸。' },
      { id: 'p3',  pageNumber: 3, imageUrl: '', text: 'This is my sister.',  audioUrl: 'mock://This is my sister.',  translation: '这是我的姐姐。' },
      { id: 'p4',  pageNumber: 4, imageUrl: '', text: 'This is my brother.',  audioUrl: 'mock://This is my brother.', translation: '这是我的哥哥。' },
      { id: 'p5',  pageNumber: 5, imageUrl: '', text: 'I love my family!',   audioUrl: 'mock://I love my family!',   translation: '我爱我的家人！' },
    ],
  },
  {
    id: 'b2',
    title: 'Farm Animals',
    coverUrl: '', level: 1, description: '认识农场的动物朋友', totalPages: 5,
    pages: [
      { id: 'p6',  pageNumber: 1, imageUrl: '', text: 'I see a cat.',       audioUrl: 'mock://I see a cat.',       translation: '我看见一只猫。' },
      { id: 'p7',  pageNumber: 2, imageUrl: '', text: 'I see a dog.',       audioUrl: 'mock://I see a dog.',       translation: '我看见一只狗。' },
      { id: 'p8',  pageNumber: 3, imageUrl: '', text: 'I see a pig.',       audioUrl: 'mock://I see a pig.',       translation: '我看见一只猪。' },
      { id: 'p9',  pageNumber: 4, imageUrl: '', text: 'I see a cow.',       audioUrl: 'mock://I see a cow.',       translation: '我看见一头牛。' },
      { id: 'p10', pageNumber: 5, imageUrl: '', text: 'I love animals!',   audioUrl: 'mock://I love animals!',   translation: '我爱动物！' },
    ],
  },
  {
    id: 'b3',
    title: 'Colors All Around',
    coverUrl: '', level: 1, description: '认识五彩缤纷的颜色', totalPages: 5,
    pages: [
      { id: 'p11', pageNumber: 1, imageUrl: '', text: 'The apple is red.',     audioUrl: 'mock://The apple is red.',     translation: '苹果是红色的。' },
      { id: 'p12', pageNumber: 2, imageUrl: '', text: 'The sky is blue.',      audioUrl: 'mock://The sky is blue.',      translation: '天空是蓝色的。' },
      { id: 'p13', pageNumber: 3, imageUrl: '', text: 'The sun is yellow.',    audioUrl: 'mock://The sun is yellow.',    translation: '太阳是黄色的。' },
      { id: 'p14', pageNumber: 4, imageUrl: '', text: 'The grass is green.',   audioUrl: 'mock://The grass is green.',   translation: '小草是绿色的。' },
      { id: 'p15', pageNumber: 5, imageUrl: '', text: 'Colors are beautiful!', audioUrl: 'mock://Colors are beautiful!', translation: '颜色真美丽！' },
    ],
  },
  {
    id: 'b4',
    title: 'My Body',
    coverUrl: '', level: 1, description: '认识我的身体', totalPages: 6,
    pages: [
      { id: 'p16', pageNumber: 1, imageUrl: '', text: 'I have two eyes.',  audioUrl: 'mock://I have two eyes.',  translation: '我有两只眼睛。' },
      { id: 'p17', pageNumber: 2, imageUrl: '', text: 'I have one nose.',  audioUrl: 'mock://I have one nose.',  translation: '我有一个鼻子。' },
      { id: 'p18', pageNumber: 3, imageUrl: '', text: 'I have two ears.',   audioUrl: 'mock://I have two ears.',   translation: '我有两只耳朵。' },
      { id: 'p19', pageNumber: 4, imageUrl: '', text: 'I have two hands.', audioUrl: 'mock://I have two hands.', translation: '我有两只手。' },
      { id: 'p20', pageNumber: 5, imageUrl: '', text: 'I have two feet.',  audioUrl: 'mock://I have two feet.',  translation: '我有两只脚。' },
      { id: 'p21', pageNumber: 6, imageUrl: '', text: 'This is me!',        audioUrl: 'mock://This is me!',        translation: '这就是我！' },
    ],
  },
  {
    id: 'b5',
    title: 'Count to Five',
    coverUrl: '', level: 1, description: '一起数到五', totalPages: 6,
    pages: [
      { id: 'p22', pageNumber: 1, imageUrl: '', text: 'One little cat.',      audioUrl: 'mock://One little cat.',      translation: '一只小猫。' },
      { id: 'p23', pageNumber: 2, imageUrl: '', text: 'Two big dogs.',        audioUrl: 'mock://Two big dogs.',        translation: '两只大狗。' },
      { id: 'p24', pageNumber: 3, imageUrl: '', text: 'Three yellow birds.',  audioUrl: 'mock://Three yellow birds.',  translation: '三只黄色的鸟。' },
      { id: 'p25', pageNumber: 4, imageUrl: '', text: 'Four pink pigs.',      audioUrl: 'mock://Four pink pigs.',      translation: '四只粉色的猪。' },
      { id: 'p26', pageNumber: 5, imageUrl: '', text: 'Five happy fish.',     audioUrl: 'mock://Five happy fish.',     translation: '五条快乐的鱼。' },
      { id: 'p27', pageNumber: 6, imageUrl: '', text: 'I can count!',        audioUrl: 'mock://I can count!',        translation: '我会数数啦！' },
    ],
  },
  {
    id: 'b6',
    title: 'Yummy Food',
    coverUrl: '', level: 1, description: '好吃的食物', totalPages: 5,
    pages: [
      { id: 'p28', pageNumber: 1, imageUrl: '', text: 'I eat an apple.',  audioUrl: 'mock://I eat an apple.',  translation: '我吃一个苹果。' },
      { id: 'p29', pageNumber: 2, imageUrl: '', text: 'I drink milk.',    audioUrl: 'mock://I drink milk.',    translation: '我喝牛奶。' },
      { id: 'p30', pageNumber: 3, imageUrl: '', text: 'I like bread.',    audioUrl: 'mock://I like bread.',    translation: '我喜欢面包。' },
      { id: 'p31', pageNumber: 4, imageUrl: '', text: 'I eat a banana.',  audioUrl: 'mock://I eat a banana.',  translation: '我吃一根香蕉。' },
      { id: 'p32', pageNumber: 5, imageUrl: '', text: 'Yummy, yummy!',   audioUrl: 'mock://Yummy, yummy!',   translation: '真好吃，真好吃！' },
    ],
  },
  {
    id: 'b7',
    title: 'My Day',
    coverUrl: '', level: 1, description: '我的一天', totalPages: 5,
    pages: [
      { id: 'p33', pageNumber: 1, imageUrl: '', text: 'I wake up.',            audioUrl: 'mock://I wake up.',            translation: '我起床了。' },
      { id: 'p34', pageNumber: 2, imageUrl: '', text: 'I eat breakfast.',      audioUrl: 'mock://I eat breakfast.',      translation: '我吃早饭。' },
      { id: 'p35', pageNumber: 3, imageUrl: '', text: 'I go to school.',      audioUrl: 'mock://I go to school.',      translation: '我去上学。' },
      { id: 'p36', pageNumber: 4, imageUrl: '', text: 'I play with friends.',  audioUrl: 'mock://I play with friends.',  translation: '我和朋友玩。' },
      { id: 'p37', pageNumber: 5, imageUrl: '', text: 'I go to sleep.',        audioUrl: 'mock://I go to sleep.',        translation: '我去睡觉了。' },
    ],
  },
  {
    id: 'b8',
    title: 'Animal Sounds',
    coverUrl: '', level: 1, description: '动物怎么叫', totalPages: 5,
    pages: [
      { id: 'p38', pageNumber: 1, imageUrl: '', text: 'The cat says meow.',  audioUrl: 'mock://The cat says meow.',  translation: '猫咪喵喵叫。' },
      { id: 'p39', pageNumber: 2, imageUrl: '', text: 'The dog says woof.',   audioUrl: 'mock://The dog says woof.',   translation: '狗狗汪汪叫。' },
      { id: 'p40', pageNumber: 3, imageUrl: '', text: 'The duck says quack.', audioUrl: 'mock://The duck says quack.', translation: '鸭子嘎嘎叫。' },
      { id: 'p41', pageNumber: 4, imageUrl: '', text: 'The cow says moo.',    audioUrl: 'mock://The cow says moo.',    translation: '牛牛哞哞叫。' },
      { id: 'p42', pageNumber: 5, imageUrl: '', text: 'The pig says oink.',   audioUrl: 'mock://The pig says oink.',   translation: '猪猪哼哼叫。' },
    ],
  },
  {
    id: 'b9',
    title: 'At the Zoo',
    coverUrl: '', level: 2, description: '在动物园', totalPages: 6,
    pages: [
      { id: 'p43', pageNumber: 1, imageUrl: '', text: 'I see a big elephant.',     audioUrl: 'mock://I see a big elephant.',     translation: '我看见一头大象。' },
      { id: 'p44', pageNumber: 2, imageUrl: '', text: 'I see a fast tiger.',       audioUrl: 'mock://I see a fast tiger.',       translation: '我看见一只快老虎。' },
      { id: 'p45', pageNumber: 3, imageUrl: '', text: 'I see a tall giraffe.',     audioUrl: 'mock://I see a tall giraffe.',     translation: '我看见一只高高的长颈鹿。' },
      { id: 'p46', pageNumber: 4, imageUrl: '', text: 'I see a funny monkey.',    audioUrl: 'mock://I see a funny monkey.',    translation: '我看见一只有趣的猴子。' },
      { id: 'p47', pageNumber: 5, imageUrl: '', text: 'I see a cute rabbit.',     audioUrl: 'mock://I see a cute rabbit.',     translation: '我看见一只可爱的兔子。' },
      { id: 'p48', pageNumber: 6, imageUrl: '', text: 'The zoo is fun!',           audioUrl: 'mock://The zoo is fun!',           translation: '动物园真好玩！' },
    ],
  },
  {
    id: 'b10',
    title: 'My Clothes',
    coverUrl: '', level: 2, description: '穿什么衣服', totalPages: 6,
    pages: [
      { id: 'p49', pageNumber: 1, imageUrl: '', text: 'I put on my shirt.', audioUrl: 'mock://I put on my shirt.', translation: '我穿上衬衫。' },
      { id: 'p50', pageNumber: 2, imageUrl: '', text: 'I put on my pants.', audioUrl: 'mock://I put on my pants.', translation: '我穿上裤子。' },
      { id: 'p51', pageNumber: 3, imageUrl: '', text: 'I put on my socks.', audioUrl: 'mock://I put on my socks.', translation: '我穿上袜子。' },
      { id: 'p52', pageNumber: 4, imageUrl: '', text: 'I put on my shoes.', audioUrl: 'mock://I put on my shoes.', translation: '我穿上鞋子。' },
      { id: 'p53', pageNumber: 5, imageUrl: '', text: 'I put on my cap.',   audioUrl: 'mock://I put on my cap.',   translation: '我戴上帽子。' },
      { id: 'p54', pageNumber: 6, imageUrl: '', text: 'I am ready!',        audioUrl: 'mock://I am ready!',        translation: '我准备好啦！' },
    ],
  },
  {
    id: 'b11',
    title: 'Weather Today',
    coverUrl: '', level: 3, description: '今天的天气', totalPages: 6,
    pages: [
      { id: 'p55', pageNumber: 1, imageUrl: '', text: 'Today is sunny.',  audioUrl: 'mock://Today is sunny.',  translation: '今天是晴天。' },
      { id: 'p56', pageNumber: 2, imageUrl: '', text: 'Today is rainy.',  audioUrl: 'mock://Today is rainy.',  translation: '今天是雨天。' },
      { id: 'p57', pageNumber: 3, imageUrl: '', text: 'Today is windy.',  audioUrl: 'mock://Today is windy.',  translation: '今天刮风。' },
      { id: 'p58', pageNumber: 4, imageUrl: '', text: 'Today is snowy.',  audioUrl: 'mock://Today is snowy.',  translation: '今天下雪。' },
      { id: 'p59', pageNumber: 5, imageUrl: '', text: 'Today is cloudy.', audioUrl: 'mock://Today is cloudy.', translation: '今天多云。' },
      { id: 'p60', pageNumber: 6, imageUrl: '', text: 'I like every day!', audioUrl: 'mock://I like every day!', translation: '我喜欢每一天！' },
    ],
  },
  {
    id: 'b12',
    title: 'Food I Like',
    coverUrl: '', level: 3, description: '我喜欢的食物', totalPages: 6,
    pages: [
      { id: 'p61', pageNumber: 1, imageUrl: '', text: 'I like to eat sandwiches.',  audioUrl: 'mock://I like to eat sandwiches.',  translation: '我喜欢吃三明治。' },
      { id: 'p62', pageNumber: 2, imageUrl: '', text: 'I like to eat hamburgers.',  audioUrl: 'mock://I like to eat hamburgers.',  translation: '我喜欢吃汉堡包。' },
      { id: 'p63', pageNumber: 3, imageUrl: '', text: 'I like to drink juice.',     audioUrl: 'mock://I like to drink juice.',     translation: '我喜欢喝果汁。' },
      { id: 'p64', pageNumber: 4, imageUrl: '', text: 'I like to eat ice cream.',   audioUrl: 'mock://I like to eat ice cream.',   translation: '我喜欢吃冰淇淋。' },
      { id: 'p65', pageNumber: 5, imageUrl: '', text: 'I like to eat noodles.',     audioUrl: 'mock://I like to eat noodles.',     translation: '我喜欢吃面条。' },
      { id: 'p66', pageNumber: 6, imageUrl: '', text: 'Food makes me happy!',        audioUrl: 'mock://Food makes me happy!',        translation: '食物让我开心！' },
    ],
  },
  // ─── DK 1000 Useful Words 绘本（5 本，从 PDF 故事页提取）───
  ...DK_BOOKS,
]

export const AVATAR_OPTIONS = [
  '🐱', '🐶', '🐸', '🦊', '🐼', '🐨', '🦁', '🐯', '🐻', '🦄',
]
