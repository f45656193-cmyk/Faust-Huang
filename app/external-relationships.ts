import type { GameEffect, GameEvent, Rival } from "./game-data";
import { acceptsConfession, availableSilence, defaultRelationship, normalizeRelationship, type DeepRelationship, type RelationshipCandidate, type RelationshipStoryContext } from "./relationship-content.ts";

export const externalRelationshipProfiles = {
  "rival-he": { key: "playful", impression: "开口前常先笑一下，接话快，也敢说有些玩笑接不住。" },
  "rival-gu": { key: "reserved", impression: "回话不多，常隔一阵才回。真要约哪天说话，时间会说得很准。" },
} as const;

export function externalRelationshipProfile(id: string) {
  return externalRelationshipProfiles[id as keyof typeof externalRelationshipProfiles];
}

export const externalContactTag = (id: string) => `外校联系:${id}`;

type Chapter = "meet" | "talk" | "answer" | "day" | "visit" | "silence";
const chapters: Chapter[] = ["meet", "talk", "answer", "day", "visit", "silence"];
type ExternalId = keyof typeof externalRelationshipProfiles;
type Branch = [string, string, string];
type Scene = { title: string; body: string; branches: Branch[] };
const scenes: Record<ExternalId, Record<Exclude<Chapter, "visit">, Scene> & { visit?: Scene }> = {
  "rival-he": {
    meet: {
      title: "旧书摊散场前，有人举着一本缺页的书",
      body: "市图书馆门口的旧书摊准备收桌，隔壁摊的人举着一本游记问这几页是不是你掉的。书不是你的，你倒认得夹在里面的公交票。{NPC}把票抽出来看了一眼，说打算照这一路去找书里那家店。管理员正收最后一张桌布，对方问你下回来还想不想一起逛。",
      branches: [
        ["meet-keep", "互加好友，下回到门口再联系", "你扫描了对方递来的二维码，先把图书馆门口那面歪掉的路牌拍进去，免得下回认错门。{NPC}把缺页的书也买下来了，问你是不是还记得那家店在哪，你只记得经过的那一路公交。当天晚些收到的第一条消息就是一张车站照片，下面问你认不认识这一站。"],
        ["meet-pass", "说时间不准，先各逛各的", "你平常哪天出来有空也说不准，便没有约下一回。{NPC}收起手机，说那张公交票还是借给你认一下站名。你看完又夹回书里，两个人顺着图书馆门前的台阶各往一边走。过了好一会儿，广场上又有人抱书过来问是不是来晚了，摊主已经在捆那叠剩下的旧刊。"],
      ],
    },
    talk: {
      title: "{NPC}把找不到的那家店换成了面馆",
      body: "你们后来发过几次消息，那家写在旧书里的店早搬了。今天{NPC}报来一家面馆，菜单拍得歪，末尾还发了一句问你可不可以迟到十分钟。到了才知道对方是在路上帮人把倒下的自行车扶了一排，手背上还有车链蹭的油。",
      branches: [
        ["talk-crush", "递张湿纸巾，约个只有两个人的下次", "你问下回能不能也单独来，不必等有书市或非找哪家店。{NPC}本来在擦手背，听完停下来问「就咱俩？」你说对。对方报了两个都空的下午，让你任选，还补一句下次不许在窗口前一人说一个随便。你把第一个下午记下来，面端上来时才想起来忘了要醋。"],
        ["talk-friend", "说下回可以把认识的人也叫来", "你报了两个也爱逛这条街的同学，说有人还知道一条不用从大路绕的近路。{NPC}说好，下回争取找一家能拼桌的，别老让你们在门口等。两个人把各自空的那天写在聊天里。结账时对方才看见手背还有一小块黑，拿纸又擦一遍，这次擦掉了。"],
        ["talk-space", "今天只吃这顿，下次的事以后再说", "你擦了擦刚放下筷子的那块地方，说十分钟的迟到费今天就算免了。{NPC}笑着说下回再领一张，接着低头把汤里的葱捞到碟边。吃完以后你们去柜台各扫了一次码，下回去哪里谁也没先提。出门还是沿同一条街走，到了岔口对方指了指近路，你说这次记住了。"],
      ],
    },
    answer: {
      title: "吃完面，{NPC}还没往车站走",
      body: "周末回家的车已经开过去一班，{NPC}看了一眼表，又问下次还想不想两个人出来。你回想上一回也是说的「下次」，没说清为什么总想单独约。站外还有两个人在等车，对方把手机倒扣在台阶边，等你把那句话说完。",
      branches: [
        ["answer-date", "说想试着交往，下周照样出来吃面", "你把交往两个字说出来以后，对方先问自己上次是不是回得太像开玩笑。你说一点点，{NPC}便把刚才那句又说了一次，这回没夹进笑话。车来的时候你们只选好了下周吃面那家店，没把后面几个周末也全占上。手机亮着，显示的还是那条没来得及查完的返程路线。"],
        ["answer-friend", "说还想见面，但想继续做朋友", "你说会继续来，这个约和是不是恋爱可以分开。{NPC}捏着公交卡等了一会儿，才问下次能不能稍晚一周，想把自己的事先排一下。你答应了。两人一起走到站牌前，对方说等挑好店再发给你。上车以后你还在看原先那家面馆的菜单，暂时没有把链接发出去。"],
      ],
    },
    day: {
      title: "电影院前的机器卡住了半张票",
      body: "你提前到了，{NPC}拎着两杯饮料从楼下跑上来，放到你脚边才看见取票机卡纸。电影还有一会儿开，最近那间人工窗口已经排到了栏杆外，旁边的商场开始播关灯提示。",
      branches: [
        ["day-keep", "请工作人员查票，到座位上再分饮料", "你把手机上的订单递给柜台，{NPC}在旁边举着饮料，等的时候一路把两杯的贴纸看明白。检票进去灯已经暗了，片头刚过，没人知道少看了几分钟。散场对方说有一幕特别好笑，你听完才发现那一幕自己压根没看明白，于是站在扶梯口又听了一遍。"],
        ["day-other", "把票改到下周，今天先去楼下走走", "你们从队里退出来，找了个不妨碍人进门的地方把票改好。楼下的店快关了，{NPC}问还想去哪，最后你们只绕了商场后头那条有路灯的街。饮料喝完也没补买别的。回到车站时对方还惦记那半张票，问你有没有拍下来，你说没来得及，只记得它印歪了。"],
      ],
    },
    silence: {
      title: "{NPC}问下周还有没有空坐一会儿",
      body: "好几周没约成。{NPC}发来旧书摊换地方的照片，隔了一条才问你下周能不能去。你往前翻，上一次点头说有空之后，也抓着手机等过半天。你们今天可以把一个日子约下来，也可以把暂时抽不出空的事讲明白。",
      branches: [
        ["silence-keep", "把真正有空的那两小时说清楚", "你没把一整天算进去，只报了中间确实不用赶路的两个钟头。{NPC}回得不快，过一阵才把新摊位的路口发过来，说自己也得提前走。你们把吃饭一项先划掉，谁到得早谁去找摊，不让另一个干等。挂断后你的日历上只有一小格改了颜色。"],
        ["silence-pause", "说这阵子先别互相留时间", "你说最近很可能又临时要走，先不让两个人都把下午腾出来。{NPC}看过消息先发了一个好，过几分钟才问下回看到想要的书，还可不可以给你发图。你回可以。新摊位的照片被聊天顶上去，原本准备写的见面时间也没再填。"],
      ],
    },
  },
  "rival-gu": {
    meet: {
      title: "下雨的人行桥，照片底下有一条留言",
      body: "同学拉你进了个拍街景的小群。你传了一张雨中的人行桥，底下有人问护栏旁竖着的牌子写了什么。看备注，{NPC}住在外省，没走过这座桥。对方也刚传了自己城里河边的照片，眼睛往画面尽头找才看见一辆还开着灯的自行车。",
      branches: [
        ["meet-keep", "把没裁的原图发过去，顺便交换联系方式", "你在相册里翻了半天，把没裁过的那一版发过去。{NPC}放大念出了桥边那块牌，又问原图能不能存。你们加了好友，对方顺手补发一张河对面拍的照片，说下次你有空也可以接着发，不一定非得当天回。等你再去看群时，已经有人开始问用的什么相机了。"],
        ["meet-pass", "在群里答一句，先不加好友", "你回了牌子上能看清的几个字，剩下的地方被雨盖住，自己也猜不出来。{NPC}说等下次路过再看也行，没继续点你名字。群里有人上传车站和夜市，你往下翻了两页，正好看到同学发的新照片。这一天留在群里的那张桥，后来偶尔有人翻到，也没有再单独把你叫出来问。"],
      ],
    },
    talk: {
      title: "一通电话，两边的窗外声音都听得清",
      body: "照片断断续续发了一阵，{NPC}问你今晚能不能打一次电话。接通以后，对方那头有电动车经过，隔着好一会儿才说第一句。你看着自己这边窗外的路灯，也想不起来原先准备聊哪张照片，便先问刚才那辆车是下坡还是上坡。",
      branches: [
        ["talk-crush", "问下周能不能也趁这个时间打过来", "你说这一回还没聊多久，问下周能不能也找差不多的时候说话。{NPC}答应得短，挂之前却又问一遍是不是大概九点，怕自己那天忘记。你听见对方很轻地笑了声，说其实刚才已经对着屏幕等了一阵。你们没硬凑另一个话题，电话关掉以后才发现窗外已经起风了。"],
        ["talk-friend", "说有空的时候再接着聊", "你说没必要总把时间定死，有新照片或遇见什么好玩的再互相发就行。{NPC}应了一声，又替你念了遍刚才没听清的地名。等电话断掉，这边窗外的风还没停，你从聊天里把那张河边照片翻出来，补问一句那条路白天是不是也能走。对方晚些回了两条具体的路线。"],
        ["talk-space", "说今天还有事，先聊到这里", "你眼看桌上的另一件事没做完，先说这回得挂了。{NPC}没又添一件要讲的，只问刚才你拍那张图的路口是不是每天都碰得上雨。你说下次路过再看。电话断掉以后，两边都没有设下一次的提醒，你手头那件事倒赶在原先打算的时间收了尾。"],
      ],
    },
    answer: {
      title: "挂断之前，{NPC}把刚才那句话又说了一遍",
      body: "你们说了几句闲事，又绕回要不要把每周一次的电话接着打下去。{NPC}停了一阵，说最近几次接电话前都在等你，如果你只当是朋友也想听你明说。两个人身边都没人讲话，手机隔着两座城，倒还听得清对方把哪几个字重复了。",
      branches: [
        ["answer-date", "说自己也在等，愿意试试异地交往", "你把那句话讲清楚，对方沉默了会儿，像在确认没把哪个字听错。{NPC}过一阵才说，没法马上见一次面，今晚先把下次通话定下来吧。你说好，补了句如果哪天没有空，能早一点说。等挂掉以后，你们的聊天只有一条新消息，是另一个城市现在也在下雨。"],
        ["answer-friend", "把话说开，留在朋友这边", "你说很喜欢打电话，也想继续听对方城里那些事，只是还没有把它当成恋爱。{NPC}好一阵没接，后来问能不能先停几天，不必照原来的表打。你把下周提醒去掉，仍说以后收到照片会回。第二天，手机里只多了一条群里转来的新消息，你看完没有催着对方说话。"],
      ],
    },
    day: {
      title: "你们把去对方城市的车次查了一遍",
      body: "{NPC}发来晚班车的截图时，你也刚打开售票页。下车之后还要再坐一段，最早那趟又得天没亮就出门。你们的空闲只重叠半天，票也都还没买。电话那头问要不要接着查，你向周末的日历看了好一会儿。",
      branches: [
        ["day-keep", "先各自确认安排，能腾一整天再买票", "你把有可能都能空出来的两天圈好，决定各自问清楚，再来核车次。{NPC}盯了会儿那张截图，把最晚那趟划掉，说赶到以后也只够原地等下一班。电话挂断时还没有一张票，谁也没承诺一定要跑这一趟。你倒是把站前那家看好的早餐店存下来了。"],
        ["day-other", "这回先不买票，周末一起看一部电影", "你问可不可以把这半天拿来一起看部片，等以后合适再买票。{NPC}去找播放的地方，试了几次才发现两边字幕还不一样。周末开到同一秒不太容易，前十分钟你们重按过两次暂停。看到最安静的那段，对方已经不说话了，你也等到片尾再问刚才那幕看懂了没。"],
      ],
    },
    visit: {
      title: "这次，你们找到一班能当天来回的车",
      body: "你们上回只圈了两个日子，这星期终于对上一个。{NPC}已经把中转站出口的照片发过来，问要不要约在那里。你和家里讲过大概的来回时间，学生票加上末段公交也在能支出的范围内。手机显示两班车都还有票。",
      branches: [
        ["visit-meet", "约在车站，把来回的票买好", "你到了出口，先认出手机照片里歪了一边的蓝牌，再看见站牌后面的人。{NPC}抬起手，碰见你真的走过去，又把原来打算说的那句话忘了。后来你们各买一杯豆浆，去站外晒了一会儿太阳。回程前还有十分钟，对方问刚才走得太快了吗，你说还想在这里再站两分钟。"],
        ["visit-wait", "这次不订票，先把周末留给眼下的事", "你盯着购买键看了一阵，还是把手从屏幕上移开。{NPC}问是不是刚才的路线太折腾，你实话说今天还不想两边都赶着走。对方把出口照片留在聊天里，说等天气再好点也行。周末你们没有守着那个约好的发车时间，晚饭后聊到车站，还是顺手把原先记错的那一个出口改了过来。"],
      ],
    },
    silence: {
      title: "那几条没听完的语音还留在聊天里",
      body: "最近几次通话都因为时间错开没接上，{NPC}开始用语音回你的消息。最后一条只录到把书包放在地上的声音，后面是一句「这么晚了，明天再听也行」。你醒来以后重新点开，才发现对方前一天写过一句，问你是不是不方便总约这么晚。",
      branches: [
        ["silence-keep", "换一个两边都能赶上的时间", "你说晚上的确常被别的事拖住，问可不可以把电话移到周末吃过饭以后。{NPC}报了一段能确定的时间，也没要你补上之前少打的那几次。你们只新设了一条提醒，旧的删掉。当天没马上打电话，你把没听完的语音接着放完，回过去说听见了。"],
        ["silence-pause", "说这段时间先不要固定通话", "你把眼下的安排讲了，怕每次都约好以后再临时取消。{NPC}听完说行，语音改成想发时再发，不用等同一个晚上。聊天停在当天的最后一句，过两天对方发来一张从公交车上拍的街灯，没在图底下问你几点能回。你确认自己有空，才慢慢把那张照片放大。"],
      ],
    },
  },
};

