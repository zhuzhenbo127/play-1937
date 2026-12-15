// 仅联网版加载。事件队列与战役存档完全独立。
const metrics=(()=>{
 const url='https://play-1937-events.godzilla127.chatgpt.site/event'
 const prefix='militarism.stats.',queue=prefix+'queue',disabled=prefix+'off',profile=prefix+'id'
 const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
 const blocked=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
 let timer,busy=false,failures=0,seen=false
 const on=()=>{try{return !blocked()&&!localStorage.getItem(disabled)&&!!window.crypto?.getRandomValues}catch{return false}}
 function load(){
  try{return JSON.parse(localStorage.getItem(queue)||'[]').filter(x=>Array.isArray(x)&&x[4]>Date.now()-604800000).slice(-160)}catch{return []}
 }
 function later(ms){
  clearTimeout(timer)
  timer=setTimeout(send,ms)
 }
 async function send(){
  if(busy||!on()||!navigator.onLine)return
  const batch=load().slice(0,40)
  if(!batch.length)return
  busy=true
  let stop
  try{
   const controller=new AbortController()
   stop=setTimeout(()=>controller.abort(),8500)
   const v=localStorage.getItem(profile)
   if(!v)return
   const res=await fetch(url,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,signal:controller.signal,body:JSON.stringify({v,events:batch})})
   if(res.status!==204)throw Error()
   const done=new Set(batch.map(e=>e[0]))
   if(on()){
    const rest=load().filter(e=>!done.has(e[0]))
    localStorage.setItem(queue,JSON.stringify(rest))
    failures=0
    if(rest.length)later(500)
   }
  }catch{if(++failures<3)later(failures*45000)}
  finally{clearTimeout(stop);busy=false}
 }
 function event(kind,f=-1,i=-1){
  try{
   if(!on())return
   if(!localStorage.getItem(profile))localStorage.setItem(profile,id())
   const items=load()
   items.push([id(),kind,f,i,Date.now()])
   localStorage.setItem(queue,JSON.stringify(items.slice(-160)))
   if(!failures)later(750)
  }catch{}
 }
 function view(){if(!seen&&!document.hidden){seen=true;event('view')}}
 function info(){
  dialog('<h2>匿名统计</h2><article>联网版用随机浏览器标识统计访问次数、教学进度、阵营与关卡结果，帮助改进游戏。统计服务不读取微信账号，不上传战役存档。未送达的事件最多在本机保留七天。关闭后将清除此设备的统计标识和待发送记录，不影响游戏进度。</article>'+(blocked()?'<p>浏览器已要求禁止跟踪，统计已关闭。</p>':btn('statsSwitch',on()?'关闭匿名统计':'开启匿名统计','gold')))
 }
 function toggle(){
  try{
   if(on()){
    localStorage.setItem(disabled,'1')
    clearTimeout(timer);localStorage.removeItem(profile);localStorage.removeItem(queue)
   }else{localStorage.removeItem(disabled);failures=0;seen=false;view()}
  }catch{}
  home()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(failures===0)send()}else view()})
 window.addEventListener('online',()=>{failures=0;later(550)})
 window.addEventListener('pagehide',()=>{if(!failures)send()})
 view()
 return {event,info,toggle,on}
})()

;
const routes=[
  {
    "name": "北日本",
    "office": "北日本铁路局",
    "side": "共产主义日本 · 苏联",
    "hero": "柴田彻",
    "job": "铁路调查员",
    "color": "#f4876d",
    "skill": "联合轮班",
    "effect": "所有我方据点本轮免受争夺，另得 2 物资。",
    "intro": "扮演铁路调查员，追查一册有自己签名的军邮簿。兄长早已阵亡，昨夜却打来电话。"
  },
  {
    "name": "南日本",
    "office": "南日本港务局",
    "side": "资本主义日本 · 英美",
    "hero": "水野澪",
    "job": "港务工程师",
    "color": "#83caff",
    "skill": "临时信贷",
    "effect": "立即获得 6 物资和 1 次额外行动。",
    "intro": "父亲死后第六天，办公室的电话响了。有人要你销毁一卷从南京带回的底片。"
  },
  {
    "name": "中国代表团",
    "office": "中国驻港联络处",
    "side": "中华民国 → 中华人民共和国",
    "hero": "沈砚",
    "job": "代表团译员",
    "color": "#7bd9b3",
    "skill": "跨区会签",
    "effect": "任选一处非我方据点直接接管，无视相邻限制，不耗行动和物资。",
    "intro": "许静秋托你查清一份军方报告送到了谁的手上。两度更换公章，别替证人改一个字。"
  }
]
const years=[1945,1947,1949,1950,1952,1956,1960,1964,1969,1972]
const chronicle=[
 ['战败与接管','雅尔塔远东协议规定苏联对日参战的条件。日本投降前后，苏方提出在北海道北部受降，美方拒绝。','美方改口。四国追加《海峡议定书》，苏方先在北海道北部受降，年底扩为全岛行政托管。美英主持本州、四国、九州重建。中华民国以战胜国身份参与港口、遣返与赔偿审议。'],
 ['两套制度','日本国宪法施行，战后劳工运动活跃。','南方保留象征天皇与议会，北方工人委员会要求共和。津轻海峡两岸仍用一种票据，煤价却差了三倍。中国代表团借助英美航运与银行结算，取得旧军档案跨区查验权。'],
 ['分治成形','中华人民共和国于十月成立。中华民国政府于年底迁往台湾。','北方在苏联支持下成立日本人民共和政府，实行公有制和计划配给。南方依托英美市场和私营企业重建。共管会全国议案须一致同意，双方互相否决，只有港务分会仍能运转。'],
 ['中国席位','中苏签订友好同盟互助条约。朝鲜战争爆发，东北亚局势急剧变化。','年中，裕仁暗中撺掇旧军人重组联络网。日本军国主义残余借采购潮复起，白桐会夺回一批仓库。中国港务席位移交北京，台北保留通信窗口。北京与苏方结盟，坚持独立签章。'],
 ['和约缺口','旧金山对日和约生效，日本结束盟军占领。两岸中国政府均未出席旧金山和会。','南方结束托管，盟军不撤军。英美扶植南日本政府，控制防务，裕仁成为傀儡天皇。北方拒认南方代表全日本。个人追诉条款仍有效，设庭须南北双方同时交出档案。'],
 ['解冻','苏共二十大召开。日苏发表共同宣言，恢复外交关系。','北方担心莫斯科绕过自己与南方谈判。南方试开探亲航线。北京对苏方路线已有疑虑，仍维持同盟合作。双方把最难处理的旧名单交给了译员。'],
 ['撤回的专家','美日安保条约改订引发抗议。苏联撤走在华专家，中苏分歧加深。','南方港务特许经营引发罢工，北方靠苏联订单维持生产。北京另立技术组，不再接受苏方代签。三份各自有效的时刻表让渡船困在港里。'],
 ['公开论战','中苏两党公开论战。东京奥运会开幕，东海道新干线通车。','中国代表团以反对苏联修正主义为由拒绝统一调度，转向地方工会。南方展示高速交通，北方广播台却在念一批失踪者的名字。'],
 ['冰封','中苏边境冲突使两国关系进一步紧张。','苏方要求北方暂停与中国直接往来。英美保险商上调风险费。白桐会趁机清理银行寄存物，三件原始证物面临再次分离。'],
 ['海峡会议','中美发表上海公报。九月，中日邦交正常化。','北京与南方推进关系正常化，同时邀请北方港口作为技术观察员。各方把主权争议留待以后，以档案互换为条件，批准横滨特别法庭独立行使管辖权。南方议会中止天皇职权。']
]

