import type { GameEvent } from "./game-data.ts";

export const noGiftId = "post-desk-gifts-keep";
export const passOnId = "post-desk-gifts-dictionary";
export const passFaustId = "post-desk-gifts-faust";

export const deskGifts: GameEvent = {
  id: "post-desk-gifts",
  phase: "ending",
  label: "高考后 · 返校",
  title: "这箱不卖",
  body: [
    "高考完回学校收东西，课桌已经排回了六列。班主任抱着一摞毕业照走进来，班长一声「起立」喊得太熟，连坐在讲台上捆书的人都站了起来。",
    "走廊里有人问，老师，这箱也卖废纸吗？班主任赶紧挤出去，把箱子抢了回来。上面写着「留给下届」，刚才不知谁往上头搁了两摞报纸，把字盖严了。",
    "照片传到你手里，班主任还在门口等，问还有谁想给学弟学妹留点东西。",
  ],
  visualNovel: true,
  concealConsequences: true,
  trigger: { earliestWeek: 105, latestWeek: 160 },
  archive: {
    category: "高考与后续人生",
    group: "毕业离校",
    clusterKey: "post-desk-gifts",
    order: 39,
    timingNote: "高考后返校收拾东西。红皮词典和《浮士德》只能传自己捡到、还留在抽屉里的那一本。",
  },
  choices: [
    {
      id: "post-desk-gifts-notes", title: "一本生物笔记", preview: "", effects: {},
      result: "你想把几处没画完的图补齐，翻到心脏那一页，认出「右心室」三个字是同桌的笔迹。那天你趴在桌上睡着了，醒来已经讲到肺循环。往后翻了十几页，还有好几处。你把本子搁在箱子里，又拿回来，往封面上添了同桌的名字。",
    },
    {
      id: "post-desk-gifts-refills", title: "一盒黑笔芯", preview: "", effects: {},
      result: "考前一晚，家里怕你写到一半没墨，买了整整一盒。你只换过一支。前桌趴在箱子边上数了数，从自己笔袋里摸出一支新的，给你凑齐了十支。你把纸盒两头的小舌头都掖好，放在最上面。",
    },
    {
      id: "post-desk-gifts-calculator", title: "一台旧计算器", preview: "", effects: {},
      result: "屏幕没亮。你正要把计算器收回去，物理老师从后头伸过一只手，拇指在电池盖上按了一下。零出来了。「还没给它垫张纸啊？」高一那会儿他就跟你说过。你当着他的面撕了半张草稿纸，叠了三折，垫好电池。这回放进箱子里，零还亮着。",
    },
    {
      id: "post-desk-gifts-ruler", title: "一把透明直尺", preview: "", effects: {},
      result: "尺子背面贴着一条白胶布，宽窄正好够遮住单词表里的中文。班主任以为是脏东西，揭起一个角。你拿英语书给他比了一下。他又把那个角按回去，问你还有胶布吗，他想给女儿也做一把。",
    },
    {
      id: passOnId, title: "一本红皮词典", preview: "", effects: {},
      result: "刚捡到它的时候，书脊上那道裂口还只够塞进一个指甲尖。现在你用手一托，整块红皮都往下坠。你去办公室借了卷宽胶带。两个人拉着才贴平，帮忙的老师腾不出手，用牙咬断了最后那一截。还能再传一届。",
    },
    {
      id: passFaustId, title: "《浮士德》", preview: "", effects: {},
      result: "书往箱子里一放，掉出来两张成绩条。班长捡起来，看了一眼，问这人怎么考了两回一模。你说你捡到这本书的时候，也想找个人问问。班长把两张纸对齐，刚要夹进去，你拦了一下。「分开夹。一张在前头，一张得翻到快完了才看见。」",
    },
    {
      id: noGiftId, title: "都带回家", preview: "", effects: {},
      result: "你把书包搁到膝盖上，使了点劲才拉好拉链。班主任问，拿得动吗？你说拿得动，站起来把书包背上。他点点头，伸手替你把肩带里卷进去的那块校服领子翻了出来。你背着这一包东西下了楼。",
    },
  ],
};