function chapterId(id: string, chapter: Chapter) { return `bondstory-${id}-external-${chapter}`; }

type FriendChapter = "timetable" | "table" | "desk" | "record" | "sound" | "print";
type FriendScene = {
  owner: ExternalId;
  order: number;
  title: string;
  body: string[];
  choices: [kind: "honest" | "practical", key: string, title: string, result: string, effects: GameEffect][];
};
const friendScenes: Record<FriendChapter, FriendScene> = {
  timetable: {
    owner: "rival-he", order: 1, title: "空出来的四十分钟",
    body: [
      "晚上，{NPC}把你拉进一个叫「拼桌」的群。五个人，两所高中，群文件头一份是张表，横着是星期几，竖着是谁几点能出校门，几点以前得回去。",
      "你把两份课表对了对，居然有四十分钟全员有空。{NPC}改了群名：「还得扣掉坐车」。",
      "有人问，干吗非得一块儿吃饭？好几分钟没动静。后来蹦出一条：「想听听别的学校的人骂他们学校。」",
    ],
    choices: [
      ["practical", "bus", "查查两校中间的车站", "你把公交线路图截给大家，拿红笔往中间画。两条线在桥上交了个叉，车站一个在桥南，一个在桥北。{NPC}提议，到时候大伙儿在桥上碰头，各自带饭，省下排队的工夫。群里开始接龙，第一位带筷子。", { social: 0.6, san: -0.5 }],
      ["honest", "desks", "「坐自个儿桌上骂也行」", "你拍了张桌子腿的照片。底下垫了本校历，日子一天没过，先让你磨掉了一个月。{NPC}发来一张更绝的，桌子底下垫的是上学期发的《爱护公物倡议书》。管理员连夜开了个群相册，名字就叫爱护公物。", { san: 1, peerFavor: 0.5 }],
    ],
  },
  table: {
    owner: "rival-he", order: 2, title: "五双筷子",
    body: [
      "两边的放行条总算批在了同一个周日。你带着饭盒赶到桥上，远远看见{NPC}靠着栏杆，手里捏着一双筷子。再一看，身旁那三个人手里也有。",
      "「接龙都只看头一行是吧？」",
      "你把饭盒打开。底下躺着一双筷子。五个人在桥上笑得蹲了下去，路过的大爷还凑过来看，问河里捞着什么了。",
    ],
    choices: [
      ["honest", "complain", "「说好来骂学校的，谁先？」", "先骂的是你们学校的澡堂。隔壁学校听到一半，齐声问，你们居然还有澡堂？{NPC}笑着笑着，抬腕一看表，端起饭盒就跑。你追着把落在栏杆上的盒盖塞过去，两个人各往桥的一头跑，嘴里还嚼着饭。", { san: 1.5, peerFavor: 0.5 }],
      ["practical", "swap", "拿一双换隔壁学校的", "你挑了双筷子头带校徽的，{NPC}把你的拿去，试着夹了颗花生米，嫌滑。回到教室，你把换来的那双插在笔筒里。前桌转身看见陌生的校名，吓了一跳，压着嗓子问你什么时候办的转学。", { social: 0.8, peerFavor: 0.8 }],
    ],
  },
  desk: {
    owner: "rival-he", order: 2, title: "给桌子拍证件照",
    body: [
      "「拼桌」群里凑齐了五张课桌照。{NPC}说要把照片印出来，摊在一块儿，好歹让桌子们见一面。你交的那张歪得厉害，让人退回来重拍。",
      "赶上学校清点财产，班主任也叫你给桌子拍照，坏了的要报修。你往桌上一趴，正好看见前两届刻在桌沿上的一行字：下周一定放假。",
    ],
    choices: [
      ["honest", "holiday", "把那行字发到群里", "「哪一届的预言家？」{NPC}问。你在下面摸到个年份。群里一个人算了算，说那届人下礼拜好像确实放了假，整整两个月。你问怎么这么清楚。「这是我哥的字。」", { san: 1, peerFavor: 0.5 }],
      ["practical", "repair", "拍正面，顺便把松了的螺丝报上去", "维修师傅拎着钳子进班，把你攒了半年的草稿纸全请出了抽屉。群里那张拼好的照片也到了。五张桌子挤成一长排，只有你这张刚收拾过，干净得像今天有人请假。", { mindset: 0.5, san: 0.5 }],
    ],
  },
  record: {
    owner: "rival-gu", order: 1, title: "照片背面的声音",
    body: [
      "{NPC}又发来河边那条路。这回多了条七秒钟的语音。你把耳机音量开到最大，只听见嚓，嚓，嚓。听了第三遍，才辨出是有人在给车轮打气。",
      "「我一直以为你拍的那座桥特别安静。」",
      "你笑了。桥下有家修锅的，有人卖鸭脖，四点半一过，小学门口能同时响起几十只电动车的警报。你那张照片偏偏拍得跟明信片似的。",
    ],
    choices: [
      ["honest", "sound", "找一段以前拍的视频，把声音截出来", "挑来挑去，截了一段最吵的。{NPC}隔了好久才问，中间那声「王八蛋」是骂谁的。你把视频倒回去，仔细一看，一个小男孩蹲在摊子边上，指着盆里的小乌龟，问他爸王八蛋长什么样。", { peerFavor: 1, san: 0.5 }],
      ["practical", "print", "在旧照片上把声音写出来", "你把「嘀嘀嘀」沿着车道一溜排过去，最大的几个字留给卖鸭脖的。发完才发现写反了，摊子在桥那头。{NPC}把图转了半圈，问要不要互相出几张这样的题，拿掉声音，猜是哪条街。", { reasoning: 0.4, peerFavor: 0.8 }],
    ],
  },
  sound: {
    owner: "rival-gu", order: 2, title: "第四秒",
    body: [
      "你和{NPC}攒了十几段各自城里的声音，都没往街拍群里发。周末收到个音频文件，名字叫「四点半」。开头是你那座桥下的小学放学，接着自行车铃一响，人就到了几百里外的河堤。",
      "你戴上耳机，又听了一遍。第四秒，有人在笑。你从来没在录音里听见自己笑成这样。",
    ],
    choices: [
      ["honest", "keep", "「这声留着，别发群里」", "「嗯，文件就你一份，我这儿一份。」过了一会儿，{NPC}把剪坏的那版也发来了。里头你一直在笑，河边的打气筒响了足足两分钟。你躲在被窝里听，笑得又跟第四秒一模一样。", { san: 1.2, peerFavor: 0.8 }],
      ["practical", "cut", "「能把我的声音剪掉吗？」", "新文件很快传来。原来你笑的那一小截，换成了两下清脆的敲击声。你问是什么。{NPC}拍了张照片，两根筷子，一只豁口的碗。旁边还摆着四个杯子，挨个试过。", { mindset: 0.5, peerFavor: 1 }],
    ],
  },
  print: {
    owner: "rival-gu", order: 2, title: "这条街你走过几遍",
    body: [
      "{NPC}给你出最后一道认街的题。照片裁得只剩一扇卷帘门，门上歪歪扭扭写了个「布」。你想起上回那张河堤照，一口咬定旁边是家修车铺。",
      "对面给你发来一张对勾。隔了一会儿又问：「你有没有觉得很怪？你连铺子旁边卖什么都知道，我连你校服什么颜色都常记错。」",
    ],
    choices: [
      ["honest", "sleeve", "拍张袖口给对方出题", "「灰的。」你把袖子卷起来，拍了张里子。「蓝的？」你又翻出刚入学的照片。{NPC}终于看明白了。「你能不能把袖子洗一洗？」你决定把这轮比分算成零比零。", { san: 1, peerFavor: 0.8 }],
      ["practical", "map", "凭记忆画一张河边的地图", "你画了二十来分钟。{NPC}接过去，拿红笔添了条小巷，就在修车铺背后。「我每天抄这条路上学。」你问怎么从来没拍过。「这条街上全是被子，晴天得弯着腰走。」", { reasoning: 0.5, peerFavor: 0.8, san: -0.5 }],
    ],
  },
};