;
const prologue=[
'1945 年 8 月 15 日，正午。青森港。',
'广播结束后，水野澪听见隔壁电话响了。父亲死了六天，那间办公室一直锁着。',
'她拿备用钥匙开了门。电话那头的人叫出了父亲的军衔。',
'“南京那卷，底片烧掉。送进宫里的那份，把回条带回来。”',
'水野没有作声。对方也没有挂断。',
'“澪，你小时候，一撒谎就屏住气。”',
'同一天下午，北海道的柴田彻收到一节空车。车门打开，一个穿旧军服的男人坐在地板上，手里捧着水野父亲的骨灰盒。',
'南京。一位叫许静秋的幸存者正在给沈砚写信。她凭记忆画出了当年的救济站。院墙外站着拍照的日本军人。她在那张脸下面写了一行字。',
'“我记得这个姿势。”'
]
const premise='南京大屠杀是有充分档案和司法记录的历史事实。本剧的白桐会、七号卷、宫中回条、人物关系、天皇在本案中的具体行为及判决都是虚构。真实历史中昭和天皇未受此审判，1989年死亡。'
const closing=[
'1972 年冬。横滨特别法庭。旁听席上，一名记录员逐一核读南京幸存者授权公开的姓名。',
'三件原件同时投上银幕。第一件是日军在南京拍摄、原拟销毁的底片。第二件是记载暴行报告呈递过程的原始簿册。第三件是一纸带有亲笔批示的宫中回条。',
'辩方提出，侍从签收不能证明天皇本人读过。审判长准许将回条翻面。正面只有签收章，背面逐项引述卷中内容，要求压下调查，继续任用涉案军官。笔迹鉴定、值日记录与两份独立证言相互印证。',
'法庭公开七号卷及审理记录。依据本世界《海峡议定书》保留的个人追诉条款，法庭认定裕仁对明知暴行而放任、维护相关指挥体系及此后掩盖罪行负有个人刑事责任，判处绞刑。',
'次年春，复核维持原判。凌晨六时，电台播出特别法庭公报。',
'“原日本昭和天皇裕仁，今日已被处以绞刑。刑已执行。”',
'南京。许静秋把收音机关小。隔壁学校正在点名。她翻到公开卷宗的第一页。多年来，那里一直写着“无名女子”。现在印着她同意公开的名字。',
'许静秋。'
]
const portraits=[
 ['柴田彻','北日本铁路局特别调查员。1938 年，他替兄长在转运簿上签了一次名。北方需要这本簿子追究旧军人，他必须先交出自己的那一页。'],
 ['水野澪','南日本港务工程师，兼任占领当局的档案调查员。她的通行证来自一位照看她长大的叔叔。她越是信任他，越难向下一位证人解释自己。'],
 ['沈砚','中国代表团译员。受许静秋委托寻找一卷被日军带走的底片。政权更替后留任。他最怕自己为了让证词被听见，替证人说了她没有说过的话。'],
 ['榊原修一','日本军国主义残余组织白桐会的召集人，战后化名早川诚。以归国援助会和港务信托为掩护。第一次进入每个年份时，他的人还掌握旧军档案。此后，他们留下的权力可能就在你手里。'],
 ['许静秋','南京大屠杀幸存者，战时在救济站登记失散家属，后来成为教师。她决定自己何时作证、哪些姓名可以公开。她的记忆纠正了三位主角共同犯下的错误。']
]
// 每场依次为标题、地点、开场、抉择、交叉取证方案、集中保管方案、收束、两种跨线后果
const scripts=[
[
["空车有客", "函馆", "骨灰盒比一块砖还轻。车里的人自称军邮员岸本，指着箱底说，南京的报告进过宫，你敢登记吗？站外来了三个人，领头的出示了我昨天才上交的证件。", "谁来签收岸本？", "让水野辨认遗物", "以铁路局名义扣留", "骨灰盒的夹层里，是一张印着我名字的转运单。", "水野认出骨灰盒，替柴田挡住冒领者。她收走盒盖，北方只能先拍照。", "柴田扣下岸本，给水野留了一张探视证。沈砚的问讯申请被压在站长桌上。", "苏方要人，水野要认父亲的遗物。岸本说，他只上有南岸签字的车。"],
["第十二页", "渡岛", "苏方代表要我找出递送密报的人。旧站长把簿子放在炉边。第十二页上是我的签名。他递给我一把裁纸刀，手一直在抖。", "把怎样的簿册送出境？", "附上自己的说明", "原簿交北方专案组", "纸页迎着光，背面浮出上一页的压痕。宫内，收讫。", "沈砚替我核准日期，却把我的代签也写进了证词。我被停职。", "北方收走原簿。柴田替沈砚留了核号的座位，水野没能上车。", "北方要查旧军邮，南方却想拿我的签名否掉整本簿子。"],
["死者来电", "札幌近郊", "北方建政当晚，我接到兄长的电话。七年前，家里收到过他的阵亡通知。他说替我在新政府找好了担保人，条件是别查那个叫早川的商人。", "电话记录上写谁的名字？", "写上兄长本名", "用专案代号封存", "我问母亲埋的是什么。她说，一盒石头。", "水野替我对上两地户籍，第二天就拿本名去质问北方人事处。", "柴田用代号保住了兄长的职位，私下替水野开了查号通行证。中方无权调阅。", "说出担保人，可能连新政府的履历审查也得重查。水野愿意替我查南方那一份。"],
["同盟的价码", "函馆港", "苏联顾问把一份联名声明放在我面前。中国新代表还没靠岸，声明结尾已经替他留好了签名。附件里少了宫中两个字。", "让谁先读原件？", "交沈砚逐页校对", "由苏方安排会签", "沈砚回了一封只有两个字的电报。谁删？", "沈砚查出删节，替我保住原稿，却拒签北方急需的联合声明。", "会签交给苏方。柴田给沈砚留了旁听席，水野的校样被退回南岸。", "莫斯科说，先签同盟声明再谈附件。沈砚把钢笔推回来说，删去的那两个字呢？"],
["和约之外", "小樽", "南方结束托管，旧人事档案即将按期退还。一只木箱的主人来办提取，照片是岸本，取件人却是我哥哥。", "谁能看见提货人的脸？", "请南岸职员当面辨认", "北方秘密留置", "他摘下帽子。左耳后面有一道母亲替他缝过的疤。", "水野拦下木箱，把北方签发的假证件也交给了报社。", "柴田留下取件人，替水野扣住退件车。沈砚赶来时问讯室已封。", "南岸说，认出冒名者就能截住退件。可他们还要把北方签发的证件登报。"],
["没有出席的人", "道南", "日苏会谈期间，有人送来一份旧军邮员的死亡证明。岸本本人正在我办公室里喝茶。他盯着签发医师一栏，说这人当年只给马看病。", "怎样保护这个活死人？", "安排两地同步问讯", "放进北方保密住所", "死亡证明的纸张水印，比死亡日期晚了四年。", "两地问讯保住岸本的证词，南方随即冻结北方代办人的旅行证。", "北方藏起岸本，给沈砚留一条递交书面问题的路。水野扑了空。", "水野能证明岸本还活着，代价是北方得交出给他签发新身份的那个人。"],
["撤回名单", "室兰", "苏联专家撤离中国。港里一只随行的档案箱贴着两张封条，下面那张是旧日本陆军的。苏方联络员只给我半小时。", "这只箱子在哪里开？", "原地邀请三方查验", "调往北方铁路仓库", "箱底压着一册值日簿。天皇接见侍从的那天，被人用铅笔圈过。", "沈砚认出旧军封条，却拒绝在苏方拟好的验收单上签字。船又停了一晚。", "柴田把箱子调回铁路仓库，给水野一张核货单。中方被拦在仓外。", "苏方要把箱子送回去。沈砚坚持当众拆封，哪怕我会因此丢掉工作。"],
["广播里的叛徒", "函馆", "中苏论战升级。电台要我播出一段指责中国译员伪造证词的录音。戴上耳机，我听见自己在八年前问岸本，今天几号。后半句被剪走了。", "怎样处置原录音？", "送两岸电台比对", "扣住母带停播", "剪接单的批准人，正是北方调查处副处长。我的哥哥。", "水野找出接缝替沈砚洗清嫌疑，又要求北方交代是谁下令剪接。", "柴田扣住母带，替沈砚止住指控。南岸拿不到原声，无法追查批准人。", "广播台许我保住哥哥的职位，只要我肯把沈砚说成伪造口供的人。"],
["父亲的旧表", "道南", "边境冲突后，联络船停了。哥哥把父亲的表给我，说明天会到庭供述。他让我别派人跟着。我听见电话里还响着另一只表。", "哥哥要乘哪班车？", "公开改走记者专列", "安排单独的保密车厢", "检票员递给我两张用同一个名字买的车票。", "记者保护哥哥到了站，却拍下两张同名车票。北方要求追回照片。", "柴田占下保密车厢，给水野留出验票席。沈砚的随车许可被取消。", "哥哥要我保住他的行程。水野只肯替我们订票，不肯替北方保密。"],
["本人签收", "函馆港", "开庭前夜，辩护人带来一张免诉书。只要我承认签收是例行盖章，兄长和我都能回家。窗外的夜班车已经开始检票。", "第十二页由谁提交？", "我在公开庭上作证", "由北方检方密交原件", "书记员问是否认得签名。我说认得。那晚我替他上了一班岗，后来替他活了三十四年。", "沈砚替我澄清轮班日期，随即追问，是谁批准了代签？", "北方密交原簿，柴田让中方先核译名。南方律师只能在庭内查阅。", "沈砚说，没有当庭指认，南方就能把签字说成例行公事。北方却要我闭口不谈担保人。"]
],
[
["死人的电话", "青森", "我没敢叫他叔叔。那声音从我十岁起，每年生日都会问我想吃什么蛋糕。电话挂断以后，门外的早川叔叔提着一只蛋糕盒，敲了三下。", "谁来接第二通电话？", "接给北方和中国译员", "交给英美调查处监听", "我打开盒子。奶油上写着，祝你平安。今天离我的生日还有四个月。", "柴田保住通话记录，却先把北方接线员的名字抹掉了。沈砚只好逐个查班次。", "水野让英美监听，为沈砚争到译员席。北岸的线路被切断。", "英美调查处肯截住电话，却不准北方碰线。沈砚说，只要一声乡音就可能认出接线员。"],
["底片袋", "津轻平原", "父亲在乡下寄存了一只相机。照相馆老板说里面没有底片。我走出两条街，他的女儿追上我，塞给我一个印着南京地名的纸袋。", "给谁看底片袋上的笔迹？", "寄给许静秋辨认", "交英方鉴定室保管", "袋上有人用中文写了两个字，东门。父亲从不写中文。", "许静秋认出笔迹。沈砚只许核对地名，不许南方把她的名字印上展板。", "英方扣下纸袋，水野为中方留了核字席。柴田的调档函原封退回。", "英方催我交袋。沈砚坚持先把两个字还给写字的人辨认。"],
["担保人", "青森港", "南方的港务信托准备上市，早川被推举为董事。我翻出自己的任职书，担保人一栏也是他。此时调查处来电，要求我以亲属身份替他证明履历。", "我要怎样回答？", "公开说明我们相识的经过", "留下身份继续接近他", "我第一次见到他，是父亲从南京回来的那晚。那时所有人都叫他榊原。", "柴田印证了旧名，转身就向南方要求暂停信托的运货许可。", "水野留在信托，暗中让柴田查货运名册。沈砚被挡在董事会门外。", "北方替我找到了榊原的旧名。说出担保关系，信托的上市许可也要重审。"],
["采购清单", "横滨", "朝鲜战争让仓租涨了四倍。有间库房却一直空着。美方采购员说租金已预付二十年，承租人是个在南京阵亡的少尉。", "要让谁知道这个地址？", "邀请三方联合盘库", "申请独家调查许可", "库房里只有一排挂钩。每只挂钩下面都写着一个新名字。", "三方抄下化名。沈砚带走第一份清单，南方来不及先通知采购处。", "水野拿走独家许可，只给柴田的货车放行。沈砚赶到时库门已封。", "美方采购处要我守住租户名单。柴田却拿着北方的提单，要求和沈砚一起进库。"],
["合法继承人", "青森", "和约生效的早晨，港务信托要求以父亲继承人的身份拿回军方寄存物。文件上有我的印章。早川笑着说，小时候我替你保管过。", "承认哪一枚印章？", "公开两枚印样请求比对", "向法院申请密封遗产", "旧印的缺口，和宫中回条照片上的缺口一样。", "沈砚用印样冻结了退件，也把水野列为待询人。她的通行证被收走。", "法院密封遗产，水野把保全编号留给中方。柴田无法当面比对。", "南方需要印章证明继承权。沈砚要拿印样去追宫中回条，可能连我也列入调查。"],
["返乡者", "津轻", "日苏关系解冻，第一批返乡人里有我父亲。至少名单上这样写。我在码头等到最后，只剩下一个抱着相机的老太太。", "她害怕被拍到脸。", "征得同意后转交录音", "给她安排秘密住所", "她说我父亲在南京拍了照片。她负责冲洗。她还记得药水的气味。", "柴田核准了冲印日期。水野扣下人像，北方的新闻片只剩声音。", "水野保住住址，托柴田安排家属车票。沈砚的会面只能延期。", "北方愿接回冲印师。我要他们保证，不把她的脸放进宣传片。"],
["人群里的脸", "青森港", "安保抗议挤满街道。一个记者把照片递给我，问那个替港务信托开车的人是谁。我把他和父亲的旧合照放在一起。两个人都少了一截眉毛。", "这张照片发给谁？", "送两岸证人分别辨认", "交信托内部查证", "司机名叫柴田。人事卡上写着，无兄弟。", "沈砚确认了车牌，拒绝让南方把司机的口供当作北方政府的正式承认。", "水野在信托内部查车，给沈砚开了查证通道。柴田被拒绝查亲属档案。", "信托要我把司机的事留在内部。沈砚却认出照片里的车曾经接过北方代表。"],
["十秒钟的底片", "东北本线", "奥运会开幕式转播前，一卷新闻片被送错了放映厅。片头十秒是父亲在南京的背影，片尾有一道熟悉的院墙。", "怎样保存这十秒？", "请幸存者先行审看", "送东京专库封存", "许静秋早年画的草图标出画面左边。我们一直盯着军官，没留意墙角还有一行小字。", "幸存者认出墙角小字，却不同意公开姓名。南方错过了转播。", "原片封存东京。水野让中方先核对地点，北岸电台拿不到拷贝。", "电视台催我把十秒钟接回去。沈砚说，院墙上的名字得先问过本人。"],
["第七号柜", "青森", "中苏冲突让两家海外保险行同时撤保。银行决定清理无主保管柜。第七号柜里有一卷底片，最外层包着我六岁时画的全家福。", "底片出库时由谁见证？", "请沈砚和柴田共同签收", "交南方检察官单独押送", "我翻过画纸。父亲用铅笔记着拍摄地点和日期。南京，一九三七年十二月。", "水野请两人共同签收，保住了证据。沈砚伸手来接，她却锁上了底片箱。", "水野只准南方押送，给柴田的列车留了车次。沈砚拿不到出库凭证。", "沈砚想把底片带回南京。南方检察官却怕交出去以后，再也拿不到原件。"],
["生日蛋糕", "横滨", "早川来见我，带着一样的白盒子。他说你父亲没有下令，你只要把拍照的人裁掉，谁都不必知道。我终于问他，那天电话是从哪儿打来的？", "庭上怎样呈交底片？", "保留父亲在镜中的倒影", "申请在密庭辨认父亲", "“你父亲隔壁。那栋楼里，你能开的门只有一扇。”我第一次听他把我的小名叫错。", "水野保留倒影，替柴田澄清拍摄者身份。她当庭要求沈砚删去家属住址。", "密庭确认拍摄者。水野给中方译员留了席位，北方只能看到遮脸的公开本。", "父亲的倒影能替北方排除一个嫌疑人。检方提醒我，南方港务信托也会因此被追责。"]
],
[
["先记我的名字", "横滨", "中华民国代表团给我三小时查验第一批日方证物。许静秋的信里画了一堵墙。白桐会交来的照片只剩半堵，裁口还很新。", "把许静秋授权的院墙草图给谁？", "转交两岸核图", "只存代表团原卷", "信末她写道，别再叫我那位妇女。先记我的名字。", "两岸发现照片缺角。沈砚只给核图副本，把许静秋的住址从两份图上都剪掉了。", "沈砚只在中方留原图，借英美渠道替水野保住航次。柴田无图可比。", "南方肯借船送信，条件是先看草图。北方担心他们会照着图把缺口补上。"],
["翻译席", "津轻", "南京审判的消息传来。一名日军旧文书愿意作证，他把“奉命销毁”改口成了“自行遗失”。英方观察员催我快译，车快开了。", "庭前笔录留下哪一种？", "把前后两次说法都附上", "先保全签过字的口供", "那人伸手要纸，写下了上司的姓，榊原。", "沈砚交出两版笔录，又在柴田的引文旁标明证人改过口。北方不得不重新传讯。", "沈砚保住签字口供，替水野争到查阅席。北方暂时拿不到首次问讯记录。", "英方要准时开车。柴田想把改口前的话单独带走，作为北方起诉的凭据。"],
["辞职信", "横滨", "北京宣布新中国成立。年末，台北请我带着全部译稿离开。许静秋寄来第二封信，问她的原话会跟哪条船走。", "译稿如何交接？", "留两份经证人认可的副本", "原卷由一处集中保管", "我递交辞职信，留在码头做临时译员。两天后，两边都来问我同一个日文词的意思。", "两边拿到授权副本。沈砚把原稿另存，拒绝让任一方先署名发表。", "沈砚集中保管原卷，只让柴田的邮车接转。水野的船空着舱位离港。", "两岸各有一条船肯带走口供。哪一边拿到唯一原稿，就能替别人决定译法。"],
["新印", "函馆", "港务席位移交中华人民共和国。苏联顾问带来一份预先写好的联合控诉书。里面一段许静秋的证言，竟是我从未译过的话。", "第一枚新印盖在哪里？", "发函要求当面更正", "在内部附页写明异议", "她的原话是，我没有看清那个人的脸。我认得的是他举相机的姿势。", "柴田收到勘误，保住北方证人的清白。沈砚划掉苏方的代签栏，退回整份声明。", "沈砚把异议留在附页，经同盟渠道通知柴田。水野收到的仍是节译本。", "苏方要我和柴田共用一枚签章。那句添出来的证言却要许静秋来承担。"],
["缺席国", "青森", "旧金山和会没有中国代表。港务信托趁机宣布，未被和约列明的日本军档将退还原主。有一件的原主写着宫内。", "向谁提出保全要求？", "请两岸法院同时登记", "经中苏联合渠道交涉", "档案目录上有两个不同编号。一个管呈递，一个管退回。", "两岸法院同时冻结退件。沈砚另立中方案号，北方没能独占呈递记录。", "联合照会保住北岸仓位。水野无权拆开苏方封条，错过查验时限。", "南方要按和约退件。北方愿意出面保全，条件是由莫斯科代表中方交涉。"],
["背面", "道南", "莫斯科和南方恢复关系。一个前侍从愿意见我，条件是别把谈话交给苏方。他拿起菜单，翻到背面，说你们看了十一年的正面。", "侍从愿意留下什么？", "授权公开不具名的示意图", "只向中方交密封证词", "他用指甲在菜单背面划了一条线。批示藏在裱纸下面。", "两地都找到了裱纸的接缝。沈砚扣住侍从姓名，柴田交不了北方要求的名单。", "中方密封证词，替水野留下查验预约。柴田的预约被苏方撤了。", "北方要一份侍从的亲笔说明。他只肯告诉我，裱纸应该从哪里看。"],
["归还原件", "小樽", "苏联撤走在华专家。交还清单里有一份声称来自南京的原件，背面却是白的。许静秋隔着电话让我闻闻纸。她在学校用这种新纸印试卷。", "怎样追究这次归还？", "请北方和南方各出纸样", "拒签并扣下整箱资料", "检验结果只说明一件事，这张纸比那场战争年轻。", "两岸提供纸样，沈砚验证了假件，却拒绝在北方起草的归还书上补签。", "沈砚扣下整箱，给水野开了送样许可。北方迟迟拿不到本地副本的比对结果。", "苏方要我承认已经如数归还。水野愿拿纸厂存样来换一张独立查验许可。"],
["拒绝代签", "津轻", "中苏公开论战。北京的电报要求反对苏修，拒绝莫斯科代签。南方有人趁机送来一份对苏方不利的口供，落款是许静秋。", "这份有利的口供要交出去吗？", "请许静秋公开澄清", "封存等待本人复核", "她只写了六个字，我没说过这话。", "沈砚公开澄清，替柴田挡住指控。水野撤掉头版，向他追讨核稿时限。", "沈砚封存口供，给南方留下核稿窗口。北方拿不到公开澄清。", "南方想用这份口供指控莫斯科。我若点头，北方就得替一桩没发生过的事认错。"],
["不准替我回答", "函馆", "中苏边境冲突之后，北方拒收外交邮袋。一位退休装裱师带着一张旧纸出现在候船室。纸上有三行批示，他要我保证许静秋一定认得笔迹。", "如何带回这张纸？", "拒绝条件，请三方鉴定", "先交中方独立鉴定", "许静秋说，能指认的，我会自己说。不能指认的，不准替我回答。", "三方见到原纸。沈砚拒绝代许静秋认字，水野只好把船票改到次日。", "沈砚先交中方鉴定，把送件车位留给柴田。水野被排除在首次查验之外。", "水野的船等在外港。柴田只要我点个头，就肯放纸过境。许静秋还没见过它。"],
["最后一个译词", "横滨", "关系正常化谈判进入最后一天。有人拿着一份公报草案提醒我，国家赔偿问题要有结论。我把公报放回桌上，打开另一只箱子。里面是刑事案卷。", "由谁念出回条背面的批示？", "当庭逐字翻译，接受质询", "交由合议庭核准译文", "审判长问证人还有什么要补充。许静秋说，有。请把刚才那句“我们都同意”改成“我同意”。", "沈砚交出逐字译稿，拒绝两个代表团合写的结语。许静秋自己改了最后一个词。", "合议庭核准译文。沈砚让水野先核照片署名，柴田的补充发言没能排进庭期。", "南方要把刑事追诉并进赔偿公报，北方想替证人作集体陈述。许静秋坚持自己开口。"]
]
]

