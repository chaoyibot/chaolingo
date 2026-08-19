(function () {
    'use strict';

    // 所有单词按级别分组 [word, translation, example?]
    const A1_WORDS = [
        ['the', '定冠词'], ['a', '一个'], ['an', '一个'],
        ['is', '是'], ['am', '是'], ['are', '是'],
        ['i', '我'], ['you', '你/你们'], ['he', '他'], ['she', '她'], ['it', '它'],
        ['we', '我们'], ['they', '他们'], ['my', '我的'], ['your', '你的/你们的'],
        ['his', '他的'], ['her', '她的'], ['its', '它的'], ['our', '我们的'],
        ['this', '这个'], ['that', '那个'], ['these', '这些'], ['those', '那些'],
        ['be', '是/存在'], ['have', '有'], ['do', '做'],
        ['go', '去'], ['come', '来'], ['get', '得到'], ['make', '做/制造'],
        ['take', '拿/取'], ['give', '给'], ['see', '看见'], ['know', '知道'],
        ['think', '想/认为'], ['say', '说'], ['tell', '告诉'], ['ask', '问'],
        ['like', '喜欢'], ['want', '想要'], ['need', '需要'], ['can', '能/可以'],
        ['will', '将会'], ['may', '可以/可能'], ['must', '必须'],
        ['yes', '是的'], ['no', '不/没有'], ['not', '不'],
        ['good', '好的'], ['bad', '坏的'], ['big', '大的'], ['small', '小的'],
        ['long', '长的'], ['short', '短的'], ['new', '新的'], ['old', '旧的'],
        ['hot', '热的'], ['cold', '冷的'], ['warm', '温暖的'],
        ['high', '高的'], ['low', '低的'], ['fast', '快的'], ['slow', '慢的'],
        ['right', '正确的/右边'], ['wrong', '错误的'],
        ['first', '第一'], ['last', '最后的'],
        ['one', '一'], ['two', '二'], ['three', '三'], ['four', '四'], ['five', '五'],
        ['six', '六'], ['seven', '七'], ['eight', '八'], ['nine', '九'], ['ten', '十'],
        ['hundred', '百'], ['thousand', '千'],
        ['time', '时间'], ['day', '天/日'], ['week', '周'], ['month', '月'], ['year', '年'],
        ['today', '今天'], ['yesterday', '昨天'], ['tomorrow', '明天'],
        ['morning', '早上'], ['afternoon', '下午'], ['evening', '傍晚'], ['night', '晚上'],
        ['now', '现在'], ['then', '然后/那时'],
        ['here', '这里'], ['there', '那里'],
        ['in', '在...里面'], ['on', '在...上面'], ['at', '在...'],
        ['to', '到/去'], ['for', '为了/对于'], ['with', '和/用'], ['from', '从/来自'],
        ['and', '和/并且'], ['but', '但是'], ['or', '或者'], ['so', '所以'],
        ['because', '因为'], ['if', '如果'], ['when', '当...时'],
        ['up', '向上'], ['down', '向下'], ['off', '离开/关'], ['out', '出去/外面'],
        ['over', '在...之上'], ['under', '在...之下'],
        ['all', '全部'], ['some', '一些'], ['any', '任何'], ['many', '许多'],
        ['much', '很多'], ['more', '更多'], ['most', '大多数'],
        ['other', '其他的'], ['another', '另一个'], ['each', '每个'], ['every', '每个'],
        ['also', '也'], ['too', '也/太'], ['very', '非常'], ['really', '真的'],
        ['always', '总是'], ['often', '经常'], ['sometimes', '有时'], ['never', '从不'],
        ['usually', '通常'], ['well', '好地'], ['only', '仅仅'],
        ['hello', '你好'], ['hi', '嗨'], ['goodbye', '再见'], ['bye', '再见'],
        ['please', '请'], ['thanks', '谢谢'], ['thank', '感谢'], ['sorry', '对不起'],
        ['excuse', '原谅/借口'],
        ['yes', '是的'], ['no', '不'], ['ok', '好的'],
        ['man', '男人'], ['woman', '女人'], ['boy', '男孩'], ['girl', '女孩'],
        ['child', '孩子'], ['people', '人们'], ['family', '家庭'], ['friend', '朋友'],
        ['name', '名字'], ['house', '房子'], ['home', '家'], ['room', '房间'],
        ['door', '门'], ['window', '窗户'], ['table', '桌子'], ['chair', '椅子'],
        ['bed', '床'], ['kitchen', '厨房'], ['bathroom', '浴室'],
        ['water', '水'], ['food', '食物'], ['bread', '面包'], ['rice', '米饭'],
        ['milk', '牛奶'], ['tea', '茶'], ['coffee', '咖啡'], ['juice', '果汁'],
        ['egg', '鸡蛋'], ['meat', '肉'], ['fish', '鱼'], ['chicken', '鸡'],
        ['apple', '苹果'], ['banana', '香蕉'], ['orange', '橙子'],
        ['eat', '吃'], ['drink', '喝'], ['cook', '烹饪/厨师'],
        ['book', '书'], ['pen', '笔'], ['paper', '纸'],
        ['read', '阅读'], ['write', '写'], ['learn', '学习'], ['study', '学习/研究'],
        ['school', '学校'], ['teacher', '老师'], ['student', '学生'],
        ['class', '班级/课'], ['lesson', '课程'], ['test', '测试/考试'],
        ['work', '工作'], ['job', '工作/职位'], ['office', '办公室'],
        ['city', '城市'], ['town', '小镇'], ['street', '街道'],
        ['shop', '商店'], ['market', '市场'], ['money', '钱'],
        ['car', '汽车'], ['bus', '公交车'], ['train', '火车'], ['bike', '自行车'],
        ['walk', '走路'], ['run', '跑'], ['stop', '停止'],
        ['play', '玩/播放'], ['game', '游戏'], ['sport', '运动'],
        ['music', '音乐'], ['song', '歌曲'], ['movie', '电影'], ['TV', '电视'],
        ['color', '颜色'], ['red', '红色'], ['blue', '蓝色'], ['green', '绿色'],
        ['white', '白色'], ['black', '黑色'], ['yellow', '黄色'],
        ['weather', '天气'], ['sun', '太阳'], ['rain', '雨'], ['snow', '雪'],
        ['wind', '风'], ['cloud', '云'],
        ['sea', '海'], ['river', '河流'], ['mountain', '山'],
        ['tree', '树'], ['flower', '花'], ['animal', '动物'],
        ['dog', '狗'], ['cat', '猫'], ['bird', '鸟'],
        ['body', '身体'], ['head', '头'], ['hand', '手'], ['foot', '脚'],
        ['eye', '眼睛'], ['ear', '耳朵'], ['nose', '鼻子'], ['mouth', '嘴'],
        ['hair', '头发'], ['face', '脸'],
        ['happy', '快乐的'], ['sad', '悲伤的'], ['angry', '生气的'],
        ['tired', '疲惫的'], ['hungry', '饥饿的'], ['thirsty', '口渴的'],
        ['help', '帮助'], ['open', '打开'], ['close', '关闭'],
        ['put', '放'], ['turn', '转动/变成'], ['find', '找到'],
        ['show', '展示'], ['start', '开始'], ['finish', '结束'],
        ['live', '居住/生活'], ['stay', '停留'], ['leave', '离开'],
        ['call', '打电话/称呼'], ['meet', '遇见'], ['talk', '谈话'],
        ['listen', '听'], ['hear', '听到'], ['watch', '看/观察'], ['look', '看'],
        ['use', '使用'], ['keep', '保持'], ['let', '让'],
        ['try', '尝试'], ['change', '改变'], ['move', '移动'],
        ['bring', '带来'], ['send', '发送'], ['buy', '买'], ['pay', '付款'],
        ['cost', '花费/价值'], ['sell', '卖'],
        ['dress', '穿衣服/连衣裙'], ['wear', '穿'],
        ['clean', '干净的/清洁'], ['wash', '洗'],
        ['drive', '开车'], ['fly', '飞'],
        ['sit', '坐'], ['stand', '站/站立'], ['lie', '躺'],
        ['sleep', '睡觉'], ['wake', '醒来'],
        ['smile', '微笑'], ['cry', '哭'], ['laugh', '笑'],
        ['sing', '唱歌'], ['dance', '跳舞'], ['draw', '画画'],
        ['swim', '游泳'], ['climb', '爬'],
        ['fall', '落下'], ['drop', '丢下/滴'],
        ['carry', '搬运'], ['hold', '拿/举行'],
        ['seem', '似乎'], ['feel', '感觉'], ['become', '变成'],
        ['build', '建造'], ['grow', '生长/成长'],
        ['cut', '切'], ['push', '推'], ['pull', '拉'],
        ['between', '在...之间'], ['behind', '在...后面'],
        ['front', '前面'], ['side', '旁边/侧面'],
        ['top', '顶部'], ['bottom', '底部'],
        ['kind', '种类/和善的'], ['thing', '东西/事情'], ['part', '部分'],
        ['place', '地方'], ['world', '世界'], ['country', '国家'],
        ['number', '数字'], ['letter', '信/字母'], ['word', '单词'],
        ['question', '问题'], ['answer', '答案/回答'],
        ['way', '方式/路'], ['line', '线/排队'],
        ['difference', '不同'], ['same', '相同的'],
        ['important', '重要的'], ['easy', '容易的'], ['hard', '困难的/硬的'],
        ['difficult', '困难的'], ['possible', '可能的'],
        ['sure', '确定的'], ['true', '真实的'], ['real', '真实的'],
        ['free', '自由的/免费的'], ['full', '满的/完整的'],
        ['open', '开着的'], ['closed', '关着的'],
        ['ready', '准备好的'], ['late', '迟的'], ['early', '早的'],
        ['near', '近的/附近'], ['far', '远的'],
        ['left', '左边的/离开'], ['right', '右边的/正确的'],
        ['next', '下一个的'], ['last', '最后的'],
        ['ago', '以前'], ['before', '在...之前'], ['after', '在...之后'],
        ['during', '在...期间'],
        ['while', '当...的时候'], ['until', '直到'],
        ['again', '再次'], ['already', '已经'], ['just', '刚刚/仅仅'],
        ['still', '仍然'], ['yet', '还/已经'],
        ['about', '关于/大约'], ['around', '周围/大约'],
        ['without', '没有'], ['except', '除了'],
        ['how', '怎样'], ['what', '什么'], ['who', '谁'],
        ['where', '哪里'], ['why', '为什么'], ['which', '哪个'],
        ['they', '他/她/它们'], ['them', '他/她/它们(宾格)'],
    ];
    const A2_WORDS = [
        ['because', '因为'], ['also', '也'], ['into', '进入'],
        ['could', '可以(过去式)'], ['should', '应该'], ['would', '会(过去式)'],
        ['might', '可能(过去式)'], ['shall', '将要'],
        ['very', '非常'], ['really', '真的'], ['quite', '相当'], ['enough', '足够'],
        ['maybe', '也许'], ['perhaps', '或许'], ['probably', '很可能'],
        ['almost', '几乎'], ['nearly', '几乎'], ['hardly', '几乎不'],
        ['ever', '曾经'], ['never', '从不'], ['once', '曾经/一次'], ['twice', '两次'],
        ['such', '这样的'], ['so', '所以/如此'],
        ['own', '自己的'], ['own', '拥有'],
        ['else', '其他/别的'], ['even', '甚至'], ['though', '虽然/可是'],
        ['although', '虽然'],
        ['than', '比'], ['as', '作为/像'],
        ['both', '两者都'], ['either', '两者之一'], ['neither', '两者都不'],
        ['few', '少数'], ['little', '小的/少许'], ['lot', '许多'],
        ['much', '很多'], ['many', '许多'],
        ['weekend', '周末'], ['holiday', '假期'], ['vacation', '假期'],
        ['birthday', '生日'], ['party', '聚会'], ['celebration', '庆祝'],
        ['breakfast', '早餐'], ['lunch', '午餐'], ['dinner', '晚餐'],
        ['meal', '一餐'], ['snack', '零食'],
        ['fruit', '水果'], ['vegetable', '蔬菜'], ['potato', '土豆'],
        ['tomato', '番茄'], ['carrot', '胡萝卜'], ['onion', '洋葱'],
        ['sugar', '糖'], ['salt', '盐'], ['sauce', '酱汁'],
        ['cup', '杯子'], ['glass', '玻璃杯'], ['plate', '盘子'], ['bowl', '碗'],
        ['bottle', '瓶子'], ['bag', '包/袋子'], ['box', '盒子'],
        ['clothes', '衣服'], ['shirt', '衬衫'], ['shoes', '鞋子'],
        ['hat', '帽子'], ['jacket', '夹克'], ['coat', '外套'],
        ['pocket', '口袋'],
        ['weather', '天气'], ['season', '季节'], ['spring', '春天'],
        ['summer', '夏天'], ['autumn', '秋天'], ['winter', '冬天'],
        ['temperature', '温度'], ['degree', '度/程度'],
        ['outside', '外面'], ['inside', '里面'],
        ['garden', '花园'], ['park', '公园'], ['beach', '海滩'],
        ['forest', '森林'], ['island', '岛屿'],
        ['village', '村庄'], ['farm', '农场'], ['bridge', '桥'],
        ['hospital', '医院'], ['bank', '银行'], ['hotel', '酒店'],
        ['restaurant', '餐厅'], ['supermarket', '超市'],
        ['museum', '博物馆'], ['library', '图书馆'],
        ['airport', '机场'], ['station', '车站'],
        ['newspaper', '报纸'], ['magazine', '杂志'],
        ['lamp', '灯'], ['phone', '电话'], ['computer', '电脑'],
        ['key', '钥匙/关键'], ['map', '地图'], ['ticket', '票'],
        ['card', '卡片'], ['photo', '照片'], ['picture', '图片'],
        ['gift', '礼物'], ['toy', '玩具'],
        ['exercise', '运动/练习'], ['team', '队'], ['match', '比赛/匹配'],
        ['race', '赛跑'], ['score', '分数'],
        ['swimming', '游泳'], ['football', '足球'], ['basketball', '篮球'],
        ['tennis', '网球'],
        ['ill', '生病的'], ['sick', '生病的'], ['pain', '疼痛'],
        ['cold', '感冒/冷的'], ['fever', '发烧'], ['cough', '咳嗽'],
        ['medicine', '药'],
        ['worry', '担心'], ['hope', '希望'], ['wish', '祝愿/希望'],
        ['enjoy', '享受'], ['hate', '憎恨'], ['love', '爱'],
        ['miss', '想念/错过'], ['forget', '忘记'], ['remember', '记住'],
        ['believe', '相信'], ['think', '想/认为'],
        ['decide', '决定'], ['choose', '选择'], ['plan', '计划'],
        ['agree', '同意'], ['refuse', '拒绝'],
        ['explain', '解释'], ['describe', '描述'],
        ['check', '检查'], ['repair', '修理'], ['fix', '修理'],
        ['share', '分享'], ['lend', '借出'], ['borrow', '借入'],
        ['save', '节省/拯救'], ['spend', '花费'], ['waste', '浪费'],
        ['arrive', '到达'], ['return', '返回'], ['enter', '进入'],
        ['follow', '跟随'], ['lead', '带领'],
        ['allow', '允许'], ['let', '让'],
        ['order', '命令/订购'], ['serve', '服务'],
        ['compare', '比较'], ['matter', '要紧/事情'],
        ['offer', '提供'], ['accept', '接受'],
        ['pass', '通过/传递'], ['fail', '失败'],
        ['win', '赢'], ['lose', '输/丢失'],
        ['happen', '发生'], ['remain', '保持/剩余'],
        ['appear', '出现'], ['disappear', '消失'],
        ['increase', '增加'], ['decrease', '减少'],
        ['raise', '提高/抚养'], ['lower', '降低'],
        ['fill', '装满'], ['empty', '空的/倒空'],
        ['shake', '摇晃'], ['touch', '触摸'],
        ['lift', '举起'], ['throw', '扔'], ['catch', '抓住'],
        ['kick', '踢'], ['hit', '打/击中'],
        ['break', '打破'], ['damage', '损坏'],
        ['burn', '燃烧'], ['heat', '加热'],
        ['weigh', '称重'], ['measure', '测量'],
        ['travel', '旅行'], ['trip', '旅行'], ['tour', '旅游'],
        ['visit', '参观/拜访'],
        ['invite', '邀请'], ['join', '加入'],
        ['dangerous', '危险的'], ['safe', '安全的'],
        ['popular', '流行的'], ['famous', '著名的'],
        ['different', '不同的'], ['special', '特别的'],
        ['wonderful', '精彩的'], ['terrible', '可怕的/糟糕的'],
        ['beautiful', '美丽的'], ['ugly', '丑陋的'],
        ['rich', '富有的'], ['poor', '贫穷的'],
        ['cheap', '便宜的'], ['expensive', '昂贵的'],
        ['heavy', '沉重的'], ['light', '轻的/光'],
        ['thin', '薄的/瘦的'], ['thick', '厚的'],
        ['wide', '宽的'], ['narrow', '窄的'],
        ['deep', '深的'], ['shallow', '浅的'],
        ['safe', '安全的'], ['dangerous', '危险的'],
        ['comfortable', '舒适的'], ['quiet', '安静的'],
        ['noisy', '嘈杂的'], ['loud', '大声的'],
        ['strong', '强壮的'], ['weak', '虚弱的'],
        ['brave', '勇敢的'], ['clever', '聪明的'],
        ['polite', '有礼貌的'], ['rude', '粗鲁的'],
        ['honest', '诚实的'], ['kind', '善良的/种类'],
        ['lazy', '懒惰的'], ['busy', '忙碌的'],
        ['excited', '兴奋的'], ['bored', '无聊的'],
        ['surprised', '惊讶的'], ['afraid', '害怕的'],
        ['proud', '自豪的'], ['shy', '害羞的'],
        ['jealous', '嫉妒的'], ['lonely', '孤独的'],
        ['together', '一起'], ['alone', '独自'],
        ['maybe', '也许'], ['certainly', '当然'],
        ['forward', '向前'], ['backward', '向后'],
        ['especially', '特别地'], ['exactly', '确切地'],
        ['usually', '通常地'], ['normally', '正常地'],
        ['suddenly', '突然地'], ['quickly', '快速地'],
        ['carefully', '仔细地'], ['easily', '容易地'],
        ['slowly', '慢慢地'], ['finally', '最后'],
        ['immediately', '立刻'],
        ['abroad', '在国外'], ['anywhere', '任何地方'],
        ['everywhere', '到处'], ['somewhere', '某个地方'],
        ['history', '历史'], ['language', '语言'],
        ['story', '故事'], ['news', '新闻'],
        ['information', '信息'], ['advice', '建议'],
        ['idea', '主意'], ['example', '例子'],
        ['fact', '事实'], ['truth', '真相'],
        ['problem', '问题'], ['solution', '解决方法'],
        ['reason', '理由'], ['result', '结果'],
        ['mistake', '错误'], ['experience', '经验/经历'],
        ['business', '生意/事务'], ['company', '公司'],
        ['group', '组/群体'], ['organization', '组织'],
        ['government', '政府'], ['community', '社区'],
        ['nature', '自然'], ['environment', '环境'],
        ['science', '科学'], ['technology', '技术'],
        ['health', '健康'], ['education', '教育'],
        ['travel', '旅行'], ['transport', '交通'],
        ['communication', '交流'], ['relationship', '关系'],
        ['success', '成功'], ['future', '未来'],
        ['minute', '分钟'], ['hour', '小时'], ['second', '秒'],
        ['date', '日期'], ['calendar', '日历'],
        ['ago', '以前'], ['recent', '最近的'],
        ['present', '现在/礼物'], ['past', '过去'],
        ['modern', '现代的'], ['ancient', '古代的'],
        ['only', '仅仅/唯一的'], ['single', '单一的/单身'],
        ['several', '几个的'], ['various', '各种的'],
        ['common', '常见的'], ['normal', '正常的'],
        ['strange', '奇怪的'], ['usual', '通常的'],
        ['useful', '有用的'], ['useless', '无用的'],
        ['correct', '正确的'], ['incorrect', '不正确的'],
        ['general', '一般的/将军'], ['particular', '特定的'],
        ['simple', '简单的'], ['complex', '复杂的'],
        ['whole', '整个的'], ['entire', '全部的'],
        ['middle', '中间'], ['center', '中心'],
        ['edge', '边缘'], ['corner', '角落'],
        ['back', '后面/背部'], ['front', '前面'],
        ['above', '在...上方'], ['below', '在...下方'],
        ['against', '反对/靠'], ['along', '沿着'],
        ['through', '穿过'], ['across', '横穿'],
        ['towards', '朝/向'], ['onto', '到...上面'],
        ['according', '根据'], ['beside', '在...旁边'],
        ['among', '在...之中'],
        ['neighbor', '邻居'], ['stranger', '陌生人'],
        ['guest', '客人'], ['owner', '主人/所有者'],
        ['member', '成员'], ['leader', '领导者'],
        ['enemy', '敌人'], ['partner', '伙伴/搭档'],
        ['attitude', '态度'], ['behavior', '行为'],
        ['choice', '选择'], ['decision', '决定'],
        ['effort', '努力'], ['energy', '能量/精力'],
        ['habit', '习惯'], ['hobby', '爱好'],
        ['accident', '事故'], ['emergency', '紧急情况'],
        ['event', '事件'], ['situation', '情况'],
        ['condition', '条件/状况'], ['quality', '质量/品质'],
        ['value', '价值'], ['price', '价格'],
        ['product', '产品'], ['material', '材料'],
        ['machine', '机器'], ['engine', '引擎'],
        ['internet', '互联网'], ['website', '网站'],
        ['screen', '屏幕'], ['battery', '电池'],
        ['volume', '音量/体积'], ['channel', '频道/通道'],
        ['button', '按钮'], ['switch', '开关'],
        ['direction', '方向'], ['distance', '距离'],
        ['length', '长度'], ['height', '高度'],
        ['weight', '重量'], ['size', '尺寸'],
        ['shape', '形状'], ['position', '位置/职位'],
        ['level', '水平/级别'], ['standard', '标准'],
        ['private', '私人的'], ['public', '公共的'],
        ['personal', '个人的'], ['professional', '专业的'],
        ['social', '社会的'], ['political', '政治的'],
        ['economic', '经济的'], ['cultural', '文化的'],
        ['national', '国家的'], ['international', '国际的'],
        ['natural', '自然的'], ['physical', '身体的/物理的'],
        ['mental', '精神的'], ['emotional', '情感的'],
    ];
    const B1_WORDS = [
        ['ability', '能力'], ['absence', '缺席'], ['absolute', '绝对的'],
        ['absorb', '吸收'], ['abstract', '抽象'], ['academic', '学术的'],
        ['access', '进入/通道'], ['accomplish', '完成'], ['account', '账户/描述'],
        ['achieve', '达到/取得'], ['acknowledge', '承认'], ['acquire', '获得'],
        ['adapt', '适应'], ['addition', '添加/附加'], ['adjust', '调整'],
        ['administration', '管理/行政'], ['admit', '承认/允许进入'],
        ['adopt', '采用/收养'], ['advance', '前进/进步'], ['advantage', '优势'],
        ['advertise', '做广告'], ['affair', '事务'], ['affect', '影响'],
        ['afford', '负担得起'], ['agency', '代理处'], ['agenda', '议程'],
        ['aggressive', '侵略的'], ['aid', '帮助/援助'], ['aim', '目标/瞄准'],
        ['alcohol', '酒精'], ['alive', '活着的'], ['alter', '改变'],
        ['alternative', '替代的/选择'], ['amaze', '使惊奇'], ['analysis', '分析'],
        ['announce', '宣布'], ['annual', '每年的'], ['anxiety', '焦虑'],
        ['apparent', '明显的'], ['appeal', '呼吁/吸引'], ['appetite', '食欲'],
        ['apply', '申请/应用'], ['appoint', '任命/约定'], ['appreciate', '感激/欣赏'],
        ['approach', '接近/方法'], ['appropriate', '适当的'], ['approve', '批准'],
        ['arise', '出现/产生'], ['arrange', '安排'], ['arrest', '逮捕'],
        ['artificial', '人工的'], ['aspect', '方面'], ['assess', '评估'],
        ['assign', '分配/指派'], ['assist', '协助'], ['associate', '关联/伙伴'],
        ['assume', '假设'], ['atmosphere', '气氛/大气'], ['attach', '附上/连接'],
        ['attempt', '尝试'], ['attend', '参加/出席'], ['attention', '注意力'],
        ['attract', '吸引'], ['authority', '权威/当局'], ['available', '可用的'],
        ['average', '平均的'], ['avoid', '避免'], ['award', '奖项'],
        ['aware', '意识到的'], ['balance', '平衡'], ['barrier', '障碍'],
        ['behave', '表现'], ['belief', '信念'], ['benefit', '利益/受益'],
        ['betray', '背叛'], ['bitter', '苦的/痛苦的'], ['blame', '责备'],
        ['bother', '打扰'], ['boundary', '边界'], ['brilliant', '杰出的'],
        ['budget', '预算'], ['burden', '负担'], ['campaign', '运动/战役'],
        ['capable', '有能力的'], ['capacity', '容量/能力'], ['capture', '捕获'],
        ['career', '职业'], ['category', '类别'], ['cause', '原因/导致'],
        ['cease', '停止'], ['champion', '冠军'], ['chaos', '混乱'],
        ['character', '性格/角色'], ['charity', '慈善'], ['chart', '图表'],
        ['circumstance', '情况/环境'], ['citizen', '公民'], ['civil', '公民的/民事的'],
        ['claim', '声称/要求'], ['classic', '经典的'], ['client', '客户'],
        ['climate', '气候'], ['coach', '教练'], ['collapse', '崩溃/倒塌'],
        ['colleague', '同事'], ['collection', '收藏/收集'], ['combine', '结合'],
        ['comfort', '安慰/舒适'], ['command', '命令/指挥'], ['comment', '评论'],
        ['commerce', '商业'], ['commit', '承诺/犯(罪)'], ['communicate', '交流'],
        ['companion', '同伴'], ['compare', '比较'], ['compete', '竞争'],
        ['complain', '抱怨'], ['complete', '完成/完整的'], ['complex', '复杂的'],
        ['component', '组成部分'], ['compose', '组成/创作'], ['concentrate', '集中'],
        ['concept', '概念'], ['concern', '关心/担忧'], ['conclude', '总结/得出结论'],
        ['concrete', '具体的/混凝土'], ['conduct', '行为/进行'],
        ['conference', '会议'], ['confess', '承认/忏悔'],
        ['confidence', '信心'], ['confirm', '确认'], ['conflict', '冲突'],
        ['confuse', '使困惑'], ['connect', '连接'], ['conscious', '有意识的'],
        ['consequence', '结果/后果'], ['conservative', '保守的'],
        ['consider', '考虑'], ['consistent', '一致的'], ['constant', '不断的/常数'],
        ['construct', '建造'], ['consult', '咨询'], ['consume', '消费'],
        ['contact', '联系/接触'], ['contain', '包含'], ['contemporary', '当代的'],
        ['content', '内容/满足的'], ['contest', '竞赛'], ['context', '上下文/背景'],
        ['contract', '合同'], ['contrast', '对比'], ['contribute', '贡献'],
        ['controversy', '争议'], ['convenient', '方便的'], ['convention', '惯例/大会'],
        ['convince', '说服'], ['cooperate', '合作'], ['cope', '应对'],
        ['corporate', '公司的'], ['correspond', '通信/对应'],
        ['council', '委员会'], ['counsel', '建议/辅导'], ['count', '计数/重要'],
        ['courage', '勇气'], ['craft', '工艺'], ['crash', '碰撞/崩溃'],
        ['create', '创造'], ['creative', '有创造力的'], ['credit', '信用/学分'],
        ['crew', '船员/工作人员'], ['crime', '犯罪'], ['crisis', '危机'],
        ['criteria', '标准'], ['critical', '批评的/关键的'], ['crop', '庄稼'],
        ['crucial', '关键的'], ['cultivate', '培养/耕种'], ['curious', '好奇的'],
        ['currency', '货币'], ['current', '当前的/水流'], ['custom', '习俗/海关'],
        ['damage', '损坏'], ['debate', '辩论'], ['debt', '债务'],
        ['decade', '十年'], ['declare', '宣布'], ['decline', '下降/拒绝'],
        ['defeat', '击败'], ['defend', '辩护/防御'], ['define', '定义'],
        ['definite', '明确的'], ['deliberate', '故意的'], ['delicate', '精致的/微妙的'],
        ['deliver', '递送/交付'], ['demand', '需求/要求'], ['demonstrate', '展示/证明'],
        ['deny', '否认'], ['depart', '离开/出发'], ['depend', '依赖'],
        ['deposit', '存款/押金'], ['depress', '使沮丧'], ['derive', '源于'],
        ['deserve', '值得'], ['desire', '渴望'], ['destination', '目的地'],
        ['destroy', '摧毁'], ['detect', '检测'], ['determine', '决定/确定'],
        ['develop', '发展/开发'], ['device', '设备/装置'], ['devote', '奉献'],
        ['dialogue', '对话'], ['diet', '饮食'], ['differ', '不同'],
        ['dimension', '维度'], ['diploma', '文凭'], ['discipline', '纪律/学科'],
        ['discover', '发现'], ['discrimination', '歧视/辨别'],
        ['discuss', '讨论'], ['dismiss', '驳回/解雇'], ['display', '展示/显示'],
        ['dispute', '争议'], ['distribution', '分配/分销'], ['diverse', '多样的'],
        ['document', '文件'], ['domestic', '国内的/家庭的'], ['dominate', '主导/控制'],
        ['draft', '草案'], ['dramatic', '戏剧性的'], ['dread', '恐惧'],
        ['eager', '渴望的'], ['economy', '经济'], ['edition', '版本'],
        ['effective', '有效的'], ['efficient', '高效率的'], ['elaborate', '精心制作的'],
        ['elect', '选举'], ['element', '元素/要素'], ['eliminate', '消除'],
        ['embrace', '拥抱/包含'], ['emerge', '出现/浮现'], ['emission', '排放'],
        ['emotion', '情感'], ['emphasis', '强调'], ['empire', '帝国'],
        ['employee', '员工'], ['employer', '雇主'], ['enable', '使能够'],
        ['encounter', '遇到'], ['encourage', '鼓励'], ['enforce', '执行/强制'],
        ['engage', '从事/吸引'], ['engine', '引擎'], ['enhance', '增强'],
        ['enormous', '巨大的'], ['ensure', '确保'], ['enterprise', '企业'],
        ['entertain', '娱乐'], ['enthusiasm', '热情'], ['entire', '整个的'],
        ['entrance', '入口'], ['entry', '进入/条目'], ['environment', '环境'],
        ['episode', '集/片段'], ['equal', '平等的'], ['equipment', '设备'],
        ['equivalent', '等同的'], ['era', '时代'], ['error', '错误'],
        ['escape', '逃跑/逃避'], ['essential', '必要的/本质的'],
        ['establish', '建立'], ['estate', '房地产/遗产'], ['estimate', '估计'],
        ['evaluate', '评估'], ['evident', '明显的'], ['evil', '邪恶的'],
        ['evolution', '进化/演变'], ['exact', '准确的'], ['examine', '检查/考试'],
        ['exceed', '超过'], ['excellent', '卓越的'], ['exception', '例外'],
        ['excess', '过量'], ['exchange', '交换/兑换'], ['excite', '使兴奋'],
        ['exclude', '排除'], ['execute', '执行/处决'], ['exhibit', '展出/展示'],
        ['expand', '扩展'], ['expense', '花费/开支'], ['exploit', '利用/开采'],
        ['explore', '探索'], ['export', '出口'], ['expose', '暴露/揭露'],
        ['extend', '延伸/延长'], ['extensive', '广泛的'], ['external', '外部的'],
        ['extraordinary', '非凡的'], ['extreme', '极端的'],
        ['facility', '设施/便利'], ['factor', '因素'], ['faculty', '能力/全体教员'],
        ['faith', '信念/信任'], ['fashion', '时尚'], ['feature', '特征/特色'],
        ['feedback', '反馈'], ['feminine', '女性的'], ['fiction', '小说'],
        ['fierce', '凶猛的'], ['financial', '财务的'], ['firm', '坚定的/公司'],
        ['flexible', '灵活的'], ['focus', '聚焦/重点'], ['forecast', '预测'],
        ['formula', '公式'], ['fortune', '财富/运气'], ['foundation', '基础/基金会'],
        ['fragment', '碎片'], ['framework', '框架'], ['frequency', '频率'],
        ['friction', '摩擦'], ['frustrate', '使沮丧'], ['function', '功能/函数'],
        ['fund', '资金/基金'], ['fundamental', '基本的'], ['furthermore', '此外'],
        ['generate', '产生/生成'], ['generation', '一代/产生'], ['generous', '慷慨的'],
        ['genius', '天才'], ['genuine', '真正的/真诚的'],
        ['global', '全球的'], ['glory', '荣耀'], ['govern', '统治/治理'],
        ['graph', '图表'], ['grasp', '掌握/抓住'], ['guarantee', '保证'],
        ['guideline', '指导方针'], ['guilty', '有罪的/内疚的'],
        ['harm', '伤害'], ['harmony', '和谐'], ['harsh', '严酷的'],
        ['headline', '头条'], ['headquarters', '总部'], ['heal', '治愈'],
        ['hence', '因此'], ['hesitate', '犹豫'], ['highlight', '强调/高亮'],
        ['hint', '暗示'], ['horizon', '地平线/眼界'], ['horror', '恐怖'],
        ['host', '主人/宿主'], ['hostile', '敌对的'], ['household', '家庭/家用的'],
        ['humanity', '人类/人性'], ['humor', '幽默'], ['hypothesis', '假设'],
        ['ideal', '理想的'], ['identify', '识别/认同'], ['ignore', '忽视'],
        ['illegal', '非法的'], ['illustrate', '说明/图解'], ['image', '图像/形象'],
        ['imagination', '想象力'], ['imitate', '模仿'], ['immense', '巨大的'],
        ['immigrant', '移民'], ['immune', '免疫的'], ['impact', '影响/冲击'],
        ['implement', '实施/工具'], ['implication', '含义/暗示'],
        ['imply', '暗示'], ['import', '进口'], ['impose', '强加/征收'],
        ['impress', '留下印象'], ['impulse', '冲动'], ['incident', '事件/事故'],
        ['incline', '倾斜/倾向于'], ['income', '收入'], ['incorporate', '合并/包含'],
        ['indicate', '表明/指示'], ['individual', '个人的/个体'],
        ['inevitable', '不可避免的'], ['infant', '婴儿'], ['infect', '感染'],
        ['infer', '推断'], ['inflation', '通货膨胀'], ['influence', '影响'],
        ['inform', '通知'], ['ingredient', '成分/要素'],
        ['inhabit', '居住于'], ['inherit', '继承'], ['initial', '最初的'],
        ['initiate', '开始/发起'], ['injure', '伤害'], ['inner', '内部的'],
        ['innocent', '无辜的/天真的'], ['innovation', '创新'],
        ['input', '输入'], ['inquiry', '询问/调查'], ['insert', '插入'],
        ['insight', '洞察力'], ['inspect', '检查'], ['inspire', '激励/启发'],
        ['install', '安装'], ['instance', '实例/例子'], ['institute', '学院/机构'],
        ['instrument', '工具/乐器'], ['insult', '侮辱'], ['insurance', '保险'],
        ['integrate', '整合'], ['intellectual', '智力的/知识分子'],
        ['intelligence', '智力/情报'], ['intend', '打算'], ['intense', '激烈的/强烈的'],
        ['interact', '互动/相互作用'], ['interfere', '干涉'], ['interior', '内部的'],
        ['internal', '内部的'], ['interpret', '解释/口译'],
        ['interrupt', '打断'], ['interval', '间隔'], ['intervene', '干预'],
        ['intimate', '亲密的'], ['introduce', '介绍/引进'],
        ['invade', '入侵'], ['invent', '发明'], ['invest', '投资'],
        ['investigate', '调查'], ['involve', '涉及/参与'], ['isolate', '孤立/隔离'],
        ['issue', '问题/发行'], ['journal', '日记/期刊'], ['judgment', '判断/审判'],
        ['junction', '连接点'], ['junior', '初级的/低级的'],
        ['jury', '陪审团'], ['justice', '正义/司法'],
        ['keen', '热衷的/敏锐的'], ['knowledge', '知识'],
        ['label', '标签'], ['labor', '劳动'], ['landscape', '风景'],
        ['launch', '发射/启动'], ['layer', '层'], ['layout', '布局'],
        ['league', '联盟/联赛'], ['legacy', '遗产'], ['legal', '合法的'],
        ['legend', '传说'], ['legislation', '立法'], ['legitimate', '合法的/合理的'],
        ['leisure', '休闲'], ['liberal', '自由的/开放的'], ['liberty', '自由'],
        ['likewise', '同样地'], ['limit', '限制'], ['link', '链接/联系'],
        ['literacy', '读写能力'], ['literary', '文学的'], ['literature', '文学'],
        ['load', '负荷/加载'], ['loan', '贷款'], ['locate', '位于/找出'],
        ['logic', '逻辑'], ['loose', '松的'], ['loyal', '忠诚的'],
        ['luxury', '奢侈'],
        ['maintain', '维持/保养'], ['major', '主要的/专业'], ['majority', '大多数'],
        ['manufacture', '制造'], ['margin', '边缘/利润'], ['mass', '大量/群众'],
        ['massive', '大量的'], ['master', '大师/掌握'], ['mate', '伙伴'],
        ['mature', '成熟的'], ['maximum', '最大值'], ['mean', '意思是/平均值'],
        ['mechanism', '机制'], ['medium', '媒介/中等的'], ['melt', '融化'],
        ['merchant', '商人'], ['mere', '仅仅的'], ['merit', '优点/价值'],
        ['method', '方法'], ['mild', '温和的'], ['military', '军事的'],
        ['mineral', '矿物'], ['minimum', '最小值'], ['minor', '较小的/次要的'],
        ['minority', '少数'], ['miracle', '奇迹'], ['mobile', '移动的'],
        ['moderate', '适度的/温和的'], ['modify', '修改'], ['monitor', '监控/监视器'],
        ['monopoly', '垄断'], ['mood', '心情/情绪'], ['moral', '道德的'],
        ['moreover', '此外/而且'], ['mortgage', '抵押贷款'], ['mostly', '主要地/大部分'],
        ['motivate', '激励'], ['mutual', '相互的'],
        ['narrative', '叙述/故事'], ['narrow', '狭窄的'], ['nation', '民族/国家'],
        ['navigation', '导航'], ['neat', '整洁的'], ['necessarily', '必然地'],
        ['negative', '否定的/消极的'], ['negotiate', '谈判/协商'],
        ['nerve', '神经/勇气'], ['network', '网络'],
        ['neutral', '中立的'], ['nevertheless', '然而'], ['noble', '高贵的'],
        ['nonetheless', '尽管如此'], ['norm', '规范/标准'],
        ['notion', '概念/观念'], ['novel', '小说/新颖的'], ['numerous', '许多的'],
        ['nursery', '托儿所/苗圃'], ['obey', '服从'], ['object', '物体/反对'],
        ['objective', '客观的/目标'], ['obligation', '义务/责任'],
        ['observe', '观察/遵守'], ['obtain', '获得'], ['obvious', '明显的'],
        ['occasion', '场合/时机'], ['occupy', '占据/使忙碌'],
        ['offence', '冒犯/犯罪'], ['offend', '冒犯/得罪'],
        ['operate', '操作/经营'], ['opinion', '意见/看法'],
        ['opponent', '对手'], ['opportunity', '机会'], ['oppose', '反对'],
        ['opposite', '相反的/对面的'], ['option', '选择'], ['orbit', '轨道'],
        ['organ', '器官/机构'], ['organic', '有机的/组织的'],
        ['orientation', '定向/方向'], ['original', '原来的/原创的'],
        ['outcome', '结果/结局'], ['outline', '大纲/轮廓'], ['output', '输出/产量'],
        ['overall', '全面的/总体上'], ['overcome', '克服'],
        ['overlap', '重叠'], ['overlook', '忽视/俯视'], ['overseas', '海外的'],
        ['owe', '欠(债)'], ['ownership', '所有权'],
        ['pace', '步伐/速度'], ['pack', '打包/包装'], ['panel', '面板/专家组'],
        ['paragraph', '段落'], ['parallel', '平行的/类似的'],
        ['participant', '参与者'], ['participate', '参与'],
        ['passion', '热情/激情'], ['passive', '被动的'],
        ['path', '路径'], ['patience', '耐心'], ['patient', '病人/耐心的'],
        ['pattern', '模式/图案'], ['pause', '暂停'], ['peak', '顶峰'],
        ['penalty', '处罚/惩罚'], ['perceive', '感知/察觉'],
        ['percent', '百分比'], ['perception', '感知/理解'], ['perfect', '完美的'],
        ['perform', '表演/执行'], ['period', '时期/周期'],
        ['permanent', '永久的'], ['permit', '允许/许可证'],
        ['persist', '坚持/持续'], ['personality', '个性/人格'],
        ['perspective', '视角/观点'], ['persuade', '说服'],
        ['phase', '阶段'], ['phenomenon', '现象'], ['philosophy', '哲学'],
        ['phrase', '短语'], ['physician', '内科医生'], ['pilot', '飞行员/试点'],
        ['plain', '平原/清楚的'], ['platform', '平台'], ['pleasure', '快乐/愉快'],
        ['plot', '情节/阴谋'], ['plug', '插头/塞子'], ['plus', '加/加上'],
        ['poetry', '诗歌'], ['poison', '毒药'], ['polish', '打磨/抛光'],
        ['poll', '民意调查'], ['pollution', '污染'], ['pool', '水池/共用'],
        ['portion', '部分'], ['portrait', '肖像/描绘'],
        ['pose', '姿势/造成'], ['positive', '积极的/肯定的'],
        ['possess', '拥有'], ['potential', '潜在的/潜力'],
        ['pour', '倒/倾泻'], ['poverty', '贫困'], ['powerful', '强大的'],
        ['practical', '实际的/实用的'], ['pray', '祈祷'],
        ['precise', '精确的'], ['predict', '预测'], ['preference', '偏好'],
        ['pregnant', '怀孕的'], ['prejudice', '偏见'],
        ['premises', '经营场所/前提'], ['premium', '溢价/保险费'],
        ['prescribe', '开药方/规定'], ['presentation', '展示/报告'],
        ['preserve', '保存/保护'], ['president', '总统/总裁'],
        ['pressure', '压力'], ['presumably', '大概/可能'],
        ['prevail', '盛行/占上风'], ['prevent', '阻止/防止'],
        ['previous', '以前的'], ['pride', '骄傲/自豪'],
        ['primary', '主要的/初级的'], ['prime', '首要的/主要的'],
        ['principal', '主要的/校长'], ['principle', '原则/原理'],
        ['priority', '优先/重点'], ['privilege', '特权'],
        ['procedure', '程序/步骤'], ['proceed', '进行/继续'],
        ['process', '过程/处理'], ['proclaim', '宣布/声明'],
        ['produce', '生产/制作'], ['profession', '职业'],
        ['profit', '利润/受益'], ['profound', '深刻的/深远的'],
        ['program', '程序/节目'], ['progress', '进步/进展'],
        ['prohibit', '禁止'], ['project', '项目/计划'],
        ['prominent', '突出的/著名的'], ['promise', '承诺'],
        ['promote', '促进/推广'], ['prompt', '迅速的/提示'],
        ['proof', '证据'], ['proper', '适当的/正确的'],
        ['property', '财产/房产'], ['proportion', '比例/部分'],
        ['proposal', '提议/方案'], ['propose', '提议/求婚'],
        ['prospect', '前景/展望'], ['protect', '保护'],
        ['protest', '抗议/反对'], ['prove', '证明'],
        ['provide', '提供'], ['province', '省/领域'],
        ['provision', '供应/条款'], ['provoke', '激起/挑衅'],
        ['psychological', '心理的'], ['publication', '出版/刊物'],
        ['publish', '出版/发表'], ['pulse', '脉搏/脉冲'],
        ['pump', '泵/抽水'], ['purchase', '购买'],
        ['pursue', '追求/追赶'], ['qualification', '资格/学历'],
        ['quote', '引用/报价'],
        ['radical', '根本的/激进的'], ['rage', '暴怒'],
        ['random', '随机的'], ['range', '范围/排列'],
        ['rank', '等级/排名'], ['rapid', '迅速的'],
        ['rare', '稀有的/罕见的'], ['ratio', '比率'],
        ['rational', '理性的'], ['raw', '生的/原始的'],
        ['react', '反应'], ['readily', '容易地/乐意地'],
        ['realistic', '现实的'], ['realize', '意识到/实现'],
        ['realm', '领域/王国'], ['rear', '后面/抚养'],
        ['reasonable', '合理的'], ['rebel', '反叛者'], ['recall', '回忆/召回'],
        ['receipt', '收据/接收'], ['receiver', '接收器/听筒'],
        ['recession', '衰退'], ['recipe', '食谱/秘诀'],
        ['reckon', '认为/估计'], ['recognition', '识别/承认'],
        ['recommend', '推荐/建议'], ['reconcile', '调解/和解'],
        ['reconstruct', '重建'], ['recover', '恢复/康复'],
        ['recreation', '娱乐/消遣'], ['recruit', '招募/招聘'],
        ['reduce', '减少/降低'], ['refer', '参考/提及'],
        ['reflect', '反映/反射'], ['reform', '改革'],
        ['refresh', '使恢复/刷新'], ['refuge', '避难所'],
        ['refugee', '难民'], ['refund', '退款'],
        ['regard', '认为/尊重'], ['regime', '政权/制度'],
        ['region', '地区/区域'], ['register', '登记/注册'],
        ['regulate', '调节/管理'], ['reinforce', '加强/增援'],
        ['reject', '拒绝/排斥'], ['relate', '关联/叙述'],
        ['release', '释放/发布'], ['relevant', '相关的'],
        ['relief', '减轻/救济'], ['relieve', '减轻/缓解'],
        ['rely', '依赖/信赖'], ['remain', '保持/剩余'],
        ['remark', '评论/备注'], ['remedy', '补救/治疗'],
        ['remind', '提醒'], ['remote', '遥远的/远程的'],
        ['remove', '移除/移走'], ['render', '提供/使成为'],
        ['renew', '更新/续期'], ['rent', '租金/租用'],
        ['repair', '修理'], ['replace', '替换/取代'],
        ['represent', '代表/表示'], ['reproduce', '复制/繁殖'],
        ['reputation', '名声/名誉'], ['request', '请求/要求'],
        ['require', '需要/要求'], ['rescue', '营救'],
        ['resemble', '类似于'], ['reserve', '保留/预订'],
        ['reside', '居住/存在'], ['residence', '住宅/居住'],
        ['resign', '辞职'], ['resist', '抵抗/抵制'],
        ['resolution', '决心/解决方案'], ['resolve', '解决/决定'],
        ['resource', '资源'], ['respond', '回应/响应'],
        ['responsible', '负责的'], ['restore', '恢复/修复'],
        ['restrain', '抑制/约束'], ['restrict', '限制/约束'],
        ['retain', '保留'], ['retire', '退休'],
        ['retreat', '撤退/隐居'], ['reveal', '揭示/透露'],
        ['revenue', '收入/税收'], ['reverse', '反转/相反的'],
        ['revise', '修订/复习'], ['revolution', '革命/变革'],
        ['reward', '奖励/报酬'], ['rhythm', '节奏/韵律'],
        ['rid', '摆脱'], ['rigid', '僵硬的/严格的'],
        ['rival', '对手/竞争的'], ['romantic', '浪漫的'],
        ['rotate', '旋转/轮流'], ['routine', '常规/例行公事'],
        ['royal', '皇家的'], ['ruin', '毁灭/废墟'],
        ['rural', '农村的'], ['sacred', '神圣的'],
        ['sacrifice', '牺牲/献祭'], ['sake', '缘故/目的'],
        ['salary', '薪水'], ['sample', '样品/样本'],
        ['satellite', '卫星'], ['satisfy', '满足/使满意'],
        ['scale', '规模/比例'], ['scan', '扫描/浏览'],
        ['scandal', '丑闻'], ['scatter', '分散/散落'],
        ['schedule', '日程/时间表'], ['scheme', '方案/计划'],
        ['scholar', '学者'], ['scope', '范围/余地'],
        ['scratch', '抓/划伤'], ['script', '脚本/剧本'],
        ['seal', '密封/印章'], ['search', '搜索/搜查'],
        ['secondary', '次要的/中级的'], ['secret', '秘密'],
        ['secure', '安全的/获得'], ['seek', '寻求/寻找'],
        ['segment', '部分/段'], ['select', '选择/挑选'],
        ['senior', '高级的/年长的'], ['sense', '感觉/意义'],
        ['sensitive', '敏感的'], ['sentence', '句子/判决'],
        ['sequence', '序列/顺序'], ['series', '系列/连续'],
        ['session', '会议/时段'], ['settle', '解决/定居'],
        ['severe', '严重的/严厉的'], ['shallow', '浅的/肤浅的'],
        ['shame', '羞耻/惭愧'], ['shelter', '庇护所/遮蔽'],
        ['shift', '转换/转移'], ['shock', '震惊/冲击'],
        ['shortage', '短缺'], ['significance', '意义/重要性'],
        ['significant', '重要的/显著的'], ['silence', '沉默/安静'],
        ['similar', '相似的'], ['simulate', '模拟'],
        ['sin', '罪孽'], ['sincere', '真诚的'],
        ['site', '地点/场所'], ['sketch', '素描/草图'],
        ['skill', '技能/技巧'], ['slight', '轻微的/瘦小的'],
        ['slope', '斜坡/坡度'], ['smart', '聪明的'],
        ['smooth', '光滑的/顺利的'], ['snap', '折断/快照'],
        ['solar', '太阳的'], ['sole', '唯一的/脚底'],
        ['solid', '固体的/坚实的'], ['somewhat', '有点/稍微'],
        ['sophisticated', '复杂的/精密的/世故的'],
        ['soul', '灵魂/精神'], ['source', '来源/源头'],
        ['span', '跨度/持续时间'], ['spare', '多余的/备用的'],
        ['spark', '火花/引发'], ['specialist', '专家'],
        ['species', '物种'], ['specific', '具体的/特定的'],
        ['specify', '指定/明确说明'], ['spectacular', '壮观的'],
        ['spectrum', '光谱/范围'], ['sphere', '球体/领域'],
        ['spirit', '精神/灵魂'], ['spiritual', '精神的/灵性的'],
        ['spite', '恶意/尽管'], ['split', '分裂/分开'],
        ['sponsor', '赞助商/赞助'], ['spot', '地点/斑点'],
        ['spread', '传播/展开'], ['stable', '稳定的'],
        ['staff', '员工/职员'], ['stage', '阶段/舞台'],
        ['stake', '赌注/利害关系'], ['standard', '标准'],
        ['stare', '凝视/盯着看'], ['statistics', '统计/统计数据'],
        ['status', '状态/地位'], ['steady', '稳定的/持续的'],
        ['steep', '陡峭的/急剧的'], ['stem', '茎/源于'],
        ['stereotype', '刻板印象'], ['stick', '棍棒/粘住'],
        ['stimulate', '刺激/激励'], ['stir', '搅拌/激起'],
        ['stock', '股票/库存'], ['storage', '存储/仓库'],
        ['strain', '压力/拉紧'], ['strategy', '战略/策略'],
        ['stream', '溪流/流'], ['strengthen', '加强/增强'],
        ['stress', '压力/强调'], ['stretch', '伸展/拉伸'],
        ['strict', '严格的/精确的'], ['stride', '大步/进展'],
        ['strike', '罢工/打击'], ['strip', '条/剥去'],
        ['stroke', '中风/抚摸/笔画'], ['structure', '结构/构造'],
        ['struggle', '奋斗/挣扎'], ['studio', '工作室/演播室'],
        ['stuff', '东西/填充'], ['submit', '提交/服从'],
        ['subsequent', '随后的'], ['substance', '物质/实质'],
        ['substantial', '大量的/实质的'], ['substitute', '替代/替补'],
        ['subtle', '微妙的/精巧的'], ['suburb', '郊区'],
        ['succeed', '成功/接替'], ['sufficient', '足够的/充分的'],
        ['suggest', '建议/暗示'], ['suicide', '自杀'],
        ['suit', '适合/套装'], ['sum', '总和/金额'],
        ['summary', '摘要/总结'], ['summit', '峰会/顶点'],
        ['superb', '极好的/卓越的'], ['superior', '上级的/优越的'],
        ['supplement', '补充/增补'], ['supply', '供应/供给'],
        ['suppose', '假设/认为'], ['supreme', '最高的/至高的'],
        ['surface', '表面/浮现'], ['surgery', '手术/外科'],
        ['surplus', '剩余/过剩'], ['surrender', '投降/交出'],
        ['surround', '包围/环境'], ['survey', '调查/测量'],
        ['survive', '幸存/存活'], ['suspect', '怀疑/嫌疑犯'],
        ['suspend', '暂停/悬挂'], ['sustain', '维持/支撑'],
        ['symbol', '符号/象征'], ['sympathy', '同情/同感'],
        ['symptom', '症状/征兆'], ['synthetic', '合成的/人造的'],
        ['system', '系统/体系'], ['tackle', '处理/ tackle'],
        ['tactic', '策略/战术'], ['target', '目标/靶子'],
        ['tariff', '关税'], ['task', '任务'],
        ['technique', '技术/技巧'], ['technology', '技术'],
        ['temple', '寺庙/太阳穴'], ['temporary', '暂时的/临时的'],
        ['tempt', '诱惑/吸引'], ['tendency', '趋势/倾向'],
        ['tender', '嫩的/温柔的'], ['tense', '紧张的/时态'],
        ['tension', '紧张/张力'], ['terminal', '终端的/终点'],
        ['territory', '领土/领域'], ['terror', '恐怖/惊骇'],
        ['texture', '质地/纹理'], ['theater', '剧院/剧场'],
        ['theme', '主题'], ['theoretical', '理论的'],
        ['therapy', '治疗/疗法'], ['thereby', '因此/从而'],
        ['therefore', '因此/所以'], ['thermometer', '温度计'],
        ['thorough', '彻底的/周密的'], ['threat', '威胁'],
        ['threaten', '威胁/恐吓'], ['thrill', '激动/震颤'],
        ['thrive', '繁荣/茁壮成长'], ['tissue', '组织/纸巾'],
        ['tolerance', '容忍/宽容'], ['tone', '语调/色调'],
        ['topic', '话题/主题'], ['torture', '折磨/拷问'],
        ['tough', '坚韧的/艰难的'], ['trace', '追踪/痕迹'],
        ['track', '轨道/追踪'], ['trade', '贸易/交易'],
        ['tradition', '传统'], ['traffic', '交通/流量'],
        ['tragedy', '悲剧/惨剧'], ['trail', '小径/追踪'],
        ['transfer', '转移/转让'], ['transform', '转变/改造'],
        ['transition', '过渡/转变'], ['transmit', '传输/传播'],
        ['transparent', '透明的'], ['transport', '运输/交通工具'],
        ['trap', '陷阱/困住'], ['treasure', '宝藏/珍视'],
        ['treat', '对待/治疗'], ['treatment', '治疗/待遇'],
        ['treaty', '条约/协议'], ['tremendous', '巨大的/惊人的'],
        ['trend', '趋势/潮流'], ['trial', '审判/试验'],
        ['tribe', '部落'], ['trigger', '触发/扳机'],
        ['triumph', '胜利/凯旋'], ['troop', '军队/部队'],
        ['tropical', '热带的'], ['truly', '真正地/真实地'],
        ['trust', '信任/委托'], ['tube', '管子/隧道'],
        ['tune', '曲调/调整'], ['tunnel', '隧道/地道'],
        ['tutor', '导师/辅导'], ['twin', '双胞胎/成对的'],
        ['twist', '扭转/扭曲'], ['typical', '典型的'],
        ['ultimate', '最终的/根本的'], ['unable', '不能的'],
        ['undergo', '经历/遭受'], ['undergraduate', '本科生'],
        ['underline', '强调/下划线'], ['undermine', '削弱/破坏'],
        ['undertake', '承担/从事'], ['undoubtedly', '毫无疑问地'],
        ['unemployment', '失业'], ['unexpected', '意外的'],
        ['unfold', '展开/展现'], ['unfortunate', '不幸的'],
        ['uniform', '制服/一致的'], ['union', '联盟/工会'],
        ['unique', '独特的/唯一的'], ['universal', '普遍的/宇宙的'],
        ['universe', '宇宙'], ['unlike', '不像/不同于'],
        ['unlikely', '不太可能的'], ['unusual', '不寻常的'],
        ['update', '更新'], ['upgrade', '升级'],
        ['urban', '城市的'], ['urge', '催促/冲动'],
        ['utter', '完全的/说出'],
        ['valid', '有效的/合理的'], ['valuable', '有价值的/宝贵的'],
        ['van', '厢式货车'], ['vanish', '消失/消散'],
        ['variable', '可变的/变量'], ['variation', '变化/变异'],
        ['vast', '广阔的/巨大的'], ['venture', '冒险/企业'],
        ['verify', '验证/核实'], ['version', '版本/说法'],
        ['vertical', '垂直的'], ['vessel', '容器/船只'],
        ['veteran', '老手/退伍军人'], ['via', '通过/经由'],
        ['vibrate', '振动/颤动'], ['vice', '恶习/副的'],
        ['victim', '受害者/牺牲品'], ['victory', '胜利'],
        ['view', '观点/景色'], ['violate', '违反/侵犯'],
        ['violence', '暴力/激烈'], ['virtual', '虚拟的/实际的'],
        ['virtue', '美德/优点'], ['virus', '病毒'],
        ['visible', '可见的/明显的'], ['vision', '视力/愿景'],
        ['vital', '至关重要的/生命的'], ['vivid', '生动的/鲜艳的'],
        ['vocabulary', '词汇/词汇量'], ['volume', '音量/体积/卷'],
        ['voluntary', '自愿的/志愿的'], ['vote', '投票/选举'],
        ['vulnerable', '脆弱的/易受伤的'],
        ['wage', '工资/发动'], ['wander', '漫步/闲逛'],
        ['warn', '警告/提醒'], ['warrior', '战士/勇士'],
        ['wealth', '财富/富有'], ['weapon', '武器'],
        ['welfare', '福利/幸福'], ['widespread', '广泛的/普遍的'],
        ['willing', '愿意的/乐意的'], ['wisdom', '智慧/明智'],
        ['withdraw', '撤回/提取'], ['witness', '目击者/证人'],
        ['workforce', '劳动力/职工'], ['workplace', '工作场所'],
        ['workshop', '车间/工作坊'], ['worship', '崇拜/敬拜'],
        ['worthwhile', '值得的'], ['wound', '伤口/受伤'],
        ['wrap', '包裹/缠绕'], ['yield', '产出/屈服'],
        ['zone', '区域/地带'], ['acquisition', '收购/习得'],
        ['adequate', '足够的/适当的'], ['advocate', '提倡/倡导者'],
        ['aggregate', '总计/聚合'], ['allegation', '指控/断言'],
        ['allocate', '分配/拨出'], ['anticipate', '预期/期望'],
        ['apparatus', '仪器/机构'], ['appliance', '电器/设备'],
        ['arbitrary', '任意的/武断的'], ['asset', '资产/优点'],
        ['audit', '审计/审核'], ['authorize', '授权/批准'],
        ['automate', '自动化'], ['autonomy', '自治/自主权'],
        ['benchmark', '基准/标准'], ['bias', '偏见/偏差'],
        ['bracket', '括号/等级'], ['breach', '违反/缺口'],
        ['bulk', '大量/体积'], ['bureaucracy', '官僚主义'],
        ['cabinet', '内阁/橱柜'], ['calculus', '微积分/计算'],
        ['calibrate', '校准/标准化'], ['candidate', '候选人/应试者'],
        ['capital', '资本/首都/大写'], ['catalog', '目录/编目'],
        ['census', '人口普查'], ['certify', '认证/证明'],
        ['chronic', '慢性的/长期的'], ['circuit', '电路/巡回'],
        ['citation', '引用/传票'], ['clause', '条款/从句'],
        ['cluster', '集群/聚集'], ['coalition', '联盟/联合'],
        ['cognitive', '认知的'], ['coherent', '连贯的/一致的'],
        ['coincide', '巧合/一致'], ['collaborate', '合作/协作'],
        ['commission', '委员会/委托'], ['commodity', '商品/大宗商品'],
        ['compatible', '兼容的/相容的'], ['compensate', '补偿/赔偿'],
        ['compile', '编译/汇编'], ['complement', '互补/补充'],
        ['compliance', '合规/服从'], ['component', '组成部分/组件'],
        ['compound', '复合的/化合物'], ['comprehensive', '全面的/综合的'],
        ['compulsory', '强制性的/必修的'], ['conceive', '构想/怀孕'],
        ['conception', '概念/构想'], ['concession', '让步/特许权'],
        ['conditional', '有条件的'], ['configuration', '配置/布局'],
        ['confine', '限制/禁闭'], ['conform', '符合/遵守'],
        ['conscience', '良心/良知'], ['consensus', '共识/一致意见'],
        ['consent', '同意/许可'], ['consolidate', '巩固/合并'],
        ['conspicuous', '显眼的/引人注目的'], ['constitute', '构成/建立'],
        ['constrain', '约束/限制'], ['consultant', '顾问/咨询师'],
        ['contemplate', '沉思/考虑'], ['contend', '主张/竞争'],
        ['contingent', '偶然的/应急的'], ['contradict', '反驳/矛盾'],
        ['controversial', '有争议的'], ['converge', '汇聚/趋同'],
        ['conversion', '转换/转化'], ['convey', '传达/运输'],
        ['conviction', '信念/定罪'], ['coordinate', '协调/坐标'],
        ['copyright', '版权/著作权'], ['correlation', '相关性/关联'],
        ['correspondence', '通信/一致'], ['corrupt', '腐败的/腐蚀'],
        ['counterpart', '对应的人/物'], ['criterion', '标准/准则'],
        ['cumulative', '累积的'], ['curriculum', '课程/全部课程'],
        ['database', '数据库'], ['deadline', '截止日期'],
        ['decisive', '果断的/决定性的'], ['declaration', '宣言/声明'],
        ['decompose', '分解/腐烂'], ['decree', '法令/判决'],
        ['dedicate', '奉献/致力于'], ['deem', '认为/视为'],
        ['deficiency', '缺乏/缺陷'], ['deficit', '赤字/亏损'],
        ['delegate', '代表/授权'], ['delete', '删除'],
        ['deliberately', '故意地/从容地'], ['democracy', '民主/民主制'],
        ['demographic', '人口的/人口统计的'],
        ['density', '密度/稠密'], ['depict', '描绘/描述'],
        ['deploy', '部署/调度'], ['depreciate', '贬值/折旧'],
        ['deputy', '副手/代表'], ['descend', '下降/ descended'],
        ['designate', '指定/任命'], ['destruction', '破坏/毁灭'],
        ['detach', '分离/拆下'], ['deteriorate', '恶化/退化'],
        ['diagnosis', '诊断'], ['differentiate', '区分/区别'],
        ['diffuse', '扩散/散布'], ['digest', '消化/文摘'],
        ['dilemma', '困境/两难'], ['dilute', '稀释/削弱'],
        ['diminish', '减少/缩小'], ['diplomat', '外交官'],
        ['disability', '残疾/障碍'], ['disable', '使残疾/禁用'],
        ['disaster', '灾难/灾祸'], ['discourse', '话语/论述'],
        ['discrete', '离散的/不连续的'], ['discretion', '谨慎/自由裁量权'],
        ['discrimination', '歧视/辨别'], ['dispatch', '派遣/发送'],
        ['displace', '取代/转移'], ['disposal', '处理/处置'],
        ['dissolve', '溶解/解散'], ['distinct', '不同的/明显的'],
        ['distinguish', '区分/辨别'], ['distort', '扭曲/歪曲'],
        ['distract', '分心/转移注意力'], ['distribute', '分配/分布'],
        ['disturb', '打扰/扰乱'], ['diverse', '多样的/不同的'],
        ['divert', '转移/使娱乐'], ['dividend', '股息/红利'],
        ['doctrine', '教义/学说'], ['domain', '领域/域名'],
        ['donation', '捐赠/捐款'], ['drastic', '激烈的/严厉的'],
        ['duration', '持续时间/期间'], ['dynamic', '动态的/充满活力的'],
        ['ecology', '生态/生态学'], ['ecosystem', '生态系统'],
        ['editorial', '社论的/编辑的'], ['efficiency', '效率/效能'],
        ['elaborate', '精心制作的/详尽的'], ['elastic', '弹性的/灵活的'],
        ['election', '选举'], ['electricity', '电力/电流'],
        ['electron', '电子'], ['elegant', '优雅的/高雅的'],
        ['eligible', '合格的/符合条件的'], ['elite', '精英/精英的'],
        ['eloquent', '雄辩的/有口才的'], ['embargo', '禁运/禁令'],
        ['embassy', '大使馆'], ['embed', '嵌入/植入'],
        ['embody', '体现/包含'], ['embryo', '胚胎'],
        ['emit', '发出/排放'], ['empathy', '共情/同理心'],
        ['empirical', '经验主义的/实证的'], ['empower', '授权/赋能'],
        ['enclose', '附上/围住'], ['encode', '编码/译码'],
        ['encyclopedia', '百科全书'], ['endorse', '背书/支持'],
        ['endure', '忍受/持久'], ['enlightenment', '启蒙/启迪'],
        ['enormous', '巨大的/庞大的'], ['enrich', '丰富/充实'],
        ['enroll', '注册/入学'], ['entity', '实体/组织'],
        ['entrepreneur', '创业者/企业家'], ['envisage', '设想/展望'],
        ['epidemic', '流行病/流行的'], ['episode', '片段/一集'],
        ['epoch', '纪元/时代'], ['equation', '方程/等式'],
        ['equilibrium', '均衡/平衡'], ['equity', '公平/股权'],
        ['equivalent', '等价的/等同的'], ['erosion', '侵蚀/腐蚀'],
        ['erratic', '不稳定的/古怪的'], ['escalate', '升级/加剧'],
        ['essence', '本质/精髓'], ['eternal', '永恒的/永久的'],
        ['ethical', '伦理的/道德的'], ['ethnic', '种族的/民族的'],
        ['evacuate', '疏散/撤离'], ['evoke', '唤起/引发'],
        ['exaggerate', '夸张/夸大'], ['examination', '考试/检查'],
        ['exceedingly', '极其/非常'], ['excel', '擅长/胜过'],
        ['excerpt', '摘录/节选'], ['excessive', '过度的/过多的'],
        ['exclusive', '排他的/专属的'], ['exempt', '豁免/免除'],
        ['exert', '施加/发挥'], ['exhaust', '耗尽/排气'],
        ['exile', '流放/流亡'], ['exotic', '异国的/外来的'],
        ['expertise', '专长/专业知识'], ['explicit', '明确的/清楚的'],
        ['exponential', '指数的/迅猛的'], ['extract', '提取/摘录'],
        ['extravagant', '奢侈的/过度的'], ['eyewitness', '目击者/见证人'],
        ['fabric', '织物/结构'], ['facilitate', '促进/使便利'],
        ['faction', '派系/派别'], ['famine', '饥荒'],
        ['fascinate', '使着迷/吸引'], ['fatigue', '疲劳/疲倦'],
        ['feasible', '可行的/可能得'], ['federation', '联邦/联盟'],
        ['fertile', '肥沃的/多产的'], ['fiber', '纤维/纤维质'],
        ['fiscal', '财政的/国库的'], ['fixture', '固定装置/预定赛事'],
        ['flaw', '缺陷/瑕疵'], ['flexibility', '灵活性/弹性'],
        ['fluctuate', '波动/起伏'], ['foremost', '最重要的/首要的'],
        ['forfeit', '没收/丧失'], ['formidable', '令人敬畏的/强大的'],
        ['formulate', '制定/规划'], ['fortify', '加强/加固'],
        ['foster', '培养/促进'], ['fraction', '分数/小部分'],
        ['franchise', '特许权/加盟'], ['fraud', '欺诈/骗局'],
        ['freight', '货运/货物'], ['frequency', '频率/频次'],
        ['friction', '摩擦/冲突'], ['frontier', '边界/前沿'],
        ['frown', '皱眉/不悦'], ['frustrate', '挫败/使沮丧'],
        ['fuel', '燃料/刺激'], ['fugitive', '逃亡者/短暂的'],
        ['furnish', '提供/布置'], ['fusion', '融合/聚变'],
        ['gadget', '小工具/小玩意'], ['galaxy', '星系/银河'],
        ['gallery', '画廊/美术馆'], ['gauge', '测量/仪表'],
        ['gaze', '凝视/注视'], ['gene', '基因/遗传因子'],
        ['generalize', '概括/归纳'], ['genetic', '基因的/遗传的'],
        ['genocide', '种族灭绝'], ['geology', '地质学'],
        ['gesture', '手势/姿态'], ['glacier', '冰川'],
        ['glamour', '魅力/吸引力'], ['gland', '腺体'],
        ['glide', '滑行/滑翔'], ['glimpse', '一瞥/瞥见'],
        ['gorgeous', '华丽的/极好的'], ['gossip', '八卦/闲话'],
        ['governance', '治理/管理'], ['grace', '优雅/恩典'],
        ['gradient', '梯度/坡度'], ['grant', '拨款/授予'],
        ['graze', '放牧/擦过'], ['grid', '网格/格栅'],
        ['grief', '悲伤/悲痛'], ['grim', '严峻的/冷酷的'],
        ['gripping', '扣人心弦的'], ['gross', '总的/毛的'],
        ['grotesque', '怪诞的/可笑的'], ['guardian', '监护人/保护者'],
        ['guideline', '指导方针/准则'],
        ['habitat', '栖息地/居住地'], ['hamper', '妨碍/阻碍'],
        ['handbook', '手册/指南'], ['handicap', '障碍/不利条件'],
        ['harassment', '骚扰/烦扰'], ['harbor', '港口/怀有'],
        ['hardware', '硬件/五金'], ['hazard', '危险/危害'],
        ['haze', '薄雾/雾霾'], ['heap', '堆/大量'],
        ['hectare', '公顷'], ['heighten', '提高/加强'],
        ['hemisphere', '半球'], ['herb', '草药/香草'],
        ['heritage', '遗产/传统'], ['hierarchy', '等级制度/层级'],
        ['hike', '远足/涨价'], ['hinder', '阻碍/妨碍'],
        ['hinge', '铰链/关键'], ['historian', '历史学家'],
        ['hitherto', '迄今/到目前为止'], ['hoist', '升起/吊起'],
        ['homogeneous', '同质的/均匀的'], ['horizon', '地平线/眼界'],
        ['hormone', '激素/荷尔蒙'], ['hospitable', '好客的/宜人的'],
        ['hostage', '人质'], ['hostility', '敌意/敌对'],
        ['household', '家庭/家喻户晓的'], ['hover', '盘旋/徘徊'],
        ['humanitarian', '人道主义的'], ['hybrid', '混合的/杂交的'],
        ['hygiene', '卫生/卫生学'], ['hypothesis', '假说/假设'],
        ['icon', '图标/偶像'], ['identical', '完全相同的'],
        ['ideology', '意识形态/思想',], ['idiom', '习语/惯用语'],
        ['ignite', '点燃/引发'], ['illuminate', '照亮/阐明'],
        ['illusion', '幻觉/错觉'], ['immerse', '沉浸/浸入'],
        ['immigrate', '移民/迁入'], ['immortal', '不朽的/永生的'],
        ['impair', '损害/削弱'], ['impartial', '公正的/不偏不倚的'],
        ['impede', '妨碍/阻碍'], ['imperative', '必要的/命令的'],
        ['imperial', '帝国的/皇帝的'], ['impetus', '推动/动力'],
        ['implicit', '隐含的/暗示的'], ['impose', '强加/征税'],
        ['impoverish', '使贫困/使枯竭'], ['imprison', '监禁/关押'],
        ['improbable', '不可能的/未必的'], ['impromptu', '即兴的/即席的'],
        ['improvise', '即兴创作/临时凑合'],
        ['inaccessible', '难以接近的/不可及的'],
        ['inaccurate', '不准确的/错误的'], ['inadequate', '不充分的/不足的'],
        ['inappropriate', '不适当的/不合适的'],
        ['inaugurate', '就职/开创'], ['incentive', '激励/诱因'],
        ['incidence', '发生率/影响范围'], ['incidentally', '顺便地/偶然地'],
        ['inclusion', '包含/包容'], ['inclusive', '包容的/包含的'],
        ['incompatible', '不兼容的/矛盾'], ['incompetent', '无能的/不称职的'],
        ['inconsistent', '不一致的/矛盾的'],
        ['incorporate', '合并/包含/吸收'], ['incredible', '难以置信的'],
        ['increment', '增量/增加'], ['incumbent', '现任的/有义务的'],
        ['indefinite', '不确定的/无限的'], ['indicator', '指标/指示器'],
        ['indictment', '起诉/控告'], ['indigenous', '本土的/土著的'],
        ['indispensable', '不可或缺的'], ['induce', '诱导/引起'],
        ['indulge', '沉溺/放纵'], ['industrialize', '工业化'],
        ['inertia', '惯性/惰性'], ['inevitable', '不可避免的'],
        ['infancy', '婴儿期/初期'], ['infectious', '传染的/有感染力的'],
        ['infiltrate', '渗透/渗入'], ['infinite', '无限的/无穷的'],
        ['inflation', '通货膨胀'], ['inflict', '施加/造成'],
        ['informal', '非正式的/口语的'], ['infrared', '红外线的'],
        ['infrastructure', '基础设施'], ['ingenious', '巧妙的/聪明的'],
        ['inhabit', '居住于/栖息于'], ['inherent', '固有的/内在的'],
        ['inhibit', '抑制/约束'], ['initiative', '主动性/倡议'],
        ['inject', '注射/注入'], ['inmate', '囚犯/住院者'],
        ['innate', '天生的/固有的'], ['innovation', '创新/革新'],
        ['inquiry', '询问/调查'], ['inspection', '检查/检验'],
        ['inspiration', '灵感/鼓舞'], ['installment', '分期付款/一集'],
        ['instantaneous', '瞬间的/即时的'], ['instinct', '本能/直觉'],
        ['institutional', '制度的/机构的'], ['instrumental', '有帮助的/工具的'],
        ['insufficient', '不足的/不够的'], ['insulate', '绝缘/隔离'],
        ['intact', '完整的/完好的'], ['integral', '完整的/必需的'],
        ['integrity', '完整/正直'], ['intellect', '智力/才智'],
        ['intelligible', '可理解的/易懂的'],
        ['intensify', '增强/加剧'], ['intensive', '密集的/加强的'],
        ['intent', '意图/专注的'], ['interception', '拦截/截获'],
        ['interchange', '交换/互换'], ['interdisciplinary', '跨学科的'],
        ['interim', '临时的/过渡的'], ['intermediary', '中间人/中介'],
        ['intermittent', '间歇的/断断续续的'],
        ['interpretation', '解释/理解/口译'],
        ['interrogation', '审问/质问'], ['intersection', '交叉/交叉路口'],
        ['intervene', '干预/介入'], ['intimate', '亲密的/私密的'],
        ['intricate', '复杂的/精密的'], ['intrinsic', '内在的/本质的'],
        ['intuition', '直觉/直观'], ['invalidate', '使无效/推翻'],
        ['invariably', '总是/不变地'], ['inventory', '库存/清单'],
        ['inverse', '相反的/逆的'], ['invoke', '援引/唤起'],
        ['irreversible', '不可逆的'], ['irrigation', '灌溉/水利'],
        ['isolation', '隔离/孤立'],
        ['jeopardize', '危及/损害'], ['journalism', '新闻业/新闻学'],
        ['judiciary', '司法系统/法官的'], ['jurisdiction', '管辖权/司法权'],
        ['justification', '正当理由/辩护'],
        ['kinetic', '运动的/动力的'], ['knack', '技巧/诀窍'],
        ['laboratory', '实验室'], ['labyrinth', '迷宫/迷津'],
        ['lament', '哀悼/痛惜'], ['latent', '潜在的/潜伏的'],
        ['latitude', '纬度/自由度'], ['laundry', '洗衣/洗衣房'],
        ['lawsuit', '诉讼/官司'], ['layout', '布局/安排'],
        ['legacy', '遗产/遗留'], ['legislation', '立法/法规'],
        ['legitimate', '合法的/正当的'], ['lenient', '宽大的/仁慈的'],
        ['lethal', '致命的/致死的'], ['leverage', '杠杆作用/影响力'],
        ['liability', '责任/负债'], ['liberal', '自由的/开放的'],
        ['likelihood', '可能性'], ['linear', '线性的/直线的'],
        ['linger', '逗留/拖延'], ['linguistic', '语言的/语言学的'],
        ['liquidity', '流动性/流动资产'], ['litigation', '诉讼/打官司'],
        ['locomotive', '火车头/机车'], ['logistics', '物流/后勤'],
        ['longitude', '经度/经线'], ['lucrative', '有利可图的/赚钱的'],
        ['luminous', '发光的/明亮的'], ['lure', '诱惑/引诱'],
        ['magnify', '放大/夸大'], ['magnitude', '大小/重要性'],
        ['malpractice', '不当行为/渎职'], ['management', '管理/经营'],
        ['mandate', '授权/命令'], ['manifest', '明显的/表明'],
        ['manipulate', '操纵/控制'], ['manuscript', '手稿/原稿'],
        ['marathon', '马拉松/持久的'], ['marble', '大理石/弹珠'],
        ['marginal', '边缘的/微小的'], ['maritime', '海运的/海事的'],
        ['massacre', '大屠杀'], ['maternal', '母亲的/母性的'],
        ['mathematical', '数学的/精确的'], ['mature', '成熟的/到期'],
        ['maximize', '最大化/极大化'], ['mechanics', '力学/机械学'],
        ['mediate', '调解/调停'], ['medieval', '中世纪的'],
        ['meditation', '冥想/沉思'], ['melody', '旋律/曲调'],
        ['memoir', '回忆录/传记'], ['merchandise', '商品/货物'],
        ['merge', '合并/融合'], ['metabolism', '新陈代谢'],
        ['metaphor', '隐喻/比喻'], ['methodology', '方法论/方法学'],
        ['metropolitan', '大都市的/主要的'],
        ['migrate', '迁徙/迁移'], ['millennium', '千年/千禧年'],
        ['mineral', '矿物/矿物质'], ['miniature', '微型的/缩小的'],
        ['minimal', '最小的/极少的'], ['minimize', '最小化/低估'],
        ['miraculous', '奇迹般的/不可思议的'],
        ['miserable', '悲惨的/痛苦的'], ['mission', '任务/使命'],
        ['mitigate', '减轻/缓和'], ['mobility', '流动性/移动性'],
        ['mock', '嘲笑/模拟的'], ['moderate', '适度的/温和的'],
        ['modification', '修改/改进'], ['module', '模块/组件'],
        ['molecule', '分子'], ['momentous', '重大的/重要的'],
        ['momentum', '动量/势头'], ['monetary', '货币的/金融的'],
        ['monopoly', '垄断/独占'], ['monotonous', '单调的/乏味的'],
        ['monument', '纪念碑/遗迹'], ['morbidity', '发病率/病态'],
        ['mortal', '会死的/凡人的'], ['motivate', '激励/促使'],
        ['municipal', '市政的/地方的'], ['mutation', '突变/变异'],
        ['mutual', '相互的/共同的'], ['mystery', '神秘/谜团'],
        ['myth', '神话/虚构的事'],
        ['naive', '天真的/幼稚的'], ['narrative', '叙述/叙事'],
        ['navigate', '导航/操纵'], ['neglect', '忽视/疏忽'],
        ['negotiate', '谈判/协商'], ['niche', '利基市场/定位'],
        ['nominal', '名义上的/象征性的'], ['nominate', '提名/任命'],
        ['nonprofit', '非营利的'], ['normative', '规范的/标准的'],
        ['notorious', '臭名昭著的'], ['novelty', '新颖/新奇'],
        ['nucleus', '核/核心'], ['nuisance', '麻烦/讨厌的人'],
        ['nutrient', '营养素/营养的'], ['nutrition', '营养/营养学'],
        ['oath', '誓言/誓约'], ['obesity', '肥胖/过度肥胖'],
        ['obituary', '讣告/讣闻'], ['objection', '反对/异议'],
        ['objective', '客观的/目标'], ['obligation', '义务/责任'],
        ['obscene', '淫秽的/可憎的'], ['obsolete', '过时的/废弃的'],
        ['obstacle', '障碍/阻碍'], ['occurrence', '发生/事件'],
        ['offspring', '后代/子女'], ['oligarchy', '寡头政治'],
        ['omission', '省略/遗漏'], ['ongoing', '持续的/进行的'],
        ['opaque', '不透明的/难懂的'], ['operational', '操作的/运营的'],
        ['opponent', '对手/反对者'], ['oppression', '压迫/压制'],
        ['optimism', '乐观/乐观主义'], ['optimum', '最佳的/最优的'],
        ['option', '选择/选项'], ['orchestra', '管弦乐队'],
        ['ore', '矿石/矿砂'], ['organ', '器官/机构'],
        ['organic', '有机的/组织的'], ['orientation', '定向/取向'],
        ['originality', '独创性/创意'], ['ornament', '装饰/装饰品'],
        ['orthodox', '正统的/传统的'], ['oscillation', '振动/波动'],
        ['outbreak', '爆发/暴发'], ['outdated', '过时的/老旧的'],
        ['outfit', '服装/装备'], ['outlet', '出口/ outlets'],
        ['outlook', '展望/观点'], ['output', '产出/输出'],
        ['outrage', '愤怒/暴行'], ['outskirts', '郊区/外围'],
        ['outsourcing', '外包/外购'], ['oversight', '监督/疏忽'],
        ['overturn', '推翻/打翻'], ['overwhelm', '压倒/淹没'],
        ['ozone', '臭氧/臭氧层'],
        ['pact', '协议/条约'], ['pamphlet', '小册子'],
        ['panacea', '万能药/灵丹妙药'], ['panel', '面板/专家组'],
        ['panic', '恐慌/惊慌'], ['paradigm', '范式/范例'],
        ['paradise', '天堂/乐园'], ['paradox', '悖论/矛盾'],
        ['parameter', '参数/范围'], ['parasite', '寄生虫/寄生'],
        ['parcel', '包裹/一块地'], ['parliament', '议会/国会'],
        ['partial', '部分的/偏袒的'], ['particle', '粒子/微粒'],
        ['passionate', '热情的/激情的'], ['password', '密码/口令'],
        ['paste', '糊/粘贴'], ['patch', '补丁/修补'],
        ['patent', '专利/专利的'], ['paternal', '父亲的/父系的'],
        ['pathology', '病理学/病变'], ['patriot', '爱国者'],
        ['patrol', '巡逻/巡逻队'], ['patron', '赞助人/顾客'],
        ['payment', '支付/付款额'], ['peculiar', '奇特的/独特的'],
        ['pedagogy', '教育学/教学法'], ['pedestrian', '行人/徒步的'],
        ['peer', '同伴/同龄人'], ['penalty', '处罚/惩罚'],
        ['penetrate', '穿透/渗透'], ['pension', '退休金/养老金'],
        ['per capita', '人均/每人'], ['perceive', '感知/察觉'],
        ['perception', '感知/理解力'], ['peril', '危险/风险'],
        ['periodic', '周期的/定期的'], ['peripheral', '外围的/次要的'],
        ['perish', '死亡/毁灭'], ['permanent', '永久的/固定的'],
        ['permeate', '充满/渗透'], ['permissible', '允许的/许可的'],
        ['perpetual', '永久的/持续的'], ['persecution', '迫害/虐待'],
        ['persistence', '坚持/持续'], ['personnel', '人员/人事'],
        ['perspective', '视角/透视'], ['pertinent', '相关的/中肯的'],
        ['pessimism', '悲观/悲观主义'], ['petition', '请愿/请愿书'],
        ['petroleum', '石油'],
        ['pharmaceutical', '制药的/药物的'],
        ['philanthropy', '慈善/慈善事业'],
        ['photography', '摄影/摄影术'], ['physiology', '生理学'],
        ['pillar', '柱子/支柱'], ['pioneer', '先驱/先锋'],
        ['plague', '瘟疫/困扰'], ['plausible', '似乎合理的'],
        ['pluralism', '多元主义/多元性'], ['pneumonia', '肺炎'],
        ['polar', '极地的/极性的'], ['policymaker', '决策者/政策制定者'],
        ['polish', '打磨/润色'], ['pollen', '花粉'],
        ['pollutant', '污染物'], ['polytechnic', '理工学院的'],
        ['ponder', '沉思/思考'], ['popularity', '流行/受欢迎'],
        ['porcelain', '瓷器/精致的'], ['portfolio', '投资组合/作品集'],
        ['portray', '描绘/扮演'], ['posterity', '后代/子孙'],
        ['postgraduate', '研究生/研究生的'], ['postpone', '推迟/延期'],
        ['potency', '效力/力量'], ['potential', '潜在的/潜力'],
        ['practitioner', '从业者/实践者'], ['pragmatic', '务实的/实际的'],
        ['precaution', '预防/预防措施'], ['precede', '先于/在...之前'],
        ['precedent', '先例/前例'], ['predator', '捕食者/掠夺者'],
        ['predominantly', '主要地/占主导地位地'],
        ['prejudice', '偏见/歧视'], ['preliminary', '初步的/预备的'],
        ['premature', '过早的/早产的'], ['premier', '首要的/总理'],
        ['premium', '溢价/保险费'], ['preoccupation', '全神贯注/当务之急'],
        ['prerequisite', '先决条件/前提'],
        ['prescription', '处方/药方'], ['preservation', '保存/保护'],
        ['preside', '主持/负责'], ['prestige', '声望/威信'],
        ['presumably', '大概/可能'], ['prevalence', '流行/普遍'],
        ['prevention', '预防/阻止'], ['prey', '猎物/受害者'],
        ['priest', '神父/牧师'], ['primarily', '主要地/首要地'],
        ['primitive', '原始的/简陋的'], ['principal', '主要的/校长'],
        ['prior', '先前的/更重要的'], ['priority', '优先/重点'],
        ['privacy', '隐私/私密'], ['probability', '概率/可能性'],
        ['probe', '探查/探针'], ['proceeding', '诉讼/ proceedings'],
        ['proclaim', '宣布/宣告'], ['prodigy', '天才/神童'],
        ['productive', '多产的/富有成效的'],
        ['proficiency', '熟练/精通'], ['profitability', '盈利能力/收益'],
        ['profound', '深刻的/深远的'], ['progression', '进展/序列'],
        ['prohibition', '禁止/禁令'], ['projection', '投影/预测'],
        ['proletariat', '无产阶级'], ['proliferation', '扩散/激增'],
        ['prolong', '延长/拖延'], ['prominent', '突出的/突出的'],
        ['promotion', '晋升/推广'], ['promptly', '迅速地/立即'],
        ['propaganda', '宣传/ propaganda'], ['propel', '推动/推进'],
        ['propensity', '倾向/习性'], ['prosecution', '起诉/公诉'],
        ['prosperity', '繁荣/兴旺'], ['protection', '保护/防护'],
        ['protein', '蛋白质'], ['protocol', '协议/礼仪'],
        ['prototype', '原型/模型'], ['provincial', '省的/偏狭的'],
        ['provision', '供应/条款'], ['provocation', '挑衅/刺激'],
        ['proxy', '代理/代理人'], ['prudent', '谨慎的/审慎的'],
        ['psychiatry', '精神病学'], ['psychology', '心理学'],
        ['publicity', '宣传/公开'], ['pulse', '脉搏/脉冲'],
        ['pump', '泵/抽运'], ['punctuality', '准时/守时'],
        ['puppet', '木偶/傀儡'], ['purification', '净化/提纯'],
        ['pursuit', '追求/追捕'],
        ['qualitative', '定性的/性质的'], ['quantitative', '定量的/数量的'],
        ['quarterly', '季度的/每季'], ['quota', '配额/定额'],
        ['radiation', '辐射/放射'], ['radical', '激进的/根本的'],
        ['radius', '半径/辐射范围'], ['rally', '集会/恢复'],
        ['ratify', '批准/认可'], ['rating', '评级/评分'],
        ['rationale', '基本原理/理由'], ['ray', '光线/射线'],
        ['reaction', '反应/反作用'], ['reassure', '使安心/安慰'],
        ['rebound', '反弹/回升'], ['rebuild', '重建/改造'],
        ['recede', '后退/减弱'], ['recession', '衰退/后退'],
        ['recipient', '接受者/接收器'], ['reciprocal', '互惠的/相互的'],
        ['reckless', '鲁莽的/不计后果的'],
        ['reconciliation', '和解/调解'], ['reconstruction', '重建/改造'],
        ['recreation', '娱乐/消遣'], ['recruitment', '招聘/招募'],
        ['rectify', '纠正/整顿'], ['recur', '复发/重现'],
        ['recycle', '回收/循环利用'], ['redundancy', '冗余/裁员'],
        ['referendum', '公投/公民投票'],
        ['reflection', '反映/反思/反射'], ['reform', '改革/革新'],
        ['refrain', '克制/避免'], ['refugee', '难民/避难者'],
        ['regarding', '关于/至于'], ['regardless', '不管/不顾'],
        ['regime', '政权/制度'], ['registration', '登记/注册'],
        ['regression', '回归/退化'], ['regulate', '调节/管理'],
        ['rehabilitation', '康复/复健'], ['reign', '统治/朝代'],
        ['reimburse', '报销/偿还'], ['reinforce', '加强/增援'],
        ['rejection', '拒绝/排斥'], ['relativity', '相对性/相对论'],
        ['relaxation', '放松/消遣'], ['relevant', '相关的/切题的'],
        ['reliability', '可靠性/可信度'], ['reluctant', '不情愿的/勉强的'],
        ['remainder', '剩余/余数'], ['remarkable', '显著的/非凡的'],
        ['remedy', '补救/治疗'], ['reminiscent', '让人想起的'],
        ['remnant', '残余/剩余'], ['remorse', '悔恨/自责'],
        ['renaissance', '文艺复兴/复兴'],
        ['render', '提供/使成为'], ['renewable', '可再生的/可续期的'],
        ['renovate', '翻新/修复'], ['renowned', '著名的/有声望的'],
        ['repatriate', '遣返/归国'], ['repel', '击退/排斥'],
        ['repertoire', '剧库/全部曲目'], ['repetitive', '重复的/啰嗦的'],
        ['replace', '取代/替换'], ['representation', '代表/表示'],
        ['reproach', '责备/指责'], ['reproduction', '繁殖/复制'],
        ['repudiate', '拒绝/否认'], ['reputation', '名声/名誉'],
        ['resemblance', '相似/类似'], ['resentment', '怨恨/气愤'],
        ['reservation', '保留/预订'], ['reservoir', '水库/储藏'],
        ['reside', '居住/存在'], ['residence', '住宅/居住'],
        ['residual', '剩余的/残留的'], ['resignation', '辞职/听任'],
        ['resilience', '韧性/恢复力'], ['resistant', '抵抗的/耐...的'],
        ['resolution', '决议/决心/分辨率'],
        ['resonance', '共鸣/共振'], ['resourceful', '足智多谋的'],
        ['respectively', '分别地/各自地'], ['respiratory', '呼吸的/呼吸道的'],
        ['restoration', '恢复/修复'], ['restraint', '克制/约束'],
        ['restriction', '限制/约束'], ['resume', '恢复/简历'],
        ['retail', '零售/零售的'], ['retaliation', '报复/反击'],
        ['retention', '保留/保持'], ['retirement', '退休/退职'],
        ['retreat', '撤退/隐居'], ['retrospect', '回顾/追溯'],
        ['revelation', '启示/揭露'], ['revenge', '报复/复仇'],
        ['revenue', '收入/税收'], ['reversal', '反转/颠覆'],
        ['revise', '修订/复习'], ['revival', '复兴/复苏'],
        ['revolution', '革命/变革'], ['rhetoric', '修辞/花言巧语'],
        ['rhythem', '节奏/韵律'], ['riddle', '谜语/谜团'],
        ['ridge', '山脊/脊梁'], ['ridiculous', '荒谬的/可笑的'],
        ['rigid', '僵硬的/严格的'], ['rigor', '严谨/严格'],
        ['ripple', '涟漪/波纹'], ['ritual', '仪式/例行公事'],
        ['robust', '稳健的/强健的'], ['rotation', '旋转/轮流'],
        ['routine', '常规/例行公事'], ['royalty', '版税/王室'],
        ['ruin', '毁灭/废墟'], ['rupture', '破裂/裂开'],
        ['rust', '锈/生锈'], ['ruthless', '无情的/冷酷的'],
        ['sacred', '神圣的/宗教的'], ['sacrifice', '牺牲/献祭'],
        ['safeguard', '保护/保障'], ['saga', '传奇/长篇故事'],
        ['salary', '薪水/工资'], ['salient', '显著的/突出的'],
        ['salvation', '拯救/救赎'], ['sanction', '制裁/批准'],
        ['sanctuary', '避难所/保护区'], ['sarcasm', '讽刺/挖苦'],
        ['saturate', '饱和/浸透'], ['scandal', '丑闻/丑事'],
        ['scarcity', '稀缺/短缺'], ['scenario', '场景/方案'],
        ['scenery', '风景/景色'], ['scent', '气味/香气'],
        ['sceptical', '怀疑的/ skeptical'], ['schedule', '日程/时间表'],
        ['scheme', '方案/计划'], ['scholar', '学者/奖学金获得者'],
        ['scramble', '爬/争夺'], ['scrutiny', '仔细审查/ scrutinize'],
        ['sculpture', '雕塑/雕刻'], ['secular', '世俗的/非宗教的'],
        ['security', '安全/保障'], ['sediment', '沉积物/沉淀'],
        ['segment', '部分/段'], ['segregation', '隔离/种族隔离'],
        ['seminar', '研讨会/研讨班'], ['senate', '参议院/上院'],
        ['sensation', '感觉/轰动'], ['sensitivity', '敏感/灵敏度'],
        ['sentiment', '情感/情绪'], ['sequence', '序列/顺序'],
        ['sergeant', '中士/警官'], ['serial', '连续的/序列的'],
        ['session', '会议/时段'], ['settlement', '定居点/和解'],
        ['severity', '严重性/严厉'], ['shadow', '阴影/影子'],
        ['shaft', '轴/杆'], ['shame', '羞耻/惭愧'],
        ['shatter', '打碎/粉碎'], ['shed', '棚/脱落/ shed light on'],
        ['sheer', '纯粹的/陡峭的'], ['shield', '盾/保护'],
        ['shipment', '装运/出货'], ['shortcoming', '缺点/短处'],
        ['shortly', '不久/简短地'], ['shrewd', '精明的/机敏的'],
        ['shrink', '收缩/畏缩'], ['shrub', '灌木/灌木丛'],
        ['shutter', '百叶窗/快门'], ['siege', '围城/围攻'],
        ['signify', '表示/意味着'], ['silicon', '硅/硅元素'],
        ['simplicity', '简单/简洁'], ['simplify', '简化/精简'],
        ['simulation', '模拟/仿真'], ['simultaneous', '同时的/同步的'],
        ['sin', '罪/罪孽'], ['singular', '单一的/单数的/非凡的'],
        ['skeptic', '怀疑者/ skeptics'], ['skeptical', '怀疑的/ skeptical'],
        ['slogan', '标语/口号'], ['slot', '狭槽/时间段'],
        ['smuggle', '走私/偷运'], ['snapshot', '快照/简要印象'],
        ['soar', '翱翔/高飞/急升'], ['sober', '清醒的/庄重的'],
        ['sociology', '社会学'], ['solicitor', '律师/法务官'],
        ['solidarity', '团结/团结一致'], ['solitary', '孤独的/单独的'],
        ['solo', '独奏/独唱/单独地'], ['soluble', '可溶的/可解决的'],
        ['sovereign', '主权的/君主'], ['spacious', '宽敞的/广阔的'],
        ['spare', '多余的/备用的'], ['spark', '火花/引发'],
        ['spatial', '空间的/与空间有关的'],
        ['specialize', '专门从事/专攻'], ['specification', '规格/说明书'],
        ['spectacle', '景象/壮观场面'],
        ['spectacular', '壮观的/引人入胜的'],
        ['spectator', '观众/旁观者'], ['spectrum', '光谱/范围'],
        ['speculate', '推测/投机'], ['spiral', '螺旋/螺旋形的'],
        ['spokesperson', '发言人/代言人'], ['spontaneous', '自发的/无意识的'],
        ['spotlight', '聚光灯/公众关注'], ['spouse', '配偶'],
        ['squad', '小队/班'], ['stabilize', '稳定/稳固'],
        ['stadium', '体育场/运动场'], ['stagger', '蹒跚/使吃惊'],
        ['stagnant', '停滞的/死水的'], ['stain', '污渍/染色'],
        ['stakeholder', '利益相关者'], ['stall', '摊位/拖延'],
        ['stamina', '耐力/持久力'], ['staple', '主要的/订书钉'],
        ['startle', '使吃惊/惊吓'], ['starvation', '饥饿/饿死'],
        ['statute', '法规/法令'], ['statutory', '法定的/法规的'],
        ['stereotype', '刻板印象/成见'], ['sterling', '英镑/纯正的'],
        ['steward', '管家/乘务员'], ['sticky', '黏性的/棘手的'],
        ['stigma', '耻辱/污名'], ['stimulus', '刺激/刺激物'],
        ['stipulate', '规定/明确要求'], ['stockpile', '囤积/库存'],
        ['strain', '压力/品种/拉紧'], ['strategic', '战略的/策略的'],
        ['streamline', '精简/提高效率'], ['stride', '大步/进展'],
        ['strife', '冲突/争斗'], ['stringent', '严格的/严厉的'],
        ['stroke', '中风/抚摸/笔画'], ['structural', '结构的/构造的'],
        ['stubborn', '固执的/顽固的'], ['studio', '工作室/录音棚'],
        ['stumble', '绊倒/偶然发现'], ['stun', '使震惊/使昏迷'],
        ['sturdy', '结实的/坚固的'], ['subjective', '主观的/主观的'],
        ['sublime', '崇高的/壮丽的'], ['subordinate', '下属/下级/从属的'],
        ['subscribe', '订阅/同意/捐助'], ['subsequent', '随后的/后来的'],
        ['subsidiary', '子公司/辅助的'], ['subsidize', '补贴/资助'],
        ['subsidy', '补贴/补助金'], ['subsistence', '生存/糊口'],
        ['substantiate', '证实/证明'], ['substantive', '实质性的/大量的'],
        ['substitute', '替代/替补'], ['subterranean', '地下的/地下的'],
        ['subtract', '减去/扣除'], ['suburb', '郊区/城郊'],
        ['subversive', '颠覆性的/破坏的'], ['succeed', '成功/接替'],
        ['succession', '连续/继任'], ['successor', '继任者/继承人'],
        ['sue', '起诉/控告'], ['suffice', '足够/满足'],
        ['suicide', '自杀/自毁'], ['suitcase', '手提箱/行李箱'],
        ['summit', '峰会/顶点'], ['summon', '召唤/召集'],
        ['superb', '极好的/卓越的'], ['superficial', '表面的/肤浅的'],
        ['superintendent', '监督人/主管'], ['superiority', '优越/优势'],
        ['supersede', '取代/替代'], ['supervise', '监督/管理'],
        ['supplement', '补充/增补'], ['suppress', '压制/抑制'],
        ['surge', '汹涌/激增'], ['surgeon', '外科医生'],
        ['surpass', '超越/超过'], ['surplus', '过剩/剩余'],
        ['surrender', '投降/放弃'], ['surveillance', '监控/监视'],
        ['survey', '调查/测量'], ['survival', '生存/存活'],
        ['susceptible', '易受影响的/敏感的'],
        ['suspend', '暂停/悬挂'], ['suspense', '悬念/挂念'],
        ['suspicion', '怀疑/嫌疑'], ['sustainable', '可持续的/永续的'],
        ['swamp', '沼泽/淹没'], ['sway', '摇摆/影响'],
        ['swell', '膨胀/肿胀'], ['swift', '迅速的/快的'],
        ['symbolic', '象征的/符号的'], ['symmetry', '对称/匀称'],
        ['symposium', '研讨会/讨论会'], ['syndrome', '综合征/症候群'],
        ['synthesis', '综合/合成'], ['systematic', '系统的/有条理的'],
        ['tablet', '平板电脑/药片/匾'],
        ['taboo', '禁忌/忌讳的'], ['tackle', '处理/ tackle'],
        ['tactics', '策略/战术'], ['tangible', '有形的/实际的'],
        ['tariff', '关税/税率'], ['taxation', '征税/税收'],
        ['technician', '技术员/技师'], ['telecommunications', '电信/通信'],
        ['temperament', '气质/性情'], ['temporary', '临时的/暂时的'],
        ['temptation', '诱惑/引诱'], ['tenant', '租户/房客'],
        ['tendency', '趋势/倾向'], ['tender', '投标/温柔的'],
        ['tentative', '试验性的/ tentative的'],
        ['tenure', '任期/保有权'], ['terminate', '终止/结束'],
        ['terrace', '露台/阶梯'], ['terrain', '地形/地带'],
        ['territorial', '领土的/区域的'], ['testify', '作证/证明'],
        ['testimony', '证词/见证'], ['textile', '纺织品/纺织的'],
        ['therapy', '治疗/疗法'], ['thereafter', '之后/随后'],
        ['thermal', '热的/热能的'], ['thesis', '论文/论点'],
        ['thorn', '刺/荆棘'], ['threshold', '门槛/阈值'],
        ['thrill', '兴奋/激动'], ['throne', '王座/王位'],
        ['tighten', '收紧/变紧'], ['timber', '木材/木料'],
        ['tissue', '组织/纸巾'], ['token', '代币/象征的'],
        ['tolerate', '容忍/忍受'], ['topography', '地形/地貌'],
        ['torch', '火炬/手电筒'], ['torture', '折磨/拷问'],
        ['tout', '兜售/吹捧'], ['toxic', '有毒的/中毒的'],
        ['tract', '大片土地/ tract'], ['trademark', '商标'],
        ['trajectory', '轨道/弹道/发展轨迹'],
        ['transaction', '交易/事务处理'],
        ['transcend', '超越/超出'], ['transcript', '抄本/成绩单'],
        ['transformation', '转变/改革'],
        ['transient', '短暂的/过客'], ['transistor', '晶体管'],
        ['transit', '运输/中转'], ['transition', '过渡/转变'],
        ['transparency', '透明/透明度'], ['trauma', '创伤/外伤'],
        ['treaty', '条约/协议'], ['tremendous', '巨大的/惊人的'],
        ['trench', '战壕/沟渠'], ['trend', '趋势/潮流'],
        ['trial', '审判/试验'], ['triangle', '三角形/三角'],
        ['tribunal', '法庭/特别法庭'], ['tribute', '致敬/贡品'],
        ['trigger', '触发/引发'], ['trillion', '万亿/兆'],
        ['triumph', '胜利/凯旋'], ['trivial', '琐碎的/微不足道的'],
        ['trustee', '受托人/理事'], ['tuition', '学费/教学'],
        ['tumor', '肿瘤/肿块'], ['turbulence', '湍流/动荡'],
        ['turnover', '营业额/流动率'], ['tutor', '导师/家教'],
        ['tyranny', '暴政/专治'],
        ['ubiquitous', '无处不在的/普遍存在的'],
        ['ultimatum', '最后通牒'], ['ultraviolet', '紫外线/紫外的'],
        ['unanimous', '一致的/全体同意的'],
        ['unbiased', '无偏见的/公正的'],
        ['unconditional', '无条件的/绝对的'],
        ['undergraduate', '本科生/大学部的'],
        ['underlying', '根本的/潜在的'],
        ['undermine', '削弱/破坏'], ['undertake', '承担/从事'],
        ['unemployment', '失业/失业率'],
        ['unfold', '展开/展现/揭示'],
        ['unforeseen', '未预见到的/意外的'],
        ['unification', '统一/联合'],
        ['unilateral', '单边的/单方面的'],
        ['unprecedented', '前所未有的/史无前例的'],
        ['unrest', '动荡/不安'],
        ['upbringing', '养育/教养'],
        ['upgrade', '升级/提升'], ['uphold', '维护/维持'],
        ['uprising', '起义/叛乱'], ['uproar', '骚动/喧嚣'],
        ['uranium', '铀'], ['urbanization', '城市化'],
        ['urine', '尿/尿液'], ['usage', '使用/用法'],
        ['utensil', '器具/用具'], ['utility', '公用事业/效用'],
        ['utilize', '利用/使用'], ['utmost', '最大的/极度的'],
        ['utterance', '发言/言语'],
        ['vacancy', '空缺/空位'], ['vaccination', '疫苗接种'],
        ['vague', '模糊的/含糊的'], ['validity', '有效性/合法性'],
        ['valuation', '估值/评估'], ['vanish', '消失/消散'],
        ['variable', '可变的/变量'], ['vegetation', '植被/植物'],
        ['vehement', '激烈的/激烈的'], ['velocity', '速度/速率'],
        ['venture', '冒险/企业'], ['venue', '地点/场所'],
        ['verbal', '口头的/语言的'], ['verdict', '裁决/ verdict'],
        ['verge', '边缘/濒临'], ['versatile', '多才多艺的/多功能的'],
        ['verse', '诗/韵文'], ['version', '版本/说法'],
        ['vertical', '垂直的/纵向的'], ['vessel', '容器/船只/血管'],
        ['veteran', '老手/退伍军人'], ['veto', '否决/否决权'],
        ['viable', '可行的/能存活的'], ['vibrant', '充满活力的/响亮的'],
        ['vicinity', '邻近/附近地区'], ['vicious', '恶毒的/ vicious的'],
        ['vigorous', '有力的/精力充沛的'],
        ['violation', '违反/侵犯'], ['virgin', '处女/原始的'],
        ['virtually', '几乎/实际上'], ['visa', '签证'],
        ['visual', '视觉的/看得见的'], ['vitality', '活力/生命力'],
        ['vocal', '声音的/ vocal的'], ['vocational', '职业的/ vocational的'],
        ['volatile', '不稳定的/易挥发的'], ['volcano', '火山'],
        ['volume', '音量/体积/卷'], ['voluntary', '自愿的/志愿的'],
        ['voucher', '代金券/凭证'], ['vow', '誓言/发誓'],
        ['vulgar', '粗俗的/庸俗的'], ['vulnerable', '脆弱的/易受攻击的'],
        ['warrant', '授权/ warrant'], ['warrior', '战士/勇士'],
        ['wary', '警惕的/谨慎的'], ['waterproof', '防水的/耐水的'],
        ['watershed', '分水岭/转折点'],
        ['wavelength', '波长'], ['wax', '蜡/打蜡'],
        ['weapon', '武器/兵器'], ['welfare', '福利/幸福'],
        ['wellbeing', '幸福/福祉'], ['whereas', '而/鉴于'],
        ['widespread', '广泛的/普遍的'], ['wilderness', '荒野/荒地'],
        ['witch', '女巫/ witch'], ['withdrawal', '撤回/提款'],
        ['wither', '枯萎/凋谢'], ['workforce', '劳动力/职工'],
        ['workmanship', '手艺/工艺'], ['workshop', '车间/工作坊'],
        ['worship', '崇拜/敬拜'], ['wound', '伤口/创伤'],
        ['wrap', '包/裹/缠绕'], ['wreck', '失事/ wreck'],
        ['wrinkle', '皱纹/褶皱'], ['wrist', '手腕/腕部'],
        ['yacht', '快艇/游艇'], ['yell', '叫喊/大喊'],
        ['yield', '产量/屈服/收益'],
        ['zeal', '热情/热心'], ['zenith', '顶点/鼎盛时期'],
        ['zinc', '锌'], ['zone', '区域/地带'],
    ];
    // ====== 构建运行时词库 ======
    const CEFR_LEXICON = {};
    function buildLexicon(level, words) {
        for (const [word, translation, example] of words) {
            const key = word.toLowerCase();
            if (!CEFR_LEXICON[key]) {
                CEFR_LEXICON[key] = { word: key, level, translation, example };
            }
        }
    }
    buildLexicon('A1', A1_WORDS);
    buildLexicon('A2', A2_WORDS);
    // B1_WORDS 包含 B1-C2 级别的高阶词汇：按词长粗分难度（长词多为高阶词），
    // 让 B2/C1/C2 级别也有词可出，避免游戏升级后无词可用。
    // 规则：≤6字符 → B1；7-8字符 → B2；9-11字符 → C1；≥12字符 → C2
    const B1_B2 = [];
    const B1_C1 = [];
    const B1_C2 = [];
    for (const w of B1_WORDS) {
        const len = w[0].length;
        if (len >= 12)
            B1_C2.push(w);
        else if (len >= 9)
            B1_C1.push(w);
        else if (len >= 7)
            B1_B2.push(w);
        else
            buildLexicon('B1', [w]);
    }
    buildLexicon('B2', B1_B2);
    buildLexicon('C1', B1_C1);
    buildLexicon('C2', B1_C2);
    // 导出统计
    Object.keys(CEFR_LEXICON).length;

    /* ==========================================================================
      ChaoLingo Card Game Script — Full card game engine & UI
      ========================================================================== */
    const LEVEL_NAMES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    // --- DOM References ---
    const $ = (id) => document.getElementById(id);
    const gameIntro = $('gameIntro');
    const cardArea = $('cardArea');
    const gameResult = $('gameResult');
    const batchLearnArea = $('batchLearnArea');
    const startBtn = $('startGame');
    const currentCardEl = $('currentCard');
    const totalCardsEl = $('totalCards');
    const gameLevelEl = $('gameLevel');
    const wordDisplay = $('wordDisplay');
    const wordLevelBadge = $('wordLevelBadge');
    const cardInner = $('cardInner');
    const cardBack = $('cardBack');
    const meaningDisplay = $('meaningDisplay');
    const exampleDisplay = $('exampleDisplay');
    const knownBtn = $('knownBtn');
    const unknownBtn = $('unknownBtn');
    const showMeaningBtn = $('showMeaningBtn');
    const resultLevel = $('resultLevel');
    const resultTotal = $('resultTotal');
    const resultKnown = $('resultKnown');
    const resultUnknown = $('resultUnknown');
    const saveResult = $('saveResult');
    const retryGame = $('retryGame');
    const batchCount = $('batchCount');
    const batchCurrent = $('batchCurrent');
    const batchTotal = $('batchTotal');
    const batchWord = $('batchWord');
    const batchMeaning = $('batchMeaning');
    $('batchKnownBtn');
    $('batchUnknownBtn');
    // --- State ---
    let state = {
        level: 'B1',
        cards: [],
        currentIndex: 0,
        consecutiveCorrect: 0,
        totalCorrect: 0,
        totalIncorrect: 0,
        isFlipped: false,
        isComplete: false,
        mode: 'placement',
    };
    let batchCards = [];
    let batchIndex = 0;
    let animationInProgress = false;
    // 记录已出过的词，避免升级补卡时重复
    const usedGameWords = new Set();
    // --- Utility ---
    function shuffleArray(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }
    function getCardsForLevel(level, count = 30, excludeWords = new Set()) {
        const levelIndex = LEVEL_NAMES.indexOf(level);
        const pool = [];
        const seen = new Set(excludeWords);
        // 从 CEFR 词库收集当前级别 + 相邻级别的词（词库约 1393 词，远超 30 词需求）
        for (let i = Math.max(0, levelIndex - 1); i <= Math.min(LEVEL_NAMES.length - 1, levelIndex + 1); i++) {
            const lvl = LEVEL_NAMES[i];
            for (const entry of Object.values(CEFR_LEXICON)) {
                if (entry.level !== lvl)
                    continue;
                if (seen.has(entry.word))
                    continue;
                seen.add(entry.word);
                pool.push({
                    word: entry.word,
                    meaning: entry.translation,
                    example: entry.example || '',
                    level: entry.level,
                });
                if (pool.length >= count)
                    break;
            }
            if (pool.length >= count)
                break;
        }
        // 如果当前级别附近词不够，从其他级别补足
        if (pool.length < count) {
            for (const lvl of LEVEL_NAMES) {
                if (pool.length >= count)
                    break;
                for (const entry of Object.values(CEFR_LEXICON)) {
                    if (entry.level !== lvl)
                        continue;
                    if (seen.has(entry.word))
                        continue;
                    seen.add(entry.word);
                    pool.push({
                        word: entry.word,
                        meaning: entry.translation,
                        example: entry.example || '',
                        level: entry.level,
                    });
                    if (pool.length >= count)
                        break;
                }
            }
        }
        return shuffleArray(pool).slice(0, count);
    }
    function getNextLevel(current, direction) {
        const idx = LEVEL_NAMES.indexOf(current);
        if (direction === 'up' && idx < LEVEL_NAMES.length - 1)
            return LEVEL_NAMES[idx + 1];
        if (direction === 'down' && idx > 0)
            return LEVEL_NAMES[idx - 1];
        return current;
    }
    // --- Card Rendering ---
    function renderCurrentCard() {
        if (state.cards.length === 0 || state.currentIndex >= state.cards.length) {
            showResult();
            return;
        }
        const card = state.cards[state.currentIndex];
        wordDisplay.textContent = card.word;
        wordLevelBadge.textContent = card.level;
        meaningDisplay.textContent = card.meaning;
        exampleDisplay.textContent = card.example;
        gameLevelEl.textContent = state.level;
        // Update progress
        currentCardEl.textContent = String(state.currentIndex + 1);
        totalCardsEl.textContent = String(state.cards.length);
        // Ensure card is not flipped
        cardInner.classList.remove('flipped');
        state.isFlipped = false;
        cardBack.style.display = 'block'; // ensure it's visible for flip
        // Update progress bar
        updateProgressBar();
    }
    function updateProgressBar() {
        let bar = document.querySelector('.game-progress-fill');
        if (!bar) {
            const container = document.querySelector('.game-progress-bar');
            if (!container) {
                // Create progress bar if it doesn't exist
                const header = document.querySelector('.game-header');
                if (header) {
                    const barContainer = document.createElement('div');
                    barContainer.className = 'game-progress-bar';
                    bar = document.createElement('div');
                    bar.className = 'game-progress-fill';
                    barContainer.appendChild(bar);
                    header.after(barContainer);
                }
            }
            else {
                bar = container.querySelector('.game-progress-fill');
            }
        }
        if (bar && state.cards.length > 0) {
            const pct = ((state.currentIndex + 1) / state.cards.length) * 100;
            bar.style.width = `${Math.min(100, pct)}%`;
        }
    }
    // --- Card Actions ---
    function handleKnown() {
        if (state.isComplete || animationInProgress)
            return;
        animationInProgress = true;
        // 记录已出词
        const cur = state.cards[state.currentIndex];
        if (cur)
            usedGameWords.add(cur.word.toLowerCase());
        state.totalCorrect++;
        state.consecutiveCorrect++;
        // Level up after 3 consecutive correct
        if (state.consecutiveCorrect >= 3) {
            const newLevel = getNextLevel(state.level, 'up');
            if (newLevel !== state.level) {
                state.level = newLevel;
                state.consecutiveCorrect = 0;
                // Add more cards from new level（排除已出过的词，避免重复）
                const newCards = getCardsForLevel(state.level, 10, usedGameWords);
                state.cards.push(...newCards);
                totalCardsEl.textContent = String(state.cards.length);
            }
        }
        // Animate card exit
        const wrapper = cardInner.closest('.card-wrapper');
        if (wrapper) {
            wrapper.classList.add('card-exit-up');
        }
        setTimeout(() => {
            if (wrapper)
                wrapper.classList.remove('card-exit-up');
            nextCard();
            animationInProgress = false;
        }, 250);
    }
    function handleUnknown() {
        if (state.isComplete || animationInProgress)
            return;
        animationInProgress = true;
        // 记录已出词
        const cur = state.cards[state.currentIndex];
        if (cur)
            usedGameWords.add(cur.word.toLowerCase());
        state.totalIncorrect++;
        state.consecutiveCorrect = 0;
        // Level down
        const newLevel = getNextLevel(state.level, 'down');
        if (newLevel !== state.level && state.mode === 'placement') {
            state.level = newLevel;
            gameLevelEl.textContent = state.level;
        }
        // Animate card exit
        const wrapper = cardInner.closest('.card-wrapper');
        if (wrapper) {
            wrapper.classList.add('card-exit-down');
        }
        setTimeout(() => {
            if (wrapper)
                wrapper.classList.remove('card-exit-down');
            nextCard();
            animationInProgress = false;
        }, 250);
    }
    function handleShowMeaning() {
        if (state.isFlipped || state.isComplete)
            return;
        cardInner.classList.add('flipped');
        state.isFlipped = true;
    }
    function nextCard() {
        state.currentIndex++;
        // Check if game is complete
        const totalAnswered = state.totalCorrect + state.totalIncorrect;
        if (totalAnswered >= 30 || state.currentIndex >= state.cards.length) {
            showResult();
            return;
        }
        renderCurrentCard();
    }
    // --- Result Screen ---
    function showResult() {
        state.isComplete = true;
        cardArea.style.display = 'none';
        gameResult.style.display = 'flex';
        resultLevel.textContent = state.level;
        resultTotal.textContent = String(state.totalCorrect + state.totalIncorrect);
        resultKnown.textContent = String(state.totalCorrect);
        resultUnknown.textContent = String(state.totalIncorrect);
        // Create confetti
        createConfetti();
    }
    function createConfetti() {
        const colors = ['#818cf8', '#4ade80', '#f87171', '#fbbf24', '#60a5fa', '#a78bfa', '#f472b6'];
        for (let i = 0; i < 40; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = `${Math.random() * 100}vw`;
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.width = `${4 + Math.random() * 6}px`;
            piece.style.height = `${4 + Math.random() * 6}px`;
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            piece.style.animationDuration = `${2 + Math.random() * 2}s`;
            piece.style.animationDelay = `${Math.random() * 0.8}s`;
            document.body.appendChild(piece);
            // Clean up after animation
            setTimeout(() => piece.remove(), 4000);
        }
    }
    // --- Save Result (定级模式) ---
    function saveGameResult() {
        // 保存用户水平到后台
        chrome.runtime.sendMessage({
            type: 'SET_USER_LEVEL',
            payload: { level: state.level },
        }).catch(() => { });
        // 定级模式下学到的词，保存为熟词
        const answeredCards = state.cards.slice(0, state.currentIndex);
        // totalCorrect 是认识的数量，取前 totalCorrect 个词作为熟词
        const toSave = answeredCards.slice(0, state.totalCorrect);
        for (const card of toSave) {
            chrome.runtime.sendMessage({
                type: 'ADD_KNOWN_WORD',
                payload: { word: card.word },
            }).catch(() => { });
        }
        // 通知后台记录学习统计
        chrome.runtime.sendMessage({
            type: 'RECORD_LEARNED',
            payload: { count: state.totalCorrect },
        }).catch(() => { });
        // 关闭标签页
        if (state.mode === 'placement') {
            window.close();
        }
    }
    // --- Batch Learning ---
    let batchHistory = []; // 记录浏览顺序，支持"上一个"
    function startBatchLearning(words) {
        state.mode = 'batch';
        batchCards = shuffleArray(words);
        batchIndex = 0;
        batchHistory = [];
        gameIntro.style.display = 'none';
        cardArea.style.display = 'none';
        gameResult.style.display = 'none';
        batchLearnArea.style.display = 'flex';
        // 添加导航按钮（如果还没有的话）
        addBatchNavButtons();
        renderBatchCard();
    }
    function addBatchNavButtons() {
        // 移除旧的导航栏（如果有）
        const oldNav = document.getElementById('batchNavRow');
        if (oldNav)
            oldNav.remove();
        const actionArea = batchLearnArea.querySelector('.card-actions');
        if (!actionArea)
            return;
        // 清除原有按钮（认识/不认识在导航行里重新放）
        actionArea.innerHTML = '';
        const navDiv = document.createElement('div');
        navDiv.id = 'batchNavRow';
        navDiv.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;';
        const btnStyle = 'flex:1;min-width:60px;padding:10px 8px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;';
        // 上一个
        const prevBtn = document.createElement('button');
        prevBtn.id = 'batchPrevBtn';
        prevBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
        prevBtn.textContent = '⬅ 上一个';
        prevBtn.addEventListener('click', () => {
            if (batchHistory.length > 0) {
                batchIndex = batchHistory.pop();
                renderBatchCard();
            }
        });
        navDiv.appendChild(prevBtn);
        // 认识
        const knownBtn = document.createElement('button');
        knownBtn.id = 'batchKnownBtn2';
        knownBtn.style.cssText = btnStyle + 'border:none;background:#4ade80;color:white;';
        knownBtn.textContent = '😊 认识';
        knownBtn.addEventListener('click', () => {
            if (batchIndex < batchCards.length) {
                const word = batchCards[batchIndex].word;
                chrome.runtime.sendMessage({
                    type: 'ADD_KNOWN_WORD',
                    payload: { word },
                }).catch(() => { });
                batchHistory.push(batchIndex);
                batchIndex++;
                renderBatchCard();
            }
        });
        navDiv.appendChild(knownBtn);
        // 不认识
        const unknownBtn = document.createElement('button');
        unknownBtn.id = 'batchUnknownBtn2';
        unknownBtn.style.cssText = btnStyle + 'border:none;background:#f87171;color:white;';
        unknownBtn.textContent = '🤔 不认识';
        unknownBtn.addEventListener('click', () => {
            if (batchIndex < batchCards.length) {
                const card = batchCards[batchIndex];
                chrome.runtime.sendMessage({
                    type: 'ADD_UNKNOWN_WORD',
                    payload: { word: card.word, translation: card.meaning, level: card.level, page: 'batch' },
                }).catch(() => { });
                batchHistory.push(batchIndex);
                batchIndex++;
                renderBatchCard();
            }
        });
        navDiv.appendChild(unknownBtn);
        // 提示
        const hintBtn = document.createElement('button');
        hintBtn.id = 'batchHintBtn';
        hintBtn.style.cssText = btnStyle + 'border:1px solid #fbbf24;background:#fffbeb;color:#92400e;';
        hintBtn.textContent = '💡 提示';
        hintBtn.addEventListener('click', () => {
            // 显示释义 - 大号字体
            batchMeaning.style.display = 'block';
            batchMeaning.style.fontSize = '28px';
            batchMeaning.style.fontWeight = '700';
            batchMeaning.style.color = '#fbbf24';
            batchMeaning.style.background = 'rgba(251, 191, 36, 0.12)';
            batchMeaning.style.padding = '12px 20px';
            batchMeaning.style.borderRadius = '12px';
            batchMeaning.style.margin = '8px 0';
            batchMeaning.style.textAlign = 'center';
            // 5秒后恢复
            setTimeout(() => {
                batchMeaning.style.fontSize = '';
                batchMeaning.style.fontWeight = '';
                batchMeaning.style.color = '';
                batchMeaning.style.background = '';
                batchMeaning.style.padding = '';
                batchMeaning.style.borderRadius = '';
                batchMeaning.style.margin = '';
                batchMeaning.style.textAlign = '';
            }, 5000);
        });
        navDiv.appendChild(hintBtn);
        // 下一个
        const nextBtn = document.createElement('button');
        nextBtn.id = 'batchNextBtn';
        nextBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
        nextBtn.textContent = '下一个 ➡';
        nextBtn.addEventListener('click', () => {
            batchHistory.push(batchIndex);
            batchIndex++;
            renderBatchCard();
        });
        navDiv.appendChild(nextBtn);
        actionArea.appendChild(navDiv);
    }
    function renderBatchCard() {
        if (batchIndex >= batchCards.length) {
            showBatchResult();
            return;
        }
        const card = batchCards[batchIndex];
        batchWord.textContent = card.word;
        batchMeaning.textContent = card.meaning;
        // 释义默认隐藏，点"提示"才显示
        batchMeaning.style.display = 'none';
        batchMeaning.style.background = '';
        batchMeaning.style.padding = '';
        batchCurrent.textContent = String(batchIndex + 1);
        batchTotal.textContent = String(batchCards.length);
        batchCount.textContent = `共 ${batchCards.length} 个生词`;
    }
    function showBatchResult() {
        batchLearnArea.style.display = 'none';
        gameResult.style.display = 'flex';
        resultLevel.textContent = '📚 学习完成！';
        resultTotal.textContent = String(batchCards.length);
        // 由于 batchKnownBtn/batchUnknownBtn 已经逐词处理，没有全局计数器
        // 简化显示：显示完成
        resultKnown.textContent = '✅';
        resultUnknown.textContent = '✅';
        resultKnown.parentElement.querySelector('span:first-child').textContent = '已处理';
        resultUnknown.parentElement.querySelector('span:first-child').textContent = '已处理';
        // 保存结果通知
        chrome.runtime.sendMessage({
            type: 'RECORD_LEARNED',
            payload: { count: batchCards.length },
        }).catch(() => { });
        // 修改保存按钮文本
        saveResult.textContent = '🎉 完成，返回阅读';
        createConfetti();
    }
    // --- Event Listeners ---
    startBtn.addEventListener('click', () => {
        // 从后台获取用户水平
        chrome.runtime.sendMessage({ type: 'GET_USER_LEVEL' }, (response) => {
            state.level = response?.data || 'B1';
            // 清空已出词记录，开始新一局
            usedGameWords.clear();
            state.cards = getCardsForLevel(state.level, 30);
            for (const c of state.cards)
                usedGameWords.add(c.word.toLowerCase());
            state.currentIndex = 0;
            state.consecutiveCorrect = 0;
            state.totalCorrect = 0;
            state.totalIncorrect = 0;
            state.isFlipped = false;
            state.isComplete = false;
            state.mode = 'placement';
            gameIntro.style.display = 'none';
            cardArea.style.display = 'flex';
            gameResult.style.display = 'none';
            renderCurrentCard();
        });
    });
    knownBtn.addEventListener('click', handleKnown);
    unknownBtn.addEventListener('click', handleUnknown);
    showMeaningBtn.addEventListener('click', handleShowMeaning);
    saveResult.addEventListener('click', saveGameResult);
    retryGame.addEventListener('click', () => {
        gameResult.style.display = 'none';
        gameIntro.style.display = 'flex';
        state = {
            level: state.level,
            cards: [],
            currentIndex: 0,
            consecutiveCorrect: 0,
            totalCorrect: 0,
            totalIncorrect: 0,
            isFlipped: false,
            isComplete: false,
            mode: 'placement',
        };
    });
    // Batch mode listeners (通过 addBatchNavButtons 动态创建)
    // 旧按钮 batchKnownBtn/batchUnknownBtn 在 addBatchNavButtons 中被替换清除
    // --- Listen for batch learning request ---
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
        if (message.type === 'START_BATCH_LEARNING' && message.words) {
            const words = message.words;
            startBatchLearning(words);
            sendResponse({ success: true });
            return true;
        }
        return false;
    });
    // --- Keyboard shortcuts ---
    document.addEventListener('keydown', (e) => {
        if (state.isComplete)
            return;
        if (cardArea.style.display === 'flex' || cardArea.style.display === '') {
            if (e.key === 'k' || e.key === 'K' || e.key === '1') {
                e.preventDefault();
                handleKnown();
            }
            else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
                e.preventDefault();
                handleUnknown();
            }
            else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
                e.preventDefault();
                handleShowMeaning();
            }
        }
        if (batchLearnArea.style.display === 'flex') {
            if (e.key === 'k' || e.key === 'K' || e.key === '1') {
                e.preventDefault();
                const btn = document.getElementById('batchKnownBtn2');
                if (btn)
                    btn.click();
            }
            else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
                e.preventDefault();
                const btn = document.getElementById('batchUnknownBtn2');
                if (btn)
                    btn.click();
            }
            else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
                // 上一个
                e.preventDefault();
                const prevBtn = document.getElementById('batchPrevBtn');
                if (prevBtn)
                    prevBtn.click();
            }
            else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
                // 下一个
                e.preventDefault();
                const nextBtn = document.getElementById('batchNextBtn');
                if (nextBtn)
                    nextBtn.click();
            }
            else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
                // 提示
                e.preventDefault();
                const hintBtn = document.getElementById('batchHintBtn');
                if (hintBtn)
                    hintBtn.click();
            }
        }
    });
    // --- Initialize: Check for batch mode URL param ---
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('mode') === 'batch') {
        // Try to get words from storage
        chrome.storage.local.get(['batchWords'], (result) => {
            if (result.batchWords && Array.isArray(result.batchWords) && result.batchWords.length > 0) {
                startBatchLearning(result.batchWords);
                // Clear batch words from storage
                chrome.storage.local.remove('batchWords');
            }
            else {
                // Fall back to placement mode
                gameIntro.style.display = 'flex';
            }
        });
    }
    else {
        gameIntro.style.display = 'flex';
    }

})();