function friendId(id: string, chapter: FriendChapter) {
  return `bondstory-${id}-external-friend-${chapter}`;
}

function friendEvent(chapter: FriendChapter, name: string | undefined, week: number): GameEvent {
  const scene = friendScenes[chapter];
  const id = scene.owner;
  const fill = (line: string) => name ? line.replaceAll("{NPC}", name) : line;
  return {
    id: friendId(id, chapter), phase: "weekly", label: id === "rival-he" ? "外校朋友 · 拼桌群" : "外省朋友 · 街拍群",
    title: scene.title, body: scene.body.map(fill), textVariables: name ? { NPC: name } : undefined,
    trigger: { earliestWeek: week, latestWeek: week }, visualNovel: true, concealConsequences: true,
    archive: { category: "人物关系", group: id === "rival-he" ? "外校朋友" : "外省朋友",
      clusterKey: `friends-${id}-${scene.order}`, variantKey: chapter, variantLabel: scene.title, order: scene.order,
      timingNote: scene.order === 1 ? "成为朋友后仍有来往" : "延续上回的选择，至少隔三周" },
    choices: scene.choices.map(([tone, key, title, result, effects]) => ({
      id: `rel-${tone}-external-friend-${key}-${id}`, title, result: fill(result), preview: "",
      effects: { ...effects, tags: [`外校友谊:${id}:${key}`] },
    })),
  };
}

