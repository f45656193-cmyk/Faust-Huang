import type { GameEvent } from "./game-data.ts";
import { normalMemory, type ExamMemory } from "./exam-memory.ts";

const chapters: Record<string, Pick<GameEvent, "title" | "body" | "choices"> & { when: string }> = {
  paper: {
    title: "光荣榜要换了",
    when: "高一压线进队，升高二后回到学校",
    body: [
      "宣传栏里的红纸晒成了肉色。年级组叫你跟学弟去换，小孩拿着美工刀，照名字一个个裁，说拿回去贴在竞赛教室后头。轮到你的时候，纸粘在玻璃上，姓和名分了家。",
      "「你留着吧，反正明年还有你。」",
      "你也这么说过。上届那个学长就蹲在你现在蹲的地方，低头拿指甲刮胶。第二年他没进。你们最后一次说话，还是找他要打印机密码。",
    ],
    choices: [
      { id: "breath-admit", title: "「我差点就没进。」", preview: "",
        result: "你比了个数，说再错一道也许就轮到别人了。他说他知道，去年的分数表他有。你抬头看他。他忙补了一句，网上下的。过了会儿，他把那半个姓从刀片上揭下来，贴回你手背上。", effects: { san: 1, social: 1, tags: ["揭下半个姓"] } },
      { id: "breath-keep", title: "「那给我留块地方。」", preview: "",
        result: "「多大？」他还真拿手比了比。你说起码给我留张全身照的位置。你俩笑得不行。晚饭后独自经过那儿，新换的红纸平平整整，你退到花坛边，挑了个从校门口就能看见的地方。", effects: { mindset: 1.4, san: -1, tags: ["预订光荣榜"] } },
    ],
  },
  numb: {
    title: "帮我看一下",
    when: "短期接连失利，对名次渐渐迟钝",
    body: [
      "「帮我看一下。」你把饭卡递给同桌。",
      "他从贴成绩那堆人里挤出来，问你怎么连饭卡都给他。你自己也奇怪。刚才想的是让他帮忙看一眼名次，嘴里说的也是这句话，手倒挺自觉，已经从裤兜里摸了张卡出来。",
      "他说了个数。你说哦。过一会儿他又说了一遍，以为你没听清。",
    ],
    choices: [
      { id: "breath-stay", title: "再去看一眼", preview: "",
        result: "这回你顺着表头一格格往下找，想看看还有谁跟你一样。看到一个熟人的名字排在下面，你居然松了口气。那人就在你背后，踮着脚，热气呼在你后颈上。你往旁边让了一点。", effects: { san: -1.5, mindset: 0.6, tags: ["让了半步"] } },
      { id: "breath-go", title: "「给我带个饼。」", preview: "",
        result: "同桌顺手把卡揣回去，走到楼梯口又喊，甜的咸的？你这才想起中午的饼还在桌肚里。晚上两个饼摞在一块儿，上面那个还热。你掰开吃，掉了一腿的芝麻。", effects: { san: 2, mindset: -0.4, tags: ["买重了的饼"] } },
    ],
  },
  miss: {
    title: "倒数第二排",
    when: "近期模拟成绩不错，正式比赛失利后回校",
    body: [
      "你在办公室等人，听见一位来送材料的外校老师讲那天监考的笑话。有个学生收卷还攥着答题卡不松手，老师说同学，别紧张，你看我，我又不吃人。那学生就抬头看着他，一双眼睛一直睁着，吓得他也不敢松手。",
      "大家笑完了。老师又说，也不知道那孩子最后考得怎么样。你这才听出来他的声音。",
    ],
    choices: [
      { id: "breath-redo", title: "「是我，老师。」", preview: "",
        result: "他放下杯子，你俩都挺尴尬。你说当时有道题想不起来涂没涂，能不能让我看一眼空白卷。他说哪还留着，拿圆珠笔在废信封上给你画了个考场。你指给他看，倒数第二排，靠过道那个。", effects: { san: -1, reasoning: 0.5, tags: ["认了座位"] } },
      { id: "breath-stand", title: "去门外等", preview: "",
        result: "走廊尽头有面仪容镜。你照着镜子试了一下那双眼睛，觉得那老师学得一点也不像。镜子上方贴着去年优秀毕业生的照片，你往前靠了靠，把自己的头摆到最后一排两个人中间。", effects: { san: 1.2, tags: ["站进合影"] } },
    ],
  },
  quiet: {
    title: "提前五分钟",
    when: "平时心态偏低，大考时却静下心来",
    body: [
      "进考场前你上了三趟厕所，第三趟连水龙头都没好意思开。奇怪的是，卷子一发下来，最叫人受不了的倒是前排校服领子折进去一角。你盯着看了好一会儿，很想替人家翻出来。",
      "几天过去，能想起来的题已经不多了。午休趴在桌上，眼前老有那么一小块白。",
    ],
    choices: [
      { id: "breath-collar", title: "告诉同桌", preview: "",
        result: "同桌把自己的领子塞进去一角，扭过头来问，是这样吗？你伸手替他翻好。他又塞进去。第三回你直接按住他后脑勺，两张桌子撞在一起，值班老师从后门探进来半个身子。", effects: { san: 1, peerFavor: 1, tags: ["翻领子"] } },
      { id: "breath-sleep", title: "换一边趴", preview: "",
        result: "左耳贴住胳膊，能听到心跳。你数到后来睡着了，醒来胳膊麻得连笔都抓不住。黑板已经抄满了，你用左手在本子上歪歪扭扭地写了个日期，低头看，又写成了考试那天。", effects: { san: 2, mindset: -0.3, tags: ["睡过半节课"] } },
    ],
  },
  again: {
    title: "这次我知道",
    when: "受挫后，靠后来的考试重新找回把握",
    body: [
      "上回考砸以后，有几天你最怕别人拿着题过来。听到拖椅子的声音就起身倒水，有一下午，光是厕所你就去了四趟。",
      "今天又有人拖了把椅子过来。你刚看过成绩，正想找个人说话，没等人家开口就把水杯挪开了。",
      "「借你这儿睡一会儿行吗？我那儿晒。」",
    ],
    choices: [
      { id: "breath-share", title: "「我这回考得挺好的。」", preview: "",
        result: "「知道。你刚才进门走路就不一样。」他把书包垫在脸下面，手往下一伸，准确无误地学了你甩校服袖子的样子。你试了试，平时这么走还挺费劲。", effects: { mindset: 1.1, social: 0.5, tags: ["甩袖子"] } },
      { id: "breath-water", title: "去他那儿坐", preview: "",
        result: "确实晒。桌面热得可以摊饼，旁边墙上贴着一张课程表，周五最后一节他画了只鸡腿。你在旁边添了碗饭。回来的时候他还没醒，你把水杯底下那一圈湿印子擦了。", effects: { san: 1.5, tags: ["周五加饭"] } },
    ],
  },
  bun: {
    title: "他还记得",
    when: "曾让同桌带饼，后来又考得顺利",
    body: [
      "刚下课，同桌照例摊开手来。你问他干什么。",
      "「你不是一发成绩就要吃饼吗？」",
      "你说这回考得还行。他哦了一声，把手收回去。过了一会儿又伸过来，「那这回你给我带一个行吗？」",
    ],
    choices: [
      { id: "breath-buy", title: "甜的咸的？", preview: "",
        result: "他说咸的。等你排到窗口，咸的早卖完了。你只好买了个甜的，顺了小半袋榨菜。回去时他已经趴下了，手从校服底下摸出来，先把那袋榨菜拿了进去。", effects: { peerFavor: 1.5, tags: ["轮到我带饭"] } },
      { id: "breath-two", title: "一起去吧", preview: "",
        result: "你俩在楼梯上碰到好几拨回教室的人。他走得很慢，你也跟着慢下来。等最后一拨人走完，他报了个数。你先以为是饭卡余额，嗯了一声。又下了半层楼才听懂。", effects: { san: -0.5, social: 1.5, tags: ["一起下楼买饼"] } },
    ],
  },
};