// 每年从对应的一对虚构余波中抽一项。三方共用结果。
const incidents=[
 [['受降船迟到','盟军接收船因风浪延误，码头只够派一队人先走。'],['归国潮','临时开行的归国列车带回来一名见过军邮车的乘客。']],
 [['审判旁听证','南京审判引起国际报界关注，两名外国记者抵达。'],['停工风声','码头纠察要求重新核对进出仓库的身份。']],
 [['汇兑冻结','内战打断旧结算渠道，海外办事处暂缓付款。'],['撤离前夕','一位即将离任的译员愿意多留一夜。']],
 [['朝鲜战事','采购合同占去两班民船，公文只能排队。'],['新增夜班','难民安置处借出一间有电台的值班室。']],
 [['和约生效','旧调查处撤销，证件需重新登记。'],['移交清册','一批解封文书流入大学档案馆。']],
 [['苏伊士危机','欧亚航程延长，保险和租仓费用上涨。'],['日苏复航洽谈','筹备会多发了一套跨区旅行证。']],
 [['专家撤离','技术人员突然调走，文书鉴定积压。'],['港口集会','安保抗议期间记者聚在码头，出现临时采访车。']],
 [['奥运安检','东京额外查验行李，临时通行受限。'],['卫星转播','外地记者在转播结束后腾出一条传真线路。']],
 [['边境告急','中苏联络窗口暂停办理跨境公函。'],['旧航线重开','民间船东同意代运经三方登记的档案。']],
 [['公报定稿','谈判代表赶赴会场，译员人手减半。'],['记者涌入','邦交谈判吸引各国记者，联合采访团包下一列车。']]
]
const epilogues=[
 ['柴田独自走出法庭。兄长的名字仍留在密卷里，岸本没能活到出庭那天。','岸本以军邮员身份出庭。柴田交回帽徽，留下来接受对自己当年签字的调查。'],
 ['水野交出了信托的门钥匙。早川的董事名册被封存，冲印师的席位一直空着。','冲印师走进证人席。水野把父亲的名字写进了战时责任人索引。'],
 ['沈砚把早年节译本夹进私人日记。许静秋要求档案馆每年公布一次勘误。','沈砚逐字核对译稿。在许静秋许可下，七户失散家属的姓名重新印在救济站的登记页上。']
]

// 与自己的旧线相遇时，补全白桐会的独立案卷。
const witness=[
 '接线员终于肯开口。那通电话从港务信托的临时办公室转来，申请人签的是榊原。',
 '照相馆的女儿带来底片袋的存根。付钱来取底片的人开了白桐会的介绍信。',
 '新旧两份登记表上的担保人住在同一栋楼。警卫听见早川答应了一声榊原先生。',
 '看库人认出照片里的男人。他每个月都来一次，只带走写有旧名字的挂签。',
 '法警把两份委托放在灯下。早川冒用水野的印鉴，试图以继承人的名义销毁原件。',
 '冲印师隔着帘子说出当年的取件人。她不会忘记，榊原在她面前一张张剪掉了照片的边角。',
 '仓库的助理找回一张人事调令。让柴田兄弟在户籍上互不相识的，是同一家信托。',
 '放映员记得来借原片的那只手，手背上有白桐会的旧戒印。他保留了带签名的借据。',
 '两张车票指向同一名付款人。早川当年用信托的钱买下了两个身份。',
 '审前书记员翻出一张捐赠单。二十七年里，白桐会一直在资助替自己保管档案的基金。'
]
const whiteEnds=[
 '榊原以早川的姓名离境。审判结束后，白桐会的同案调查仍在继续。三位调查员把尚未找到的证人逐一记在信封上。',
 '庭警念出榊原修一。早川坐在旁听席上，下意识站了起来。关于白桐会妨碍取证的独立起诉书，连同十份证言一并送达。'
]


;
const priority=[[1, 2, 1, 2, 1, 2, 1, 2, 1, 2], [2, 2, 0, 0, 2, 0, 2, 2, 0, 2], [1, 1, 0, 0, 0, 1, 1, 1, 0, 1]]
// 每行一个实景上的交通点。边为调度权相邻关系。
const maps=[
 ['snow','木场 山寺 机厂 林村 西街 车站 铁桥 渔港 麦仓 锅炉房 货场',[[13,19],[37,21],[63,20],[87,18],[13,47],[34,48],[61,52],[84,53],[16,83],[52,83],[85,85]]],
 ['valley','磨坊 古寺 商街 东村 西镇 站台 稻田 水车 菜园 河埠 山庄',[[14,21],[37,20],[61,22],[87,19],[16,49],[43,47],[64,58],[87,47],[14,79],[42,80],[84,79]]],
 ['bay','山寺 农庄 煤矿 学校 老街 关楼 栈桥 船厂 渔村 茶园 灯塔',[[15,18],[38,20],[63,19],[86,19],[18,46],[42,39],[65,40],[86,41],[17,82],[49,84],[76,59]]]
].map(([pic,names,xy])=>({pic,names:names.split(' '),xy}))
// 地形、起点、对手、关键点、任务类型、所需数量、轮数、物资站、道路图
const levels=[
[
 [0,5,'37','47','hold',5,4,'28',0],
 [1,8,'23','02','work',3,5,'19',1],
 [0,2,'48A','89','chain',7,5,'65',2],
 [2,4,'37A','16A','ship',8,6,'59',3],
 [0,7,'018','09','time',2,6,'24',4],
 [1,0,'7A9','38A','work',4,6,'26',0],
 [0,9,'024','047','hold',8,7,'61',1],
 [0,4,'37A','13A','ship',11,7,'89',3],
 [0,3,'0489','048','chain',8,7,'25',2],
 [2,10,'0483','0385','time',3,8,'26',4]
],[
 [2,8,'23','56','ship',4,4,'14',3],
 [1,3,'48','08','chain',6,5,'25',2],
 [2,5,'8A3','38A','hold',6,5,'26',4],
 [2,7,'018','04','work',4,6,'69',0],
 [2,0,'73A','7A','time',2,6,'15',1],
 [1,9,'137','037','ship',9,6,'48',3],
 [2,6,'038','048','chain',8,7,'79',2],
 [1,4,'27A','23A','hold',8,7,'19',4],
 [2,3,'048A','089','work',5,7,'16',1],
 [2,1,'487A','487A','ship',17,8,'23',0]
],[
 [2,4,'37','27','chain',5,4,'58',1],
 [1,2,'89','48','ship',6,5,'16',4],
 [2,3,'089','049','hold',6,5,'62',0],
 [0,7,'048','08','time',2,6,'96',2],
 [2,8,'37A','13A','work',4,6,'95',3],
 [1,5,'37A','037','chain',7,6,'29',1],
 [0,0,'73A','37A','ship',10,7,'15',4],
 [1,7,'018','048','time',3,7,'39',2],
 [0,10,'0148','038','work',4,7,'29',0],
 [2,9,'0378','0378','chain',9,8,'16',3]
]]
const roads=[
 '01 12 23 04 15 26 37 45 56 67 48 59 6A 89 9A',
 '01 12 23 04 14 25 26 37 45 67 48 58 69 7A 89 9A',
 '01 23 04 15 16 27 37 45 56 67 48 59 69 7A 9A',
 '01 12 23 04 05 26 37 45 56 67 48 58 69 7A 9A',
 '01 12 23 04 15 25 36 37 45 67 48 59 69 7A 89 9A'
]
const ids=str=>[...str].map(n=>parseInt(n,16))
function config(f,i){
 const [map,start,opp,marks,mode,need,rounds,depots,r]=levels[f][i]
 const edges=roads[r].split(' ').map(ids),near=Array.from({length:11},()=>[])
 edges.forEach(([a,b])=>{near[a].push(b);near[b].push(a)})
 return {f,i,map,start,opp:ids(opp),marks:ids(marks),mode,need,rounds,depots:ids(depots),edges,near,...maps[map]}
}
const goals={
 hold:['控制','控制指定数量的据点，含关键点。'],
 work:['二级站','把我方据点升到二级，抵消一次争夺。'],
 chain:['连通','让全部关键点和足够多的我方据点连成一片。'],
 ship:['运送','每轮结算时，每个我方关键点运送一批，升级后仍为一批。'],
 time:['连守','连续若干轮同时守住所有关键点，失守即清零。']
}
function count(c,s){
 const v=s.v
 if(c.mode==='chain'){
  let group=new Set()
  if(v[c.marks[0]]>0)group.add(c.marks[0])
  for(const a of group)for(const j of c.near[a])if(v[j]>0)group.add(j)
  return c.marks.every(j=>group.has(j))?group.size:0
 }
 if(c.mode==='ship'||c.mode==='time')return s.progress
 return v.filter(x=>x>=(c.mode==='work'?2:1)).length
}
const owned=(c,s)=>c.marks.filter(j=>s.v[j]>0).length
const won=(c,s)=>owned(c,s)===c.marks.length&&count(c,s)>=c.need
const income=(c,s)=>((c.effect==="freeze"&&s.t===1)?0:2)+(c.effect==="aid"&&s.t===2?3:0)+c.depots.filter(j=>s.v[j]>0).length
const effectsByYear=[
 ['delay','supplies'],['escort','papers'],['freeze','aid'],['delay','radio'],['papers','aid'],
 ['freeze','escort'],['delay','radio'],['papers','escort'],['freeze','aid'],['delay','supplies']
]
const eventText={delay:'首轮少 1 行动，次轮补回',supplies:'开局物资 +2',escort:'末轮多 1 行动',papers:'首轮进驻多耗 1 物资，开局额外拨给 2',freeze:'首轮结束不发基础物资，开局预支 2',aid:'第 3 轮转入 3 物资',radio:'第 2 轮多 1 行动'}
function forecast(c,s){
 if(c.practice)return [s.t===1?6:4]
 if(c.opponents?.length){
  // 不替后来者作任何新决定。封存会继续锁定每轮的首次派遣。
  const points=new Set()
  for(const ghost of c.opponents){
   const orders=ghost.trace[s.t-1]
   points.add(orders.at(-1))
   if(!ghost.open&&s.t%2===0)points.add(orders[0])
  }
  return [...points].filter(j=>s.v[j]>=0)
 }
 // 每年第一位调查员面对的白桐会优先争夺与自己相邻的站点，预告发出后不改目标。
 const rank=s.v.map((v,j)=>[j,(c.near[j].some(k=>s.v[k]<0)?5:0)+(c.marks.includes(j)?4:0)+(v>0?3:0)+(c.depots.includes(j)?1:0)+((j*37+s.t*31+c.i*13+c.f*23)%59)/12])
 const num=1+Number(c.i>0&&s.t>=(c.i>=4?1:3))+Number(c.i>=6&&s.t%2===0)
 return rank.filter(([j])=>s.v[j]>=0).sort((a,b)=>b[1]-a[1]).slice(0,num).map(x=>x[0])
}
function fresh(c){
 const v=Array(11).fill(0)
 c.opp.forEach(n=>v[n]=-1)
 v[c.start]=2
 const s={v,t:1,trace:[],moves:[],met:null,ap:c.effect==="delay"?2:3,stock:6+(c.bonus||0),pos:c.start,progress:0,skill:true,shield:false,choice:null,done:false,news:'',threat:[]}
 s.threat=forecast(c,s)
 return s
}
function cost(c,s,j){
 if(s.v[j]>0)return s.v[j]===2?0:2
 const n=c.near[j].filter(k=>s.v[k]>0).length
 return n?Math.max(1,3-s.v[j]-n)+(s.t===1&&c.effect==="papers"?1:0):Infinity
}
// 每次派遣将驻守人移至目标点。二级站可不耗物资驻守，仍消耗行动。
function act(c,s,a){
 if(s.done)return false
 if(a==='end'){
  const contact=c.opponents?.find(g=>g.trace[s.t-1].at(-1)===s.pos)
  if(contact&&!s.met){s.met={h:contact.h,j:s.pos,t:s.t};s.stock+=2}
  s.trace.push([...s.moves,s.pos]);s.moves=[];let loss=[]
  for(const j of s.threat)if(!s.shield&&j!==s.pos){s.v[j]--;loss.push(c.names[j])}
  s.news=loss.length?'争夺降级 · '+loss.join('、'):'本轮没有损失'
  if(c.mode==='ship')s.progress+=owned(c,s)
  if(c.mode==='time')s.progress=owned(c,s)===c.marks.length?s.progress+1:0
  if(s.t===c.rounds){s.done=true;return true}
  s.shield=false;s.stock+=income(c,s);s.t++
  s.ap=((c.effect==='delay'||c.effect==='radio')&&s.t===2)||(c.effect==='escort'&&s.t===c.rounds)?4:3;s.threat=forecast(c,s)
  return true
 }
 if(a==='local'||a==='office'){
  if(s.choice!==null||s.t!==1+Math.floor(c.rounds/2))return false
  s.choice=a
  if(a==='local')s.ap+=2
  else{s.stock+=6;s.ap++}
  return true
 }
 if(a==='skill'&&s.skill&&c.f!==2){
  s.skill=false
  if(c.f===0){s.shield=true;s.stock+=2}
  else{s.stock+=6;s.ap++}
  return true
 }
 if(typeof a==='string'&&a.startsWith('@')){
  const j=Number(a.slice(1))
  if(!s.skill||c.f!==2||!(s.v[j]<=0))return false
  s.moves.push(j);s.skill=false;s.v[j]=1;s.pos=j;return true
 }
 if(s.ap<1)return false
 if(a==='sup'){s.stock+=3;s.ap--;return true}
 if(!Number.isInteger(a)||a<0||a>=11)return false
 const p=cost(c,s,a)
 if(p>s.stock||(s.pos===a&&s.v[a]===2))return false
 s.moves.push(a);s.stock-=p;s.ap--;s.v[a]=s.v[a]>0?2:1;s.pos=a
 return true
}