export function externalFriendshipDeveloperEvents(candidates: RelationshipCandidate[]) {
  const present = new Set(candidates.map(({ rival }) => rival.id));
  return (Object.keys(friendScenes) as FriendChapter[]).filter(key => present.has(friendScenes[key].owner))
    .map(key => friendEvent(key, undefined, 1));
}

function makeEvent(candidate: RelationshipCandidate, chapter: Chapter, week: number, romantic: boolean): GameEvent {
  const { id, name, scope } = candidate.rival;
  const scene = scenes[id as ExternalId][chapter]!;
  const fill = (line: string) => line.replaceAll("{NPC}", name);
  return {
    id: chapterId(id, chapter), title: fill(scene.title), body: [fill(scene.body)],
    phase: "weekly", label: scope === "national" ? "外省 · 远一点的联系" : "外校 · 城里另一个路口",
    archive: { category: "人物关系", group: scope === "national" ? "外省相识与相处" : "外校相识与相处",
      clusterKey: `external-${scope}`, variantKey: chapter,
      variantLabel: { meet: "认识", talk: "继续来往", answer: "说清心意", day: "日常", visit: "跨城见面", silence: "联系变少" }[chapter],
      order: chapters.indexOf(chapter) + 1 },
    trigger: { earliestWeek: week, latestWeek: week }, visualNovel: true, concealConsequences: true,
    choices: scene.branches.filter(([kind]) => kind !== "talk-crush" || romantic).map(([kind, title, result]) => {
      const choiceId = kind === "talk-crush" ? `relationship-crush-${id}`
        : kind === "answer-date" ? `rel-date-external-${id}`
        : kind === "answer-friend" ? `relationship-friend-${id}`
        : `rel-${kind === "meet-pass" || kind === "silence-pause" || kind === "talk-space" ? "distance" : "honest"}-external-${kind}-${id}`;
      const distant = kind === "meet-pass" || kind === "silence-pause" || kind === "talk-space";
      return {
        id: choiceId, title, preview: "", result: fill(result),
        effects: { san: kind === "visit-meet" ? -0.8 : distant ? 0.5 : 0.8,
          peerFavor: kind === "visit-meet" ? 1.5 : distant ? 0 : 0.8,
          pocketMoney: kind === "visit-meet" ? -80 : undefined,
          tags: [`关系:${id}:外校:${chapter}`,
            ...(kind === "meet-keep" ? [externalContactTag(id)] : []),
            ...(kind === "day-keep" && scope === "national" ? [`外省见面计划:${id}`] : [])] },
      };
    }),
  };
}