export function examStoryCatalog(): GameEvent[] {
  return Object.entries(chapters).map(([key, { when, ...scene }], order) => ({
    ...scene, id: "breath-" + key, phase: "weekly", label: "交卷以后",
    archive: { category: "赛事与考试", group: "交卷以后", order, timingNote: when },
    concealConsequences: true, visualNovel: true, inspiration: "原创",
    trigger: { earliestWeek: 5, latestWeek: 110 },
  }));
}

export function nextExamStory(input: {
  week: number; secondSchoolWeek: number; inSchool: boolean; ordinaryClass: boolean;
  memory?: ExamMemory; resolved: readonly string[]; tags: readonly string[];
}) {
  const { week, secondSchoolWeek, inSchool, ordinaryClass, memory, resolved, tags } = input;
  if (!inSchool || !memory || week < 5 || week > 110) return null;
  const m = normalMemory(memory);
  const recently = (when: number, span: number) => when > 0 && week > when && week <= when + span;
  const bunWeek = Number(tags.find(t => t.startsWith("tag-week:买重了的饼:"))?.split(":").at(-1));
  const recovered = m.lastRecovery > m.lastMiss;
  const eligible: Record<string, boolean> = {
    paper: m.narrowWeek > 0 && m.narrowWeek < secondSchoolWeek && week >= secondSchoolWeek && week < secondSchoolWeek + 12,
    quiet: ordinaryClass && recently(m.quietWeek, 8),
    miss: recently(m.freezeWeek, 10),
    numb: ordinaryClass && m.streak >= 2 && m.numb > 0.19 && recently(m.lastMiss, 4),
    again: ordinaryClass && recovered && recently(m.lastRecovery, 3) && !tags.includes("买重了的饼"),
    bun: ordinaryClass && recovered && tags.includes("买重了的饼") && week >= bunWeek + 3 &&
      m.lastRecovery > bunWeek && recently(m.lastRecovery, 5),
  };
  return examStoryCatalog().find(e => eligible[e.id.slice(7)] && !resolved.includes(e.id)) ?? null;
}