;
function wardrobe(f,i){return f===2&&i>=3?' changed':''}
function profileYear(f){return retired(f)?.i??prefs.games[f]?.i??Math.max(0,prefs.records[f].findLastIndex(Boolean))}
function doll(f,i=0){return '<span class="doll agent'+f+wardrobe(f,i)+'" role="img" aria-label="'+(f===3?'许静秋':routes[f].hero)+'"></span>'}
function walk(from,to){
 if(!from||from===to||matchMedia("(prefers-reduced-motion: reduce)").matches)return
 const el=document.querySelector('.player')
 if(!el)return
 const x=from.getBoundingClientRect(),y=to.getBoundingClientRect()
 const dx=x.left-y.left,dy=x.top-y.top
 if(!dx&&!dy)return
 el.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.5+'px,'+(dy*.5-17)+'px)',offset:.5},{transform:'translate(0,0)'}],{duration:360,easing:'ease-in-out'})
}
let lastFrame=0
function effects(t){
 requestAnimationFrame(effects)
 if(t-lastFrame<42)return
 lastFrame=t
 const canvas=document.getElementById('air')
 if(!canvas||document.hidden)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const g=canvas.getContext('2d')
 g.clearRect(0,0,w,h)
 const snow=canvas.dataset.m==='snow'
 for(let i=1;i<(snow?110:56);i++){
 const z=(i%5+2)/6,x=((i*137.51+t*.014*z)%w)+Math.sin(t/1000+i)*12
 const y=(i*283.7+(snow?t*.045:1e7-t*.012)*z)%h
 g.globalAlpha=(.53+.42*Math.sin(t/680+i))*z
 g.fillStyle=snow?'white':'#ffe38a'
 g.shadowBlur=6;g.shadowColor=g.fillStyle
 g.fillRect(x,y,3*z,3*z)
 }
}
requestAnimationFrame(effects)
// 原创短乐句，按战役变调
let audio,beat=0,musicTimer
function note(n,d=.4,v=.045,lag=0,kind='sine'){
 if(!audio||!prefs.sound)return
 const o=audio.createOscillator(),env=audio.createGain(),start=audio.currentTime+lag
 o.type=kind;o.frequency.value=440*2**((n-69)/12)
 o.connect(env).connect(audio.destination)
 env.gain.setValueAtTime(.00001,start)
 env.gain.exponentialRampToValueAtTime(v,start+.035)
 env.gain.exponentialRampToValueAtTime(.00001,start+d)
 o.start(start);o.stop(start+d+.05)
}
function music(){
 if(!prefs.sound)return
 if(!audio&&window.AudioContext)audio=new AudioContext()
 if(audio?.state==='suspended')audio.resume()
 if(!audio||musicTimer)return
 function tick(){
 if(document.hidden)return
 const b=beat++%64,key=[0,5,-2][typeof c!=='undefined'&&c?c.f:0]
 const root=[50,46,41,48,50,46,43,45][b>>3]+key
 if(b%4===0)note(root,3.5,.032)
 if(b%2===0)note(root+[12,19,24,19][b/2%4],2,.015,0,'triangle')
 const n=[69,72,74,0,77,76,72,69,67,69,65,0,62,0,64,65,69,72,74,77,81,0,79,77,76,72,69,0,67,0,0,0][b>>1]
 if(b%2===1&&n){note(n+key,2,.028);note(n+key,2,.009,.33)}
 }
 tick();musicTimer=setInterval(tick,390)
}


;
// 世界档案。只读取已完成的记录，进行中战局使用开局时的快照。
const role=f=>routes[f].hero
const accessible=i=>i===0||prefs.records.some(r=>r[i-1])
function links(f,i,records,exits={}){
 const echoes=[],opponents=[]
 for(let h=0;h<3;h++)if(h!==f){
 if(exits[h]?.i<=i)continue
 const r=records[h]
 let k=i
 while(k>=0&&!r[k])k--
 if(k<0)continue
 const rec=r[k],open=rec.choice==='local'
 echoes.push({h,k,open,pass:!open&&k===i&&priority[h][i]===f})
 if(k===i)opponents.push({h,open,trace:rec.trace,sites:rec.sites})
 }
 return {echoes,opponents}
}
function prepare(f,i,records,event,exits={}){
 const base=config(f,i),net=links(f,i,records,exits)
 const c={...base,...net,event,effect:effectsByYear[i][event]}
 if(net.opponents.length){
  // 各地同编号站共用一条运输线。记录末轮驻地和升级据点，只有玩家实际占过的站会变成封锁。
  const occupied=new Set()
  for(const ghost of net.opponents){
   const seats=[...new Set([ghost.trace.at(-1).at(-1),...ghost.sites])].filter(j=>j!==base.start)
   for(const j of seats.slice(0,ghost.open?1:3))occupied.add(j)
  }
  c.opp=[...occupied]
 }
 c.bonus=net.echoes.filter(e=>e.open||e.pass).length + (['supplies','papers','freeze'].includes(c.effect)?2:0)
 return c
}
function loadWorld(f,i){
 if(prefs.events[i]==null){prefs.events[i]=Math.random()<.5?0:1;persist()}
 return prepare(f,i,prefs.records,prefs.events[i],prefs.retired)
}
function report(c){
 const [title,text]=incidents[c.i][c.event]
 const intro=c.opponents.length?'你先前以 '+c.opponents.map(x=>role(x.h)).join('、')+' 名义下达的调度令仍然有效。每轮末次驻地会占用相同编号的运输线。与旧影同站结束一轮，就能找到一份白桐会证词，另得 2 物资。':'白桐会正利用旧军的运输特权转移七号卷。你是这一年首位抵达现场的人。'
 const echoes=c.echoes.map(e=>'<p><b>'+years[e.k]+' · '+role(e.h)+'</b>　'+scripts[e.h][e.k][e.open?7:8]+' <small>'+(e.open?'互证 · 物资 +1':e.pass?'封存 · 获通行便利，物资 +1':'封存 · 无增援')+'</small></p>').join('')
 return '<div class="report"><p><b>'+title+'</b>　'+text+' <small>'+eventText[c.effect]+'</small></p><p>'+intro+'</p>'+echoes+followerNote(c.f,c.i)+'</div>'
}
function statusOf(f,i){
 return prefs.games[f]?.i===i?'继续':prefs.records[f][i]?'已结案':accessible(i)?(prefs.records.some(r=>r[i])?'回响':'白桐会'):'未开放'
}
function coveredCase(action,f,i,locked=false){
 const label=years[i]+' 年 · '+role(f)+(locked?' · 未开放':' · 揭晓案件')
 return btn(action,'<span class="censor">？？？</span>','covered',locked,label)
}
function web(){
 if(!introduced())return home()
 const contacts=testimonyCount()
 const cells=years.map((y,i)=>'<div class="netrow"><b>'+y+'</b>'+routes.map((r,f)=>{
 const state=statusOf(f,i),done=prefs.records[f][i]
 if(retired(f)&&(!done||retired(f).i<=i)){
  const out=retired(f).i
  const label=i===out?'退场':i<out?'未调查':'附和'
  return btn(i>out?'follow-'+f+'-'+i:'farewell-'+f,'<span>'+label+'</span><small>'+role(f)+'</small>','inactive')
 }
 const action='inspect-'+f+'-'+i
 if(!done&&state!=='继续')return coveredCase(action,f,i,!accessible(i))
 return btn(action,'<span>'+scripts[f][i][0]+'</span><small>'+(state==='继续'?state:done.choice==='local'?'◆ 互证':'◇ 封存')+'</small>',done?'cleared':'current')
 }).join('')+'</div>').join('')
 show('world',titleBar('cast','战役选择')+'<section class="network"><div class="row"><h2>七号卷　·　关系网</h2><span>白桐会证词 '+contacts+' / 10　·　'+all()+' / 30</span></div><p class="tip">金边黑格可以点开或横向刮开。任一方结案即开放下一年三方。横向追查同年回响，纵向追查旧案。已结案可查阅后续及重玩。</p><div class="netrow"><span></span>'+routes.map((r,f)=>'<strong style="color:'+r.color+'">'+r.name+'</strong>').join('')+'</div>'+cells+(completeStory()?btn('final','世界线收束　·　总结局','gold'):'')+'</section>')
}
function inspect(f,i){
 if(prefs.games[f]?.i===i)return resume(f)
 const rec=prefs.records[f][i]
 if(!rec)return briefing(f,i)
 const line=scripts[f][i],open=rec.choice==='local',view=loadWorld(f,i)
 dialog(stamp(f)+'<h2>'+line[0]+'</h2><article>'+line[2]+'<h3>你的决定　·　'+line[open?4:5]+'</h3>'+line[open?7:8]+(rec.met?'<h3>交会证词</h3>'+witness[i]:'')+'<h3>现在重新进入</h3>'+report(view)+'</article><div class="row">'+btn('web','关系网')+(retired(f)?btn('farewell-'+f,'查看退场'):btn('new-'+f+'-'+i,'重玩本案','gold'))+'</div>',true)
}
function testimonyCount(){
 return years.filter((_,i)=>prefs.records.some(r=>r[i]?.met)).length
}
function traceView(){
 const entries=c.opponents.map(o=>{
 const old=config(o.h,c.i)
 return '<h3>'+role(o.h)+'　·　'+(o.open?'互证':'封存')+'</h3>'+o.trace.map((path,k)=>{
 const last=path.at(-1),first=path[0]
 return '<div class="oldOrder '+(s.t===k+1?'activeOrder':'')+'"><span>第 '+(k+1)+' 轮</span><span>'+old.names[last]+' → '+num(last+1)+' 线 · '+c.names[last]+'</span><small>'+(!o.open&&k%2&&first!==last?'另锁 '+c.names[first]:'')+'</small></div>'
 }).join('')
 }).join('')
 dialog('<div class="eyebrow">调度底稿　·　'+years[c.i]+'</div><h2>你签发的旧令</h2><article>左侧是当时的驻地，箭头后为本案共用该运输线的站点。轮末在此驻守可阻止降级，并触发交会证词。'+entries+'</article>'+btn('close','返回地图','gold'),true)
}


;
// [照片格，时间地点，标题，正文，画面类型]。史实卡和架空档分开排版。
const opening=[
 [0,'1937 年 12 月 13 日　南京','南京大屠杀','日军攻占南京。此后六周，侵华日军在南京及附近地区大规模屠杀平民和被俘的中国军人。南京大屠杀遇难者超过三十万人。','fact','据南京市政府、南京市地方志资料'],
 [6,'1937 — 1938　及战后','留下的记录','暴行发生时留下的记录、战后的调查和审判材料，今天仍保存在档案中。南京大屠杀档案已列入联合国教科文组织《世界记忆名录》。','fact','联合国教科文组织 · 南京大屠杀档案'],
 [2,'1945 年 8 月　北海道','一份被拒绝的提议','雅尔塔远东协议约定了苏联对日参战的条件。日本投降之际，苏方提议在北海道北部接受日军投降，美方拒绝。现实中，日本没有按此方案分治。','fact','据雅尔塔远东协议、8 月 22 日苏方电文'],
 [2,'民国三十四年　八月号外','四国议定海峡共管','本报特讯　美方改口，中、美、英、苏签订《海峡议定书》。苏方先赴北海道北部受降，年底接管全岛。美英主持南方重建，中国派员查验港口，追索旧军档案。','paper','从这一页起为架空历史'],
 [1,'民国三十四年　南京专电','七号卷下落不明','四方同意保留对个人追诉的权利。日本旧军秘密结社白桐会却在四处收购军邮簿与底片。港口传来消息，送进宫的那份南京暴行报告，还有一张回条。','paper','海峡议定书及本案均为虚构'],
 [1,'1945 年　南京 · 许静秋','先记我的名字','“你叫我画出救济站。我画了两遍。第一遍忘了一扇门。第二遍，想起了站在门外拍照的那个人。”','xu'],
 [0,'南京　致译员沈砚','把这封信送出去','“取信人只等两轮。西街留着我的存根，河埠有船接信。请你帮我接通四站，两头都得守住。”','xu']
]
const bridges=[
 [
 '车站催我交还证件。最后一班渡船刚靠岸，货单上写着水野家的遗物。运遗物的车厢从里面闩住了。',
 '夹层那张单子只有半边骑缝章。找了两年，旧站长才承认，另一半印在渡岛总簿的第十二页。',
 '我拿着压痕拓片去核对领件人。新政府公布的名册上，担保人的住址竟是母亲的旧居。',
 '我照着来电记下的号码打回去。苏方顾问办公室接了电话，叫我来函馆校对一份声明。',
 '沈砚追问的那两个字，在底稿上被整齐挖掉了。登记底稿去向的卡片，夹在小樽的退件通知里。',
 '哥哥的疤我认得。岸本的照片又是怎么落到他手里的？四年后，一张讣告把岸本本人引来了。',
 '水印出自室兰。纸厂的最后一批货随苏方专家装上了船。我赶到时，吊索已经绷紧了。',
 '值日簿圈出的那一天，岸本也在场。我去电台调他当年的录音，编辑递来的带子刚被剪开过。',
 '四年前我把剪接单寄回了家。母亲至死没有回信。今天，哥哥带着她收好的信封来找我。',
 '两张票，一张去横滨，一张往北。法庭派人来问哥哥上了哪条船。我把第十二页摊在膝上。'
 ],[
 '父亲死后第六天，我接起他办公室的电话。对方命我烧掉南京底片，取回宫中回条。我屏住气，他喊出了我的小名。',
 '蛋糕盒底垫着一张收据。我照地址找到乡间一家照相馆。老板看见我姓水野，放下了门帘。',
 '我把写着“东门”的纸袋给早川叔叔看。他说从没去过南京。可父亲的相册里，他就站在那扇门前。',
 '榊原的名字从履历里消失了。旧名下最后一笔支出，是一间横滨库房的预付租金。',
 '我照挂钩的顺序抄下化名。排在父亲后面的，居然是我自己。两年后，一封继承通知寄到了家。',
 '旧印能盖出同样的缺口，却解释不了是谁拍下回条的照片。返乡船的乘客名单上有人能回答。',
 '冲印师认得暗房里帮忙挂底片的人。他眉间有伤。报社的朋友说，刚在港口拍到了他。',
 '我把司机的照片寄给北方的柴田彻。四年后，一只底片罐交到我手上，寄件人也姓柴田。',
 '墙角那行小字放大后，读出的是照相馆的寄存号。我在银行守了五年，终于等到开柜通知。',
 '画纸上有父亲的日期，底片边上还有一个倒影。开庭前，有人想让我把它裁掉。'
 ],[
 '我带着一本读旧了的《三民主义》来横滨。战胜国总能替百姓讨回公道吧？查验名单上，给我写信的人只占了四个字，“无名女子”。',
 '我把许静秋的名字写进正本。英方同事用航运证替我换来一张旁听票。能坐进翻译席，我就能让她的话原样留下吗？',
 '两年前，我照实译出榊原的姓。卷子转了三趟，又回到我手里。码头工人却凑了路费，把证人送来了。我开始借他们的书读。',
 '我辞了旧职，跟工人一起校了半年的口供，开始相信共产主义。领到新印时，我以为苏联老大哥会替我们把案子办到底。',
 '那段被添上的指认一直硌着我。可和会连中国的座位都没留。没有盟友，谁能帮我把即将退回宫里的文件留下？',
 '呈递、退回，两个编号之间空了三天。我托苏方朋友找人，等了四年。前侍从终于肯见我，却指定只来一个中国译员。',
 '我把裱纸的秘密只告诉过那位苏方朋友。撤走前他交给我一只封套，说原件归还，两清了。我竟然真的在收条上签了字。',
 '那张新纸的调拨单上，有我老朋友的签名。我把“老大哥”三个字从日记里划掉。苏方背叛了我的信任，我信的东西也得跟着丢吗？',
 '读《反对本本主义》时，我在“没有调查，没有发言权”旁边写下许静秋的名字。有人催我先替她表个态。我买了去函馆的票。',
 '我现在坚定地支持毛泽东思想。对我这个译员，实事求是就从这一页做起。哪怕只差一个代词，我也得把话筒交还给她。'
 ]]