type Context = Pick<RelationshipStoryContext, "week" | "playerGender" | "seed" | "relationships" | "resolvedEvents" | "storyTags"> & {
  candidates: RelationshipCandidate[];
  social: number;
  familySupport: number;
  pocketMoney: number;
  canGoOut?: boolean;
  roll: (key: string) => number;
};

const refusal = {
  "rival-he": "「我以为你要问我，那家面馆是不是我家开的。」{NPC}笑了一下，见你没笑，慢慢把攥在手里的小票抻平了。「对不起。我挺喜欢找你出来玩的，谈恋爱的话，我没往那儿想过。」车来了。你上了车，隔着玻璃还看得见那张被风吹得直抖的小票。坐过两站才想起，这趟车不到你家。",
  "rival-gu": "「我说在等你打电话，是真的。」{NPC}停了好一会儿。「可你刚才一说交往，我就想，万一哪天我特别想见你呢？我连周日晚上能不能拿到手机都不知道。」你问，那就是不愿意了？听筒里很轻地嗯了一声。你们照旧互道晚安。挂断以后，手机上跳出下周九点的提醒，你点开了，半天找不到取消重复的地方。",
};

function rejectedAnswer(candidate: RelationshipCandidate, week: number): GameEvent {
  const { id, name } = candidate.rival;
  const event = makeEvent(candidate, "answer", week, true);
  // Do not expose the roll in the invitation, in its wording, or in the
  // other branch. The fact that a refusal occurred belongs to the choice.
  return {
    ...event,
    archive: { ...event.archive, clusterKey: "confession-" + id, variantKey: "answer-rejected",
      variantLabel: "说清心意 · 对方不愿交往" },
    choices: event.choices.map(choice => choice.id !== "rel-date-external-" + id ? choice : {
      ...choice, id: "rel-rejected-external-" + id,
      result: refusal[id as ExternalId].replaceAll("{NPC}", name),
      effects: { san: -3, mindset: -1, tags: [...(choice.effects.tags ?? []), `关系:${id}:表白失败`] },
    }),
  };
}

function forEditor(candidate: RelationshipCandidate) {
  return { ...candidate, rival: { ...candidate.rival, name: "{NPC}" } };
}

export function externalRejectionDeveloperEvents(candidates: RelationshipCandidate[]) {
  return candidates.filter(({ rival }) => externalRelationshipProfile(rival.id))
    .map(candidate => rejectedAnswer(forEditor(candidate), 1));
}

function friendFollowUp(ctx: Context, candidate: RelationshipCandidate, relation: DeepRelationship) {
  const { id, name } = candidate.rival;
  const seen = (key: string) => ctx.resolvedEvents.includes(key);
  const recent = ctx.week - relation.lastMeaningfulWeek;
  if (!seen(chapterId(id, "talk")) || relation.meaningfulInteractions < 4 || relation.trust < 10 ||
      relation.estrangement >= 45 || recent < 0 || recent > 3) return null;
  const first = id === "rival-he" ? "timetable" : "record";
  const completed = seen(friendId(id, first));
  const prior = completed ? friendId(id, first)
    : chapterId(id, seen(chapterId(id, "answer")) ? "answer" : "talk");
  const since = ctx.storyTags.find(tag => tag.startsWith("event-week:" + prior + ":"));
  const previous = Number(since?.split(":").at(-1));
  if (!Number.isInteger(previous) || ctx.week - previous < 3 || relation.lastMeaningfulWeek <= previous) return null;
  if (!completed) return friendEvent(first, name, ctx.week);

  // The two follow-ups are alternatives. Once a branch has played, another
  // weekend with different leave arrangements cannot replay the other one.
  const chose = (key: string) => ctx.storyTags.includes(`外校友谊:${id}:${key}`);
  if (id === "rival-he") {
    if (seen(friendId(id, "table")) || seen(friendId(id, "desk"))) return null;
    if (chose("desks")) return friendEvent("desk", name, ctx.week);
    if (!chose("bus")) return null;
    const bothFree = ctx.canGoOut === true && ctx.familySupport >= 25 && ctx.roll(id + ":friend-release") < 0.55;
    if (bothFree) return friendEvent("table", name, ctx.week);
    return ctx.week - previous >= 6 ? friendEvent("desk", name, ctx.week) : null;
  }
  if (seen(friendId(id, "sound")) || seen(friendId(id, "print"))) return null;
  if (chose("sound")) return friendEvent("sound", name, ctx.week);
  return chose("print") ? friendEvent("print", name, ctx.week) : null;
}