const shots=[[3,6,4,1,2,6,3,7,4,8],[4,5,1,2,6,2,5,5,1,8],[1,6,2,6,1,2,4,7,3,8]]
const headlines=['海峡两岸分区接管','南北票据仍通兑','北方宣布建政','旧军人再聚　港口易席','南日本成立　盟军留驻','探亲船试航','三张时刻表困住一条船','两岸广播交锋','联络船停航','横滨将开特别法庭']
function chapterReel(f,i,prior){
 const year=years[i],line=scripts[f][i],log=chronicle[i]
 const past=prior??prefs.records[f][i-1]?.choice
 return [[shots[f][i],year+' 年　海峡版 · '+routes[f].name,headlines[i],log[2],'paper','架空世界档案',log[1]],
 [shots[f][i],year+'　'+line[1]+' · '+role(f),line[0],bridges[f][i],'role',past?'此前决定　'+scripts[f][i-1][past==='local'?4:5]:'七号卷　/　'+num(i+1),f]]
}
const relay=[
 [4,'回到八月十五日　青森 · 水野澪','死人的电话',prologue.slice(1,4).join(''),'role','父亲办公室里传来的口令',1],
 [3,'函馆　柴田彻','空车有客',prologue[6],'role','同一天下午　北行列车',0],
 [1,'数周后　横滨 · 沈砚','第三条线','许静秋的草图随船到了。沈砚把它覆在照片上。院墙还在，东门却少了一半。谁裁掉了那一半？','role','三人各握着一条线索。你先跟谁走？',2]
]

;
// 预览与正式结算共用同一个规则入口。只推进副本，绝不写入存档或旧令。
function projection(c,s){
 const next=JSON.parse(JSON.stringify(s))
 if(!next.done)act(c,next,'end')
 const changes=c.names.flatMap((name,j)=>{
  if(s.v[j]===next.v[j])return []
  return [name+['','转归对手','失守','降为一级'][s.v[j]+1]]
 })
 return {next,changes}
}
function gaps(c,state){
 const missing=c.marks.filter(j=>state.v[j]<=0).map(j=>c.names[j])
 const amount=count(c,state),left=c.need-amount
 const reasons=[]
 if(missing.length)reasons.push('缺 ★ '+missing.join('、'))
 if(c.mode==='chain'&&!amount){
  if(!missing.length)reasons.push('关键点之间尚未连通')
 }else if(left>0){
  const units={hold:'处据点',work:'座二级站',ship:'批运输',time:'轮连守',chain:'座相连的站'}
  reasons.push('还差 '+left+' '+units[c.mode])
 }
 return reasons.join('，')
}
function outcomeBox(view){
 const {next,changes}=view
 const pass=won(c,next),last=next.done
 const title=last?(pass?'现在结算会胜利':'现在结算会失败'):'若现在结束本轮'
 const reason=gaps(c,next)
 let detail=reason|| (last?'两项均达成':'已达标，还要守到第 '+c.rounds+' 轮')
 if(!last&&c.mode==='ship')detail='本轮运出 '+(next.progress-s.progress)+' 批。'+detail
 if(!last&&c.mode==='time')detail='连守 '+next.progress+' 轮。'+detail
 return '<section class="danger '+(pass?'good':last?'bad':'')+'" aria-live="polite"><b>'+title+'</b><div>'+detail+'</div><small>'+(changes.join('、')||'本轮没有站点降级')+'</small></section>'
}
function explainOutcome(){
 const {next,changes}=projection(c,s)
 const pass=won(c,next)
 const details=c.marks.map(j=>'<div class="row"><span>★ '+c.names[j]+'</span><strong class="'+(next.v[j]>0?'yes':'no')+'">'+(next.v[j]>0?'✓ 守住':'× 未守住')+'</strong></div>').join('')
 const labels={hold:'我方据点',work:'我方二级站',chain:'与全部关键点连成一片的站',ship:'累计运出批次',time:'连续守住全部关键点的轮数'}
 dialog('<div class="eyebrow">第 '+s.t+' / '+c.rounds+' 轮　·　结算预演</div><h2>'+(next.done?(pass?'现在结算会胜利':'现在结算会失败'):'第 '+c.rounds+' 轮结束时判胜负')+'</h2><article><h3>先处理争夺</h3>'+(changes.length?changes.join('，')+'。':'本轮没有据点降级。')+'人物停在'+c.names[s.pos]+'，可保住这一站。有红色叹号的站会降一级，一级降为中立就失守。<h3>再检查两项要求</h3>'+details+'<div class="row"><span>'+labels[c.mode]+'</span><strong class="'+(count(c,next)>=c.need?'yes':'no')+'">'+count(c,next)+' / '+c.need+'</strong></div><p>'+goals[c.mode][1]+'</p><b>'+(gaps(c,next)||'两项均达成')+'</b>。'+(next.done?'终局两项都满足才算胜利。':'还有 '+(c.rounds-s.t)+' 轮，提前达标也要守到最后。')+'</article>'+btn('close','返回地图','gold'))
}

// 序章只使用学堂及相邻的一段线路。读取、写入正式战局均由游戏主流程负责。
const lessonSteps=[
 [4,'先点左边的 ★ 西街','“信在我手上。先去西街，给救济站留一份存根。”','再点一次西街，或点「进驻」。花 1 行动和 2 物资，把中立站变成我方一级站。'],
 [6,'从学堂向右，点石桥','不必从小人脚下出发。任一青色站都能向相邻站扩张。去石桥，才能到河埠。','点「进驻」。红叹号的地方会失守，我留在桥上就能保住它。'],
 ['sup','点「筹集物资」','石桥上的绿勾表示有人驻守。物资用完了，用最后 1 行动换 3 物资。筹集不会移动人物。'],
 ['end','点「结束本轮」','你已经控制 3 站。河埠还在对手手里，但本轮不会判负。下一轮恢复 3 行动，再补 2 物资。'],
 [7,'点右边的 ★ 河埠','现在是最后一轮。取信人到了。先拿下河埠，再看西街的红叹号。','点「接管」。红色站归对手，占领要花 3 物资。留意接管后的胜负预判。'],
 [4,'先别结算，点 ★ 西街','虽然现在是 4/4，但西街只有一级，结算时会变中立。丢一颗星就会输。','点「升级」。花 2 物资把西街升为二级。就算我离开，它也能承受一次降级。'],
 [5,'点学堂，试着离开西街','两项都满足了。把我调回学堂，看看西街没有人守时会怎样。','点「驻守」。到二级站只用 1 行动，不花物资。'],
 ['end','点「送出信件」','西街会从二级降到一级，仍归你。两颗星都在，四站也够了，所以这一轮能赢。']
]
function beginLesson(progress){
 metrics.event('lesson')
 const base=config(0,0)
 c={...base,practice:true,rounds:2,need:4,pic:"nanjing",names:base.names.map((n,i)=>({5:"学堂",6:"石桥",7:"河埠"}[i]||n)),xy:base.xy.map((p,i)=>({4:[13,56],5:[37,50],6:[62,55],7:[86,47]}[i]||p)),bonus:-2,opp:[7],opponents:[],depots:[],
    edges:base.edges.filter(edge=>edge.every(j=>j>=4&&j<=7))}
 c.near=c.near.map((list,j)=>j<4||j>7?[]:list.filter(k=>k>=4&&k<=7))
 s=progress?.s||fresh(c)
 historyStack=progress?.historyStack||[]
 saveBoard();enter()
}
function lessonPanel(){
 const step=lessonIndex(),target=lessonSteps[step][0]
 const action=target==='sup'?btn('sup','筹集物资　+3','gold'):target==='end'?btn('end',s.t===2?'送出信件':'结束本轮','gold'):''
 return '<aside>'+lessonTip()+'<section id="dispatch">'+dispatchBox()+'</section>'+action+
 '<div class="delivery">★ 西街 '+(s.v[4]>0?'✓':'—')+'　★ 河埠 '+(s.v[7]>0?'✓':'—')+'　沿线 '+count(c,s)+' / 4</div>'+(step>=5?outcomeBox(projection(c,s)):'')+'</aside>'
}
function lessonIndex(){return (s.t-1)*4+historyStack.length}
function lessonTip(){
 const k=lessonIndex(),[target,title,body,confirm]=lessonSteps[k]
 const picked=target===selected
 return '<div class="coach" aria-live="polite"><div class="coachTitle"><b>'+num(k+1)+' / 08</b><strong>'+(picked?'确认派遣到'+c.names[target]:title)+'</strong></div><p>'+(picked?confirm:body)+'</p></div>'
}
function highlightStep(){
 const target=lessonSteps[lessonIndex()][0]
 const action=typeof target==='number'?'site-'+target:target
 for(const el of app.querySelectorAll('button[data-a]')){
  const id=el.dataset.a
  if(id.startsWith('site-')||['send','sup','end'].includes(id)){
   el.disabled=id!==action&&id!=='send'
   el.classList.toggle('focusStep',!el.disabled&&(selected===null||id==='send'))
  }
 }
}
function finishLesson(){
 const pass=won(c,s)
 if(!pass)return beginLesson()
 metrics.event('taught');prefs.introDone=true;delete prefs.training;persist()
 show('result','<div class="message">'+endingPortrait(3)+'<h2>信已送出</h2><article>西街的存根还在。河埠最后一班船离岸前，取信人接过了草图。<br>落款只有三个字。<br><b>许静秋</b></article>'+btn('relay','追踪这封信','gold')+'</div>')
}

;
// 报面采用右起竖排。另列简体读报稿，避免玩家在小屏幕上辨认铅字。
const editions=[
 ['四國議定海峽共管','美方改議 北海道分區受降','中國派員查驗港口','四國代表昨就海峽議案取得協議。美國方面改變初議，許蘇方先赴北海道北部受降。年底以前，全島行政悉由蘇方接管。美英兩國主持南方重建。我國代表即日啟程，查驗各埠舊軍檔案。','青森港候渡之客輪'],
 ['七號卷下落不明','舊軍郵件流入市面','南京證人重繪院牆','四方議定保留個人追訴權，詎日軍南京暴行報告去向迄未查明。近有以歸國援助為名者，沿海收買軍郵簿及攝影底片，疑與白桐會有關。據港務人員透露，宮中曾有收件回條一紙。','南京來函及所附草圖'],
 ['海峽兩岸分區接管','津輕航路設聯合查驗所','軍郵轉運單須留底','四國追加海峽議定書，蘇方赴北海道受降，美英主持南方重建。中方代表參與港口及遣返事宜。軍郵物件今後過海，悉須另填轉運單一式三份，存根留局備查。'],
 ['南北票據仍可通兌','北方工人委員會主張共和','兩岸煤價相差三倍','南方保留議會，北方議決籌組工人委員會。兩地通用票據仍照舊例兌付。惟煤價懸殊，沿岸商船多改赴北港裝煤。中國代表團經英美銀行交涉，已取得跨區查驗舊軍文書之權。'],
 ['北方宣告建政','共管會議再陷僵局','港務分會照常辦公','北方在蘇聯支持下成立人民共和政府，工廠收歸公有，糧煤實行配給。南方各埠則招徠英美資本。共管會連日開議，因各方互持異議，迄無結果，僅港務分會仍照常辦公。'],
 ['舊軍人再聚','宮中密訊牽出白桐會','中國港務席位移交','年中以來，裕仁暗中鼓動舊軍人重組聯絡網。白桐會乘軍需採購之際收回沿岸倉庫多所。中國港務席位移交北京，臺北保留通信窗口。北京與蘇方雖已結盟，仍堅持獨立簽章。'],
 ['南日本政府成立','托管告終 盟軍仍駐','戰犯罪責仍可追訴','英美扶植南日本政府，防務仍操於盟軍之手，裕仁居傀儡之位。北方拒絕承認南方代表全日本。海峽議定書所載追訴條款繼續有效，惟兩方須同時交卷，始得設庭審判。'],
 ['探親航線試航','南北失散家屬將可通信','日蘇會談引起疑慮','北方憂莫斯科逕與南方議事。南方昨宣佈試開探親船，凡持舊戶籍者均可登記。北京仍維持同盟合作。戰後散失姓名及變更籍貫之疑件，交由各港譯員核辦。'],
 ['三張時刻表困住渡船','蘇方撤回在華專家','中方另組技術人員','南方港工罷工未息，北方各廠仰給蘇方訂貨。北京另組技術人員，不再接受蘇方代簽。三方各頒渡船時刻表，船長無所適從。昨晚最後一班聯絡船仍未離港。'],
 ['海峽電臺隔空交鋒','中國拒絕統一調度','北方播送失蹤姓名','中蘇兩黨論戰日烈。中國代表團指蘇方奉行修正主義，轉與地方工會直接接洽。南方為通車舉行慶典之際，北方電臺仍逐日播送一批戰時失蹤者之姓名。'],
 ['聯絡船停航','兩家保險行同日撤保','銀行限期清理寄存物','邊境局勢日緊，蘇方要求北方暫停與中國直接往來。英美保險商提高費率，沿海多處銀行限期清理無主寄存物。據悉白桐會已派員領取舊件，各方正緊急交涉。'],
 ['橫濱將設特別法庭','南方議會中止天皇職權','三方同意交換原卷','北京與南方交涉邦交事宜，邀北方港口派技術觀察員列席。各方暫置主權爭議，協議交換檔案，批准橫濱特別法庭獨立行使管轄權。南方議會昨議決中止天皇職權。']
]
const plateTitles=['南京救濟站舊址','收發室所存來件','停泊海峽之渡輪','北方鐵路貨運站','港務處電話機','暗房晾曬中之底片','檔案庫中之舊簿','電臺所用錄音機','特別法庭內景']
function newspaper(frame,photo){
 const [shot,date,title,body,,ref,extra]=frame
 const year=years.indexOf(parseInt(date))
 const k=year<0?(shot===2?0:1):year+2
 const [head,sub,side,lead,caption]=editions[k]
 const stamp=(year<0?'民國三十四年八月':String(years[year]).replace(/\d/g,x=>'〇一二三四五六七八九'[x])+'年')
 const brief=([
 '本報訊　各地運抵港口之軍郵物件，凡簿冊殘缺或有塗改者，須註明原收件人及發遞日期。未經核驗，不得自行移交。各埠舊有存根仍請妥為保存，以備日後查考。',
 '本報訊　各埠查驗處接獲失散家屬來函多起。姓名相同而籍貫不詳者，須附舊日住址以便核對。家屬如持有戰時照片及通信，請先寄副本，切勿將原件夾寄郵中。',
 '本報訊　沿海各銀行昨接保管人來函，詢問舊日提單可否代領寄存物。據答稱，凡寄件人姓名與簿載不符者，應由原受理處另出證明。已向法院聲請保全者概不退件。'
 ])[k%3]
 const market=['郵件查驗','失散家書','寄存物件']
 const paper='<div class="sheet"><div class="ink" lang="zh-Hant" aria-hidden="true">'+
 '<div class="folio"><span>第一版　　要聞</span><span>'+stamp+'　印行</span><span>本埠發行　　海峽版</span></div>'+
 '<div class="lead"><div class="logo">海峽日報</div><div class="banner">'+head+'</div><div class="deck">'+sub+'</div><div class="columns">【本報專電】'+lead+'</div></div>'+
 '<div class="pressPhoto">'+photo+'<div>▲　'+(caption||plateTitles[shot])+'</div></div>'+
 '<div class="wire"><strong>'+market[k%3]+'</strong><div class="columns">'+brief+'</div><strong>沿岸通訊</strong><div class="columns">函館電　昨夜海上霧重，兩岸輪渡一度停開。港務處今晨通知各站，待渡旅客可持原票改乘午後各班。隨船郵袋已另派專人照管，俟霧散後即行轉運。</div></div>'+
 '<div class="footwire"><div>啟事</div><span>本報徵集海峽兩岸舊日郵件及軍郵簿冊，知其下落者請函告本報編輯部。來函請註明回郵地址，姓名未經本人允許概不刊載。</span></div>'+
 '<div class="imprint">海　峽　日　報　社　　發　行　　　◆　　　印　刷　所　　港　町　二　丁　目</div></div></div>'
 return paper+'<section class="transcript"><div class="issue">'+date+'</div><h2>'+title+'</h2><p>'+body+'</p><div class="byline">'+ref+'</div>'+(extra?'<div class="real"><strong>同期史实</strong><p>'+extra+'</p></div>':'')+'</section>'
}

;
const retired=f=>prefs.retired?.[f]
const completeStory=()=>routes.every((_,f)=>retired(f)||total(f)===10)
const setbacks=[
 ['空车被挂上返程列车。柴田赶到时，车厢里只剩骨灰盒的压痕。','渡岛的炉灰里浮出一小片纸角。第十二页的签字只剩半个姓。','给兄长的回电被退了回来。担保人名单已经换过。','苏方的声明先见了报。那两个被删掉的字，沈砚只在底稿上见过。','取件人抢先搬走木箱。岸本的照片从卡片上被撕了下来。','岸本被当成冒名者带走。问讯室里，他的茶还没凉。','档案箱被吊上船。柴田只抄下了两张封条的编号。','拼接过的录音已经播出。沈砚的抗议信在第二天才到。','两张票都检了。柴田在站台上等到末班车，也没能等到兄长。','证人名单封卷时，柴田还在候车室。第十二页只能交由书记员代读。'],
 ['线路被剪断。水野没能让第三个人听见那声小名。','照相馆提前关门，橱窗里只剩几张褪色的样片。','早川的担保书盖了章。水野被调离人事档案室。','库房清空后，墙上只剩钉眼。承租人的档案也被借走了。','印章随遗产交还信托。水野再也不能当众比对那个缺口。','船靠码头时，冲印师已被专车接走。','人事卡换了照片。司机从信托的名单上消失了。','十秒钟被剪掉了。放映员交回一个空铁盒。','银行提前清柜。水野只领回一张发黄的全家福。','胶片进了密庭。公开席上的人只能看到一面白墙。'],
 ['查验时间到了。沈砚手里还有那封信，日本方面却已在残片背面盖了核准章。','证人赶上了车。笔录里留下的最后四个字是“自行遗失”。','两份译稿随不同的船离港。许静秋不知道该向谁要求更正。','联名稿发出去了。许静秋根本没有说过的那句话，第二天登在了报上。','退件车开走了。沈砚抄下两个编号，没能拦住原卷。','侍从离开了餐馆。服务生把菜单上的铅笔线擦掉了。','原件归还的收条已寄出。新纸上的空白再也无法向对方当面追问。','那份假口供上了广播。许静秋的更正只在深夜播了一次。','装裱师收回了纸。沈砚没有替许静秋作出保证。','译员席换了人。沈砚写在页边的勘误没能在休庭前送进去。']
]
const departures=['柴田把查到的车号交给接班人，交还铁路局的钥匙。','水野交出底片保管簿，回到港口修理渡船。','沈砚把译稿和异议装进同一只信封，辞去代表团译员。']
const assent=['铁路局按共同签定的班次发车，不再替任何一方抢占车厢。','港务局只按共同清单放行，不再单独扣船或优先配给舱位。','联络处照录各方已核定的口供，不再另发调度令。']
function endingPortrait(f,i=9){return '<div class="endingFace">'+pic(f,'',i)+'</div>'}
function setback(f,i){
 ;[62,60,57].forEach((v,j)=>note(v,1.2,.06,j*.14))
 show('result','<div class="message">'+endingPortrait(f,i)+'<div class="eyebrow">'+years[i]+' · '+role(f)+'</div><h2>'+scripts[f][i][0]+'　·　失利</h2><article>'+setbacks[f][i]+'</article><p>'+gaps(c,s)+'。</p><div class="row">'+btn('stepDown','结束这条线')+btn('deploy','重玩本关','gold')+'</div></div>')
}
function confirmRetire(){
 confirmAction('让'+role(c.f)+'退场？','本次战役里，这条线将结束，无法继续操作。此前结案记录保留。从本年起，代表团只附和其他各方，不再派人争夺或提供增援。未完成的关卡不计胜利。','retire')
}
function retire(){
 if(!c||c.practice||!s.done||won(c,s))return
 const {f,i}=c
 prefs.retired??={}
 prefs.retired[f]={i}
 prefs.games[f]=null;prefs.last=prefs.games.findIndex(Boolean)
 metrics.event('retire',f,i);persist();farewell(f)
}
// 终章按页阅读，没有自动翻页。人物与档案照片均保持静止。
let album
const plate=n=>'<div class="still"><div style="background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></div></div>'
const portraitPage=(f,i)=>'<div class="archivePortrait">'+pic(f,'',i)+'</div>'
function retirementPages(f,i){
 return [
  [years[i]+'　·　'+role(f),'失利　'+scripts[f][i][0],setbacks[f][i],plate(shots[f][i])],
  [years[i]+'　·　退场',role(f),departures[f]+assent[f],portraitPage(f,i)]
 ]
}
function personPage(f,n){
 const left=retired(f)
 if(left)return retirementPages(f,left.i)[1]
 return ['人物尾声　·　互证 '+n+' / 10',role(f),epilogues[f][+(n>=6)],portraitPage(f,9)]
}
function trialPages(){
 const photo=(cls,alt)=>'<figure><div class="recordPhoto '+cls+'" role="img" aria-label="'+alt+'"></div><figcaption>架空结局 · AI 生成画面，非历史照片</figcaption></figure>'
 const pages=[['世界线收束　·　总结局','三份移交书','北方铁路局交出了转运簿，南方港务局送来底片，中国代表团带来了南京幸存者核过的证词。三份移交书上的落款各不相同，卷号却是同一个。',plate(1)]]
 const dropped=routes.every((_,f)=>retired(f))
 if(dropped)pages.push(['横滨　·　书记处','三张空椅子','三位调查员都已退场。幸存者与档案员根据各地留存的登记和副本，重新找齐了原件。',plate(6)])
 else if(routes.some((_,f)=>retired(f)))pages.push(['横滨　·　书记处','移交','调查员退场后，留存的卷宗随联合清单移交档案馆。其余核验由法庭书记处依职权完成。',plate(1)])
 pages.push(
  ['一九七二年冬','横滨特别法庭',closing[0],plate(8)],
  ['证物　·　七号卷','三件原件',closing[1],plate(5)],
  ['证物　·　宫中回条','翻到背面',closing[2],plate(6)],
  ['横滨特别法庭','宣判',closing[3],photo('ruling','架空画面，裕仁听到判决时攥紧纸张')],
  ['一九七三年春','六时公报',closing[4]+closing[5],photo('notice','架空画面，判决执行前的远景')]
 )
 const n=testimonyCount()
 pages.push(['白桐会　·　交会证词 '+n+' / 10',n===10?'送达':'离境',whiteEnds[+(n===10)],plate(n===10?8:2)])
 pages.push(['南京　·　点名',closing[7],closing[6],portraitPage(3,9)])
 return pages
}
function archivePhoto(cls,alt){
 return '<figure><div class="recordPhoto '+cls+'" role="img" aria-label="'+alt+'"></div><figcaption>'+alt+'<br>侵华日军南京大屠杀遇难同胞纪念馆资料</figcaption></figure>'
}
// 只有共同终章衔接真实历史。单线尾声和单线退场在自己的最后一页返回。
function openFinale(pages){
 metrics.event('ending');if(all()<30)metrics.event('branch')
 const storyLength=pages.length
 pages.push(
  ['军国末日','全剧终',premise,''],
  ['1937 · 12 · 13','悼念南京大屠杀死难者',dedication[0]+'<br><br>'+dedication[1]],
  ['历史影像　·　一九三七年','南京陷落',dedication[2],'<figure class="archiveFilm"><video controls playsinline muted webkit-playsinline x5-playsinline preload="auto" aria-label="战时纪录片中的日军入城镜头" src="'+(document.documentElement.dataset.film||'assets/nanking.mp4')+'"></video><figcaption>美国陆军《The Battle of China》<br>1944 年战时纪录片 · 南京段无声节选</figcaption></figure>'],
  ['历史照片　·　南京安全区','金陵大学难民收容所','日军占领南京后，许多失去家园的市民在金陵大学避难。照片里，楼前的空地上聚着一群人。',archivePhoto('jinling','金陵大学难民收容所')],
  ['历史照片　·　南京安全区','校舍里的避难所','战火中，南京的一些学校临时改作难民收容所。约翰·马吉用十六毫米摄影机记录了难民的处境和日军暴行留下的伤害。<br><a class="archiveLink" target="_blank" rel="noopener noreferrer" href="'+sources[7][1]+'">央视网 · 马吉实拍影像 ↗</a><small>需联网，含受伤画面</small>',archivePhoto('shelter','南京一处小学难民收容所')],
  ['历史记录','不能抹去的事实',dedication[3]],
  ['1937 · 12 · 13','铭记',dedication[4]+'<br><br>'+dedication[5]]
 )
 openAlbum(pages,'home','返回标题',storyLength)
}
function openAlbum(pages,exit,label,storyLength=Infinity){
 album={pages,storyLength,index:0,exit,label}
 albumPage(0)
}
function albumPage(delta){
 const a=album
 a.index=Math.max(0,a.index+delta)
 if(a.index===a.pages.length){album=null;return handle(a.exit)}
 const [date,title,text,visual]=a.pages[a.index]
 const memory=a.index>a.storyLength
 const portrait=visual?.includes('archivePortrait')
 const individual=portrait&&date!=='南京　·　点名'
 const top=memory?'架空故事已结束　/　史实与悼念':individual?'军国末日　/　个人结局':'军国末日　/　架空结局'
 const header='<div class="albumTop"><span>'+top+'</span>'+btn('web','案件关系网','text')+'</div>'
 const content='<article class="albumLeaf '+(portrait?'illustrated person':visual?'illustrated':'plain')+'">'+(visual||'')+'<section><div class="issue">'+date+'</div><h2>'+title+'</h2><p>'+text+'</p>'+(a.index===a.storyLength?'<div class="authorLine">作者　朱振博</div>':'')+(memory?btn('references','史料与出处','text'):'')+'</section></article>'
 const last=a.index===a.pages.length-1
 const bar='<div class="albumBar">'+btn('priorPage','上一页','',!a.index)+'<span>'+num(a.index+1)+' / '+num(a.pages.length)+(last?'<small>'+a.label+'</small>':'')+'</span>'+btn('nextPage','下一页 '+icon('next'),'gold')+'</div>'
 show('album'+(memory?' tribute':''),header+content+bar)
 // 预解码后续插图，避免快速翻页时只看到文字。只保留临近的两页。
 a.preload=[]
 for(const page of a.pages.slice(a.index+1,a.index+3)){
  if(!page[3]||page[3].includes('<video'))continue
  const probe=document.createElement('div')
  probe.hidden=true
  probe.innerHTML=page[3]
  app.append(probe)
  const layer=probe.querySelector('.still>div,.recordPhoto,.pic')
  const url=layer&&getComputedStyle(layer).backgroundImage.match(/^url\("(.+)"\)$/)
  probe.remove()
  if(!url)continue
  const img=new Image()
  img.src=url[1]
  a.preload.push(img)
  img.decode?.().catch(()=>{})
 }
}
function sourceDialog(){
 dialog('<h2>史料与出处</h2><article>'+sources.map(([name,url])=>'<p><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'</a></p>').join('')+'</article>'+btn('close','返回','gold'))
}
function ending(f){
 const n=prefs.records[f].filter(x=>x?.choice==='local').length
 const page=personPage(f,n)
 if(completeStory())return openFinale([page,...trialPages()])
 openAlbum([page],'cast','换一位调查员')
}
function farewell(f){
 const pages=retirementPages(f,retired(f).i)
 if(completeStory())return openFinale([...pages,...trialPages()])
 openAlbum(pages,'cast','换一位调查员')
}
function finale(){
 if(!completeStory())return web()
 openFinale(trialPages())
}

function followerNote(f,i){
 return routes.flatMap((_,h)=>h!==f&&retired(h)?.i<=i?[role(h)+'已退场。'+assent[h]]:[]).join(' ')
}
// 以下为现实历史与创作声明，独立于所有虚构案卷和玩家选择。
const dedication=[
 '谨以此作，悼念南京大屠杀中惨遭侵华日军杀害的三十多万同胞。',
 '他们中，有些人的名字刻在遇难者名单墙上。还有许多人，至今没能找回姓名。我们同样怀念他们。',
 '一九三七年十二月十三日，日军攻占南京。此后六周，侵华日军在南京及周边地区大规模屠杀平民和被俘的中国军人。幸存者的证言、当年的档案和战后的审判记录，留下了这场暴行的确凿证据。',
 '日本政府在公开答复中称之为“南京事件”，承认日军杀害非战斗人员、抢掠等事实不容否认，却未认定具体遇难人数。时至今日，日本仍有右翼势力公然否认南京大屠杀。日本部分历史教科书删去了“南京大屠杀”的表述。',
 '我们严厉谴责任何否认南京大屠杀、淡化侵略罪责、企图将这段历史从教科书和公共记忆中抹去的行为。我们要求日本政府正视侵略历史，承担历史责任，将侵华日军犯下的罪行如实告诉下一代。',
 '愿死难同胞安息。愿后人永远记得。'
]
const sources=[
 ['南京市政府 · 南京大屠杀史实','https://www.nanjing.gov.cn/zgnjsjb/jrtt/202612/t20261208_6058360.html'],
 ['联合国教科文组织 · 南京大屠杀档案','https://www.unesco.org/en/memory-world/documents-nanjing-massacre'],
 ['日本外务省 · 历史问题问答第六问','https://www.mofa.go.jp/mofaj/area/taisen/qa/index.html'],
 ['新华社 · 专访笠原十九司（2026 年 12 月 12 日）','https://www.news.cn/20261212/59d3f1e54fcc4cbbb0181b17b6eb442e/c.html'],
 ['美国陆军 · The Battle of China（1944），26:50.8 至 27:04.3','https://commons.wikimedia.org/wiki/File:Why_We_Fight_6,_The_Battle_of_China.ogv'],
 ['历史照片 · 金陵大学难民收容所','https://commons.wikimedia.org/wiki/File:Refugee_Shelter_at_Jinling_University.jpg'],
 ['历史照片 · 南京小学难民收容所','https://commons.wikimedia.org/wiki/File:Nanjing_Shanshan_Road_Elementary_School_Refugee_Shelter.jpg'],
 ['央视网 · 马吉拍摄的真实影像（含受伤画面）','https://tv.cctv.com/2014/12/13/VIDE1418401449759133.shtml'],
 ['耶鲁大学 · 马吉胶片收藏记录','https://news.yale.edu/2016/01/22/donated-film-reels-contain-footage-nanking-massacre']
]
function followYear(f,i){
 const entries=routes.flatMap((r,h)=>{
  if(h===f||retired(h)?.i<=i)return []
  const rec=prefs.records[h][i]
  return rec?['<p>'+r.hero+'　'+scripts[h][i][rec.choice==='local'?4:5]+'</p>']:[]
 })
 dialog(stamp(f)+'<h2>'+years[i]+'　附和</h2><article>'+assent[f]+(entries.length?'<h3>随卷会签</h3>'+entries.join(''):'<p>尚无其他调查员的决定，档案暂存。</p>')+'</article>'+btn('close','回到关系网','gold'))
}


;
let reel
function playReel(frames,next,label){
 reel={frames,next,label,index:0,paused:false}
 drawFrame()
}
function drawFrame(){
 const {frames,index,paused,label}=reel
 const [shot,date,title,body,type,ref,extra]=frames[index]
 const paper=type==='paper',fact=type==='fact',last=index===frames.length-1
 const photo='<div class="still"><div style="background-position:'+((shot%3)*50)+'% '+(50*Math.floor(shot/3))+'%"></div></div>'
 const visual=type==='xu'?'<div class="letter"></div>':type==='role'?'<div class="roleScene">'+photo+pic(extra,'',years.indexOf(parseInt(date)))+'</div>':photo
 const copy='<div class="copy"><div class="issue">'+date+'</div><h2>'+title+'</h2><p>'+body+'</p>'+(paper&&extra?'<div class="real"><strong>同期史实</strong>　'+extra+'</div>':'')+(ref?'<div class="byline">'+ref+'</div>':'')+'</div>'
 const duration=Math.max(6500,2000+(body.length+(paper&&extra?extra.length:0)+(ref?.length||0))*155)
 show('cinema '+type+(paused?' paused':''),'<div class="filmTop"><span>'+(fact?'史实　/　画面为美术复原':paper?'架空历史　/　虚构报纸':'架空剧情　/　虚构人物')+'</span>'+btn('skipFilm','跳过 · '+label)+'</div><div class="frame">'+(paper?newspaper(frames[index],photo):visual+copy)+'</div><div class="filmBottom"><div class="progress">'+frames.map((_,j)=>'<i class="'+(j<index?'read':j===index?'now':'')+'"></i>').join('')+'</div><div class="row"><span>'+num(index+1)+' / '+num(frames.length)+'</span>'+btn('prevFilm','上一页','',!index)+btn('pauseFilm',paused?'播放':'暂停')+btn('nextFilm',last?label:'下一页','gold')+'</div></div>')
 const bar=app.querySelector('.now')
 reel.clock=bar.animate([{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%'}],{duration,fill:'forwards'})
 reel.clock.onfinish=()=>{if(bar.isConnected)filmAction('nextFilm')}
 if(paused)reel.clock.pause()
}
function filmAction(a){
 if(a==='pauseFilm'){
  reel.paused=!reel.paused
  app.classList.toggle('paused',reel.paused)
  app.querySelector('[data-a=pauseFilm]').textContent=reel.paused?'播放':'暂停'
  return reel.paused?reel.clock.pause():reel.clock.play()
 }
 reel.clock.cancel()
 if(a==='skipFilm'||(a==='nextFilm'&&reel.index===reel.frames.length-1)){
  const next=reel.next
  reel=null
  return next()
 }
 reel.index+=a==='prevFilm'?-1:1
 drawFrame()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&reel&&!reel.paused)filmAction('pauseFilm')
})
function readPrologue(){playReel(opening,beginLesson,'去送信')}
function forkStory(){playReel(relay,cast,'选战役')}
function start(f,i){playReel(chapterReel(f,i),()=>brief(f,i),'看任务')}

;
const app=document.querySelector('#app'),modal=document.querySelector('#dialog')
const dataKey='militarism.dossier.1'
let prefs={events:[],sound:true,records:[[],[],[]],games:[null,null,null],last:null},storage=true
try{Object.assign(prefs,JSON.parse(localStorage.getItem(dataKey)||'{}'))}catch{storage=false}
let c,s,historyStack=[],selected=null,screen='',skillMode=false,toastTimer
const num=n=>String(n).padStart(2,'0')
const total=f=>prefs.records[f].filter(Boolean).length
const all=()=>total(0)+total(1)+total(2)
const introduced=()=>prefs.introDone||all()>0||prefs.games.some(Boolean)||Object.keys(prefs.retired||{}).length>0
const saved=()=>prefs.games[prefs.last]
function persist(){
 try{localStorage.setItem(dataKey,JSON.stringify(prefs))}catch{storage=false}
 if(!storage)toast('浏览器禁止存档，关闭页面会丢失进度')
}
function toast(msg){
 const el=document.getElementById('toast')
 el.innerText=msg;el.className='show';clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>el.className='',2200)
}
const icons={
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15',
 full:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q17 3 12 6V20',
 back:'M20 12H4L11 5 M4 12L11 19', next:'M3 12H21L14 5M21 12L14 19',
 redo:'M5 9A8 8 0 1 1 5 16 M5 3V9H11',
 undo:'M4 10L10 4 M4 10L10 16 M4 10H14Q21 10 21 17V20',
 box:'M3 7L12 3L21 7V17L12 21L3 17Z M3 7L12 11L21 7 M12 11V21 M7 5L16 9V13',
 close:'M5 5L19 19 M19 5L5 19',
 help:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M9 9A3 3 0 1 1 13 12L12 14 M12 17V18',
}
function icon(k){return '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
const btn=(a,label,cls='',off=false,title='')=>'<button data-a="'+a+'" class="'+cls+'" '+(off?'disabled':'')+(title?' title="'+title+'" aria-label="'+title+'"':'')+'>'+label+'</button>'
const tool=(a,k,label)=>btn(a,icon(k),'tool',false,label)
const tools=()=>'<div class="tools">'+tool('sound',prefs.sound?'sound':'mute',prefs.sound?'关闭声音':'开启声音')+(document.fullscreenEnabled&&!/MicroMessenger/i.test(navigator.userAgent)?tool('full','full','切换全屏'):'')+'</div>'
const back=(a='home',label='标题画面')=>btn(a,icon('back')+label,'text')
const pic=(f,cls='',i=0)=>'<div class="pic p'+f+wardrobe(f,i)+' '+cls+'"></div>'
const air=(m='')=>'<canvas id="air" data-m="'+m+'"></canvas>'
const deco='<div class="deco">◆</div>'
const stamp=f=>'<div class="eyebrow" style="color:'+routes[f].color+'">'+routes[f].office+'</div>'
const country=(f,i)=>f<2?routes[f].side:i<3?'中华民国 · 英美合作':i<6?'中华人民共和国 · 中苏同盟':i===6?'中华人民共和国 · 自主交涉':'中华人民共和国 · 反苏修'
function show(name,html){
 const y=name==='battle'&&screen==='battle'?window.scrollY:0
 if(name==='album tribute'){clearInterval(musicTimer);musicTimer=null}
 screen=name
 app.className=name;app.innerHTML=html
 window.scrollTo(0,y)
}
function home(){
 c=null;s=null
 const resume=saved()
 show('home',air()+'<div class="homeBody"><div class="year">1937 <b>✦</b> 1973</div><h1>军国末日</h1><div class="en">THE END OF MILITARISM</div><div class="authorLine">作者　朱振博</div><section class="menu">'+
 (resume?btn('resume-'+prefs.last,'继续战役 <small>'+routes[prefs.last].name+' · '+num(resume.i+1)+'</small>'+icon('next'),'gold'):'')+
 (introduced()?btn('cast','选择战役',resume?'':'gold')+btn('web',icon('book')+'案件关系网')+btn('prologue','重看序章'):btn(prefs.training?'lesson':'prologue',(prefs.training?'继续送信':'开始故事')+icon('next'),'gold'))+'</section></div><footer><span>架空历史　/　回合制战略　　'+num(all())+' / 30</span>'+btn('statsInfo','匿名统计 · '+(metrics.on()?'开':'关'),'text statsInfo')+tools()+'</footer>')
}
function titleBar(a,label){return '<header>'+back(a,label)+'<div class="brand">军国末日</div>'+tools()+'</header>'}
function cast(){
 if(!introduced())return home()
 show('selection',titleBar()+'<div class="sectionTitle"><small>CAMPAIGNS</small><h2>选择战役</h2></div><section class="cards">'+routes.map((r,f)=>btn('chap-'+f,pic(f,'',profileYear(f))+'<div class="cardInfo"><div class="eyebrow">'+r.side+'</div><h2>'+r.name+'</h2><div class="row">'+doll(f,profileYear(f))+'<span>'+r.hero+'　'+r.job+'</span><b>'+(retired(f)?'已退场':num(total(f))+' / 10')+'</b></div></div>','card route'+f)).join('')+'</section><div class="center tip">'+btn('web','案件关系网','gold')+' '+btn('prologue','序章与教学')+' '+btn('archive','世界档案')+'</div>')
}
function chapters(f){
 if(retired(f))return farewell(f)
 const r=routes[f],g=prefs.games[f],n=total(f)
 show('chapters',titleBar('cast','选择战役')+'<section class="chapterBody"><div class="profile">'+pic(f,'',profileYear(f))+'<div class="cardInfo">'+stamp(f)+'<h2>'+r.hero+'</h2><p>'+r.intro+'</p><b>专长 · '+r.skill+'</b><p>'+r.effect+'</p></div></div><div class="chapterList"><div class="row"><h2>'+r.name+'</h2>'+btn('web','关系网　'+num(n)+' / 10','text')+'</div>'+
 scripts[f].map(([name,city],i)=>{
 const active=g?.i===i,done=prefs.records[f][i]
 return btn((active?'resume-'+f:(done?'inspect-':'new-')+f+'-'+i),'<span>'+num(i+1)+'</span><small>'+years[i]+'</small><strong>'+(active||done?name:'<span class="censor">？？？</span>')+'</strong><em>'+(active||done?city:'')+'</em><b>'+(active?'继续':done?'◆'.repeat(done.stars):!accessible(i)?'锁定':'调查')+'</b>',active||(!g&&accessible(i)&&!done)?'current':'',!accessible(i))
 }).join('')+(n===10?btn('ending-'+f,'查看战役结局 '+icon('next'),'gold'):'' )+'</div></section>')
}
function dialog(content,wide=false){
 modal.className=wide?'wide':''
 modal.innerHTML=tool('close','close','关闭')+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function archive(i=0){
 const [title,fact,fiction]=chronicle[i]
 dialog('<div class="eyebrow">世界档案　/　平行历史</div><h2>'+years[i]+'　'+title+'</h2><div class="dates">'+years.map((y,j)=>btn('year-'+j,y,j===i?'current':'')).join('')+'</div><article><h3>史实坐标</h3>'+fact+'<h3>本作推演</h3>'+fiction+'</article><p class="tip">各地场景为区域缩影。'+premise+'</p><div class="row">'+btn('year-'+(i-1),'上一页','',i===0)+btn(i===9?'close':'year-'+(i+1),i===9?'关闭':'下一页','gold')+'</div>',true)
}
function briefing(f,i){
 if(prefs.games[f])return confirmAction('本线已有未完战局','开始本关会替换本阵营的进行中存档，已通关记录保留。','start-'+f+'-'+i)
 start(f,i)
}
function brief(f,i){
 c=loadWorld(f,i);s=null
 const [name,city,text]=scripts[f][i],r=routes[f]
 show('briefing',titleBar('chap-'+f,'战役目录')+'<section class="brief"><div class="portrait">'+pic(f,'',i)+'<div>'+doll(f,i)+'<h3>'+r.hero+'</h3>'+r.job+'</div></div><article><div class="eyebrow">'+country(f,i)+'</div><h2>'+num(i+1)+'　'+name+'</h2><div class="dateline">'+years[i]+'　/　'+city+'　·　架空剧情</div><blockquote>'+text+'</blockquote>'+report(c)+'<div class="orders"><b>任务</b>　守住 '+c.marks.map(j=>c.names[j]).join('、')+'<br>'+objective()+'　·　限 '+c.rounds+' 轮</div><div class="row">'+btn('year-'+i,icon('book')+'史实对照','text')+btn('reel-'+f+'-'+i,'重看过场','text')+btn('deploy','进入地图 '+icon('next'),'gold')+'</div></article></section>')
}
function objective(){
 return ({hold:'控制 '+c.need+' 处据点',work:'保有 '+c.need+' 座二级站',ship:'累计运送 '+c.need+' 批',time:'连续守到终局 '+c.need+' 轮',chain:'关键点连通共 '+c.need+' 站'})[c.mode]
}
function saveBoard(){
 if(c.practice){prefs.training={s,historyStack};persist();return}
 prefs.games[c.f]={i:c.i,c,s,historyStack}
 prefs.last=c.f;persist()
}
function resume(f){
 const g=prefs.games[f]
 c=g.c;s=g.s;historyStack=g.historyStack
 metrics.event('play',f,c.i);prefs.last=f;persist();enter()
}
function enter(){
 selected=null;skillMode=false
 if(c.practice)return s.done?finishLesson():board()
 if(s.done)return result()
 if(s.choice===null&&s.t===1+Math.floor(c.rounds/2))return eventPage()
 board()
}
function eventPage(){
 const [,,,question,a,b]=scripts[c.f][c.i]
 show('eventPage','<div class="message"><div class="eyebrow">海峡电报　 /　 第 '+s.t+' 轮</div>'+deco+'<p>'+scripts[c.f][c.i][9]+'</p><h2>'+question+'</h2>'+btn('local','<small>交叉取证</small><strong>'+a+'</strong><span>本轮多走 2 步，两方各得 1 物资</span><small>'+scripts[c.f][c.i][7]+'</small>','option')+btn('office','<small>集中封存</small><strong>'+b+'</strong><span>物资 +6，多走 1 步。只给'+role(priority[c.f][c.i])+'补给</span><small>'+scripts[c.f][c.i][8]+'</small>','option')+'</div>')
}
function confirmAction(title,text,a){
 dialog('<h2>'+title+'</h2><p>'+text+'</p><div class="row">'+btn('close','取消')+btn(a,'确认','gold')+'</div>')
}

function renderNodes(){
 const lines=c.edges.map(([a,b])=>{
 const [x,y]=c.xy[a],[u,v]=c.xy[b]
 return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" class="'+(s.v[a]>0&&s.v[b]>0?'linked':'')+'"/>'
 }).join('')
 return '<svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none">'+lines+'</svg>'+s.v.map((v,j)=>{
 if(c.practice&&(j<4||j>7))return ''
 const [x,y]=c.xy[j],danger=s.threat.includes(j)&&!s.shield
 const can=skillMode?v<=0:isFinite(cost(c,s,j))
 const level=[c.opponents.length?'旧':'桐','·','Ⅰ','Ⅱ'][v+1]
 const title=num(j+1)+'号线 · '+c.names[j]+' · '+['对手','中立','我方一级','我方二级'][v+1]+(c.marks.includes(j)?' · 关键点':'')+(danger?' · 争夺':'')
 return '<div class="point '+(j===s.pos?'mine':'')+'" style="left:'+x+'%;top:'+y+'%">'+
 (j===s.pos?'<div class="player">'+doll(c.practice?3:c.f,c.i)+'</div>':'')+(c.opponents.filter(x=>x.trace[s.t-1].at(-1)===j).map(x=>'<div class="ghost">'+doll(x.h,c.i)+'</div>').join(''))+
 btn('site-'+j,(danger?'<i class="warn '+(j===s.pos?'guard':'')+'">'+(j===s.pos?'✓':'!')+'</i>':'')+
 (c.marks.includes(j)?'<i class="star">★</i>':'')+'<span>'+level+'</span>'+c.names[j]+(c.depots.includes(j)?icon('box'):''),
 'site '+(v>0?'ours':v<0?'theirs':'neutral')+(j===selected?' chosen':'')+(can&&v<=0?' available':''),false,title)+'</div>'
 }).join('')
}
function dispatchBox(){
 if(c.practice&&selected===null)return ''
 if(selected===null)return '<div class="hint">'+(skillMode?'会签中 · 选择任意中立或对手据点。':s.ap===0?'行动已用完，确认争夺后结束本轮。':'先点带金色菱形的站，再点一次占领。<br>红叹号会降级，留人驻守就能保住。')+'</div>'
 const j=selected,v=s.v[j],p=cost(c,s,j)
 const word=skillMode?'会签':v===2?'驻守':v===1?'升级':v===0?'进驻':'接管'
 const blocked=skillMode?(v>0?'请选择非我方站':''):s.ap===0?'行动已用完':!isFinite(p)?'须与我方站相邻':p>s.stock?'物资不足 · 先筹集':v===2&&s.pos===j?'已在此驻守':''
 return '<div class="row"><b>'+num(j+1)+' '+c.names[j]+' · '+['对手','中立','一级','二级'][v+1]+'</b><small>'+(s.threat.includes(j)&&!s.shield?(s.pos===j?'驻守中':'本轮将被争夺'):'')+'</small></div>'+
 btn('send',blocked||word+'　'+(skillMode?'免费':'−1 行动　−'+p+' 物资'),'dispatch',!!blocked)
}
function board(){
 const r=routes[c.f],f=c.f,i=c.i
 const demo=c.practice
 const [name,city]=demo?['先记我的名字','南京']:scripts[f][i]
 
 const header='<header>'+tool('leave','back',demo?'返回标题':'战役目录')+pic(demo?3:f,'avatar',i)+'<div class="caption"><strong>'+(demo?'序章':num(i+1))+'　'+name+'</strong><small>'+years[i]+' · '+city+'　/　'+(demo?'许静秋':r.hero)+'</small></div><div class="stats"><div>轮次 <b>'+s.t+'<small> / '+c.rounds+'</small></b></div><div>行动 <b>'+s.ap+'</b></div><div>'+icon('box')+' 物资 <b>'+s.stock+'</b><small>+'+income(c,s)+'</small></div></div>'+tool('undo','undo','撤销上一步')+tool('reset','redo','重开本关')+tools()+'</header>'
 const aside=demo?lessonPanel(): '<aside>'+'<section><div class="row"><h3>终局目标</h3>'+'<div>'+(c.opponents.length?btn('trace','旧令','text'):'')+(demo?'':btn('mission','简报','text'))+btn('predict','算一算','text')+'</div>'+'</div><div class="row task"><span>★ 守住全部关键点</span><b>'+owned(c,s)+' / '+c.marks.length+'</b></div><div class="row task"><span>'+objective()+'</span><b>'+count(c,s)+' / '+c.need+'</b></div><p class="tip">'+goals[c.mode][1]+'</p>'+(c.opponents.length?'<small class="meet">'+(s.met?'◆ 已取得交会证词':'◇ 轮末与旧影同站可取证')+'</small>':'')+'</section>'+
 outcomeBox(projection(c,s))+
 '<section id="dispatch">'+dispatchBox()+'</section><div class="control">'+btn('sup','筹集物资　+3 <small>−1 行动</small>','',!s.ap)+(btn('skill',skillMode?'取消会签':r.skill+(s.skill?'　·　免费':'　·　已用'),'special',!s.skill,r.effect)+'<small>'+r.effect+'</small>')+'</div>'+
 btn('end',s.t===c.rounds?'终局结算 '+icon('next'):'结束本轮 '+icon('next'),'gold')+'</aside>'
 const map='<div class="map '+c.pic+'" >'+air(c.pic)+renderNodes()+'<div class="legend"><b>Ⅰ Ⅱ 我方</b>　· 中立　<span>'+(c.opponents.length?'旧 先前部署':'桐 白桐会')+'</span>　'+icon('box')+' 补给　★ 目标</div></div>'
 const old=app.querySelector('.mine')
 const prev=old?.getBoundingClientRect()
 show('battle',header+'<div class="field '+(demo?'demo':'')+'">'+map+aside+'</div>')
 if(demo)highlightStep()
 if(prev)walk({getBoundingClientRect:()=>prev},app.querySelector('.mine'))
 app.querySelector('[data-a=undo]').disabled=!historyStack.length
}
function order(a){
 const before=JSON.stringify(s)
 if(!act(c,s,a)){toast('当前无法派遣，请查看费用与相邻线路');return}
 if(a==='end'||a==='local'||a==='office')historyStack=[]
 else historyStack.push(JSON.parse(before))
 if(a==='end'){note(52,.7);if(!s.done)toast(s.news)}
 else note(72,.4,.05,.08)
 saveBoard();enter()
 if(a==='end'&&!s.done&&s.met?.t===s.t-1){
  dialog('<div class="eyebrow">白桐会　/　交会证词　·　物资 +2</div><h2>'+c.names[s.met.j]+'的旧令</h2><p>这里留下了你扮演'+role(s.met.h)+'时第 '+s.met.t+' 轮的签名。两张调度单拼在了一起。</p><article>'+witness[c.i]+'</article>'+btn('close','继续调查','gold'))
 }
}
function result(){
 const ok=won(c,s),i=c.i,f=c.f
 const stars=1+Number(s.stock>=2)+Number(count(c,s)>c.need)
 const line=scripts[f][i]
 metrics.event(ok?'win':'fail',f,i)
 if(!ok)return setback(f,i)
 const old=prefs.records[f][i]
 prefs.records[f][i]={choice:s.choice,met:s.met||old?.met,trace:s.trace,sites:s.v.map((v,j)=>j).filter(j=>s.v[j]>0).sort((a,b)=>s.v[b]-s.v[a]),stars:Math.max(stars,old?.stars||0)}
 prefs.games[f]=null;prefs.last=prefs.games.findIndex(Boolean)
 persist()
 if(!old&&all()===30)metrics.event('clear')
 ;[62,69,74,77].forEach((v,i)=>note(v,1.5,.06,i*.14))
 const next=total(f)===10?'ending-'+f:i===9?'cast':'inspect-'+f+'-'+(i+1)
 const label=total(f)===10?'下一页':i===9?'切换阵营':'追查下年'
 show('result','<div class="message">'+stamp(f)+'<h2>'+line[0]+'　·　结案</h2><div class="eyebrow">'+'◆ '.repeat(stars)+'◇ '.repeat(3-stars)+'</div><p>'+objective()+'　'+count(c,s)+' / '+c.need+'　·　关键点 '+owned(c,s)+' / '+c.marks.length+'</p><article>'+line[6]+(s.met?'<p class="tip">交会证词 · '+witness[i]+'</p>':'')+'<p class="tip">另两线将收到 · '+line[s.choice==='local'?7:8]+'</p></article><div class="row">'+(total(f)===10?'<small>个人结局　·　'+role(f)+'</small>':btn('web','案件关系网'))+btn(next,label+icon('next'),'gold')+'</div></div>')
}
function handle(action){
 const [a,b,d]=action.split('-'),f=Number(b),i=Number(d)
 if(a==='statsInfo')return metrics.info()
 if(a==='statsSwitch'){modal.close();return metrics.toggle()}
 if(screen==='home'&&['prologue','lesson','resume','cast','web'].includes(a))metrics.event('start')
 if(a==='sound'){
 prefs.sound=!prefs.sound
 if(!prefs.sound){clearInterval(musicTimer);musicTimer=null;audio?.suspend()}else music()
 document.querySelectorAll('[data-a=sound]').forEach(el=>el.outerHTML=tool('sound',prefs.sound?'sound':'mute',prefs.sound?'关闭声音':'开启声音'))
 persist();return
 }
 if(screen!=='album tribute'){music();note(60,.15,.025)}
 if(modal.open)modal.close()
 switch(a){
 case 'full':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 case 'web':return web()
 case 'trace':return traceView()
 case 'inspect':return inspect(f,i)
 case 'reel':return start(f,i)
 case 'nextFilm':case 'prevFilm':case 'skipFilm':case 'pauseFilm':return filmAction(a)
 case 'lesson':return beginLesson(prefs.training)
 case 'relay':return forkStory()
 case 'predict':return explainOutcome()
 case 'prologue':return readPrologue()
 case 'nextPage':return albumPage(1)
 case 'priorPage':return albumPage(-1)
 case 'references':return sourceDialog()
 case 'final':return finale()
 case 'home':return home()
 case 'cast':return cast()
 case 'chap':return chapters(f)
 case 'new':return briefing(f,i)
 case 'start':return start(f,i)
 case 'year':return archive(f)
 case 'archive':return archive()
 case 'ending':return ending(f)
 case 'mission':return dialog(stamp(c.f)+'<h2>'+scripts[c.f][c.i][0]+'</h2><article>'+scripts[c.f][c.i][2]+'<h3>终局守住 '+c.marks.map(j=>c.names[j]).join('、')+'</h3>'+objective()+'。'+goals[c.mode][1]+report(c)+'</article>'+btn('close','返回地图','gold'))
 case 'leave':return c.practice?home():chapters(c.f)
 case 'resume':return resume(f)
 case 'stepDown':return confirmRetire()
 case 'retire':return retire()
 case 'follow':return followYear(f,i)
 case 'farewell':return farewell(f)
 case 'deploy':c=loadWorld(c.f,c.i);s=fresh(c);historyStack=[];metrics.event('play',c.f,c.i);saveBoard();return enter()
 case 'reset':if(c.practice)return beginLesson();return confirmAction('重开本关','回到本关第一轮，读取其余两线最新部署。年度事件不变。','deploy')
 case 'undo':if(historyStack.length){s=historyStack.pop();saveBoard();enter()}return
 case 'site':
 if(selected!==f||app.querySelector('[data-a=send]')?.disabled){
 selected=f
 app.querySelectorAll('.site').forEach(el=>el.classList.toggle('chosen',el.dataset.a===action))
 document.getElementById('dispatch').innerHTML=dispatchBox()
 if(c.practice){
  app.querySelector('.coach').outerHTML=lessonTip()
  highlightStep()
 }
 return
 }
 case 'send':return order(skillMode?'@'+selected:selected)
 case 'skill':if(c.f===2){skillMode=!skillMode;selected=null;board();return}return order('skill')
 case 'end':if(s.ap>0)return confirmAction('结束本轮','还有 '+s.ap+' 次行动未用，剩余行动不会保留。','settle')
 case 'settle':return order('end')
 case 'sup':case 'local':case 'office':return order(a)
 }
}
// 仅在主动揭晓时读取案名。横向擦拭跟手，纵向由浏览器滚动。
function scratchLayer(el){
 const [f,i]=el.dataset.a.split('-').slice(-2).map(Number)
 const w=el.clientWidth,h=el.clientHeight
 const canvas=document.createElement('canvas')
 canvas.width=w*2;canvas.height=h*2
 const g=canvas.getContext('2d')
 g.scale(2,2)
 g.fillRect(0,0,w,h)
 g.fillStyle=getComputedStyle(el).color
 g.font=getComputedStyle(el.firstChild).fontSize+' sans-serif'
 g.textBaseline='middle';g.textAlign='center'
 g.fillText('？？？',w/2,h/2)
 g.globalCompositeOperation='destination-out'
 g.lineCap='round'
 const title=document.createElement('strong')
 title.textContent=scripts[f][i][0]
 el.classList.add('scratching')
 el.replaceChildren(title,canvas)
 function rub(x,y,u,v,size){
  g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 return {w,h,rub}
}
let swipe=null
app.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.covered:enabled')
 if(!el||!e.isPrimary||e.button!==0||el.classList.contains('scratching')||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const rect=el.getBoundingClientRect()
 swipe={el,id:e.pointerId,rect,x:e.clientX-rect.left,y:e.clientY-rect.top}
 el.setPointerCapture(e.pointerId)
})
app.addEventListener('pointermove',e=>{
 if(!swipe||swipe.id!==e.pointerId)return
 const a=swipe,x=e.clientX-a.rect.left,y=e.clientY-a.rect.top
 if(!a.layer){
  if(Math.abs(y-a.y)>Math.abs(x-a.x)&&Math.abs(y-a.y)>5){swipe=null;return}
  if(Math.abs(x-a.x)<7)return
  a.layer=scratchLayer(a.el)
 }
 a.layer.rub(a.x,a.y,x,y,a.layer.h*.67)
 a.x=x;a.y=y
})
function openCase(el,layer){
 const {w,h,rub}=layer
 const start=performance.now()
 let n=0
 function uncover(now){
  if(!el.isConnected)return
  // 交错斜划，覆盖最后一角后稍停，让玩家看清案名。
  const end=Math.min(32,Math.floor((now-start)/11))
  while(n<end){
   const x=(w+h*.45)*n++/30-h*.45
   rub(x,-2,x+h*.45,h+2,w/15+6)
  }
  if(now-start<570)requestAnimationFrame(uncover)
  else{
   el.classList.remove('scratching')
   el.innerHTML='<span class="censor">？？？</span>'
   if(!modal.open)handle(el.dataset.a)
  }
 }
 requestAnimationFrame(uncover)
}
app.addEventListener('pointerup',e=>{
 if(swipe?.id!==e.pointerId)return
 const a=swipe;swipe=null
 if(a.layer)openCase(a.el,a.layer)
})
app.addEventListener('pointercancel',e=>{
 if(swipe?.id!==e.pointerId)return
 if(swipe.layer){
  swipe.el.innerHTML='<span class="censor">？？？</span>'
  swipe.el.classList.remove('scratching')
 }
 swipe=null
})
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-a]')
 if(!el||el.disabled||el.classList.contains('scratching'))return
 if(el.classList.contains('covered')&&e.isTrusted&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  return openCase(el,scratchLayer(el))
 }
 handle(el.dataset.a)
})
document.addEventListener('keydown',e=>{
 if(!modal.open&&screen.startsWith('album')&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();if(!e.repeat)albumPage(e.key==='ArrowRight'?1:-1);return
 }
 if(modal.open||screen!=='battle')return
 if(e.key==='Escape'){selected=null;skillMode=false;board()}
 if(e.key.toLowerCase()==='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();handle('undo')}
})
home()