export function nextExternalRelationshipEvent(ctx: Context): GameEvent | null {
  const hasPartner = Object.values(ctx.relationships).some((other) => other.route === "dating");
  for (const candidate of ctx.candidates) {
    const { id, scope } = candidate.rival;
    if (!externalRelationshipProfile(id)) continue;
    const relation = normalizeRelationship(ctx.relationships[id] ?? defaultRelationship(ctx.seed, id), ctx.seed, id);
    if (relation.route === "strained" || relation.route === "broken-up" || relation.friendshipBoundary) continue;
    if (relation.route === "dating" && candidate.gender === ctx.playerGender) continue;
    const seen = (chapter: Chapter) => ctx.resolvedEvents.includes(chapterId(id, chapter));
    const fledgedAt = (chapter: Chapter) => ctx.storyTags
      .filter((tag) => tag.startsWith(`event-week:${chapterId(id, chapter)}:`))
      .map((tag) => Number(tag.split(":").at(-1))).find(Number.isFinite);
    const gap = (chapter: Chapter, minimum: number) => {
      const occurred = fledgedAt(chapter);
      return occurred !== undefined && ctx.week - occurred >= minimum;
    };
    const longDistance = scope === "national";
    const canMeet = longDistance || ctx.canGoOut !== false;
    const canRomance = !hasPartner && candidate.gender !== ctx.playerGender;
    const inTouch = ctx.storyTags.includes(externalContactTag(id));
    if (canMeet && !inTouch && !seen("meet") && ctx.week >= (longDistance ? 26 : 19) && ctx.social >= (longDistance ? 48 : 44) &&
      ctx.roll(`${id}:meet`) < 0.36) return makeEvent(candidate, "meet", ctx.week, canRomance);
    if (!inTouch) continue;
    if (relation.route === "friend") {
      const story = friendFollowUp(ctx, candidate, relation);
      if (story) return story;
      continue;
    }
    if (canMeet && !seen("talk") && gap("meet", 3) && relation.meaningfulInteractions >= 2 &&
      ctx.week - relation.lastMeaningfulWeek <= 4) return makeEvent(candidate, "talk", ctx.week, canRomance);
    if (canMeet && canRomance && relation.route === "crush" && !seen("answer") && gap("talk", 3) &&
      relation.meaningfulInteractions >= 4 && relation.trust >= 12 && ctx.week - relation.lastMeaningfulWeek <= 3)
      return acceptsConfession(ctx, candidate, relation)
        ? makeEvent(candidate, "answer", ctx.week, true) : rejectedAnswer(candidate, ctx.week);
    if (canMeet && relation.route === "dating" && !seen("day") && gap("answer", 3) && ctx.week - relation.lastMeaningfulWeek <= 4)
      return makeEvent(candidate, "day", ctx.week, true);
    if (longDistance && ctx.canGoOut !== false && relation.route === "dating" && !seen("visit") && gap("day", 3) &&
      ctx.storyTags.includes(`外省见面计划:${id}`) && ctx.pocketMoney >= 80 && ctx.familySupport >= 45 &&
      ctx.week - relation.lastMeaningfulWeek <= 3 && ctx.roll(`${id}:visit`) < 0.35)
      return makeEvent(candidate, "visit", ctx.week, true);
    if (relation.route === "dating" && !seen("silence") && availableSilence(relation, ctx.week) >= 6)
      return makeEvent(candidate, "silence", ctx.week, true);
  }
  return null;
}

export function externalRelationshipDeveloperEvents(candidates: RelationshipCandidate[]) {
  return candidates.filter(({ rival }) => externalRelationshipProfile(rival.id))
    .flatMap((candidate) => chapters.filter((chapter) => chapter !== "visit" || candidate.rival.scope === "national")
      .map((chapter) => makeEvent(forEditor(candidate), chapter, 1, true)));
}
