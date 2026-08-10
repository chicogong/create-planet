export const AGE_GROUPS = ["4-5 岁", "6-7 岁", "8-9 岁"] as const;
export const INTERESTS = ["恐龙", "太空", "动物"] as const;

export const KIT_FORMATS = [
  {
    id: "observation-hunt",
    label: "找一找",
    title: "观察寻宝单",
    description: "找、圈、比较，再去真实环境里发现线索。",
    skill: "观察力",
  },
  {
    id: "number-route",
    label: "数一数",
    title: "数感路线图",
    description: "沿着故事路线完成数量、比较和规律任务。",
    skill: "数感",
  },
  {
    id: "logic-cards",
    label: "想一想",
    title: "逻辑推理卡",
    description: "排序、判断条件和解释原因，可以剪下来摆一摆。",
    skill: "逻辑力",
  },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number];
export type Interest = (typeof INTERESTS)[number];
export type KitFormat = (typeof KIT_FORMATS)[number]["id"];
export type Skill = (typeof KIT_FORMATS)[number]["skill"];

export type LearningCard = {
  id: string;
  title: string;
  prompt: string;
  choices: [string, string, string];
  answer: number;
  parentTip: string;
  icon: string;
};

export type PrintableActivity = LearningCard & {
  instruction: string;
  responseLabel: string;
};

export type LearningKit = {
  id: string;
  title: string;
  subtitle: string;
  ageGroup: AgeGroup;
  format: KitFormat;
  formatTitle: string;
  skill: Skill;
  interest: Interest;
  durationMinutes: number;
  activities: PrintableActivity[];
  cards: LearningCard[];
  source: "curated";
};

type ThemeProfile = {
  icon: string;
  place: string;
  collection: string;
  hero: string;
  friend: string;
  outsider: string;
  homeShape: string;
  steps: [string, string, string];
  cause: string;
  causeChoices: [string, string, string];
};

const THEMES: Record<Interest, ThemeProfile> = {
  恐龙: {
    icon: "🦕",
    place: "化石营地",
    collection: "枚化石",
    hero: "三角龙",
    friend: "霸王龙",
    outsider: "宇航员",
    homeShape: "像恐龙蛋一样椭圆",
    steps: ["发现脚印", "沿着脚印前进", "找到恐龙巢穴"],
    cause: "营地的地面盖上了一层灰，最可能发生了什么？",
    causeChoices: ["火山喷发了", "月亮升起来了", "汽车按了喇叭"],
  },
  太空: {
    icon: "🚀",
    place: "月球基地",
    collection: "块能量晶体",
    hero: "探测车",
    friend: "小火箭",
    outsider: "潜水艇",
    homeShape: "像星球一样圆",
    steps: ["检查燃料", "关闭舱门", "点火升空"],
    cause: "基地的太阳能板没有发电，最可能是什么原因？",
    causeChoices: ["被阴影挡住了", "宇航员穿上靴子", "火箭涂成红色"],
  },
  动物: {
    icon: "🐼",
    place: "森林观察站",
    collection: "份动物食物",
    hero: "小熊猫",
    friend: "长颈鹿",
    outsider: "机器人",
    homeShape: "像鸟巢一样圆",
    steps: ["找到动物脚印", "观察脚印方向", "发现喝水地点"],
    cause: "小鸟都躲进树叶里，最可能发生了什么？",
    causeChoices: ["开始下雨了", "河水变甜了", "石头在唱歌"],
  },
};

const AGE_NUMBERS: Record<AgeGroup, { first: number; second: number; compare: number; reading: string }> = {
  "4-5 岁": { first: 2, second: 1, compare: 4, reading: "一次只做一步" },
  "6-7 岁": { first: 8, second: 4, compare: 12, reading: "检查两个条件" },
  "8-9 岁": { first: 24, second: 7, compare: 36, reading: "解释你的方法" },
};

export const FORMAT_IDS = KIT_FORMATS.map((format) => format.id) as KitFormat[];

export function getFormat(format: KitFormat) {
  return KIT_FORMATS.find((item) => item.id === format) ?? KIT_FORMATS[0];
}

export function getFormatFromSkill(skill: unknown): KitFormat | null {
  return KIT_FORMATS.find((item) => item.skill === skill)?.id ?? null;
}

function observationActivities(ageGroup: AgeGroup, interest: Interest): PrintableActivity[] {
  const theme = THEMES[interest];
  const age = AGE_NUMBERS[ageGroup];
  const older = ageGroup === "8-9 岁";

  return [
    {
      id: `observation-${ageGroup}-${interest}-1`,
      icon: theme.icon,
      title: `谁不属于${theme.place}？`,
      instruction: "观察三个角色，把不属于这里的一个圈出来。",
      prompt: `${theme.hero}、${theme.friend}和${theme.outsider}，谁不属于${theme.place}？`,
      choices: [theme.hero, theme.friend, theme.outsider],
      answer: 2,
      responseLabel: "我发现：________________",
      parentTip: "先请孩子说共同点，再说不同点。",
    },
    {
      id: `observation-${ageGroup}-${interest}-2`,
      icon: "🔎",
      title: "回家继续找",
      instruction: `在家里找 ${older ? 3 : 2} 个符合线索的东西，并画下来。`,
      prompt: `找到${theme.homeShape}的物品。${older ? "它们还有哪些不同？" : "指给家长看。"}`,
      choices: ["找到了", "需要提示", "换个线索"],
      answer: 0,
      responseLabel: "画在这里：________________",
      parentTip: "接受孩子意料之外但能说清理由的答案。",
    },
    {
      id: `observation-${ageGroup}-${interest}-3`,
      icon: "🧭",
      title: older ? "把线索分成两组" : "记住两个线索",
      instruction: older ? "自己确定一种分类方法，并说明理由。" : "看 10 秒，再遮住纸说出你记得的角色。",
      prompt: `${theme.place}里有 ${theme.hero}、${theme.friend}和 ${age.compare} ${theme.collection}。`,
      choices: [theme.hero, theme.friend, `${age.compare} ${theme.collection}`],
      answer: 2,
      responseLabel: older ? "我的分法：________________" : "我记得：________________",
      parentTip: older ? "追问是否还有第二种分法。" : "记住一项也值得肯定，再一起看一次。",
    },
  ];
}

function numberActivities(ageGroup: AgeGroup, interest: Interest): PrintableActivity[] {
  const theme = THEMES[interest];
  const age = AGE_NUMBERS[ageGroup];
  const total = age.first + age.second;
  const left = age.first - age.second;

  return [
    {
      id: `number-${ageGroup}-${interest}-1`,
      icon: theme.icon,
      title: "第一站 · 收集",
      instruction: "沿路线前进，把两次找到的数量合在一起。",
      prompt: `先找到 ${age.first} ${theme.collection}，又找到 ${age.second} ${theme.collection}，一共有多少？`,
      choices: [`${total - 1}`, `${total}`, `${total + 1}`],
      answer: 1,
      responseLabel: "我的算式：________________",
      parentTip: ageGroup === "4-5 岁" ? "用积木摆出两个数量。" : "请孩子说出先算什么。",
    },
    {
      id: `number-${ageGroup}-${interest}-2`,
      icon: "🗺️",
      title: "第二站 · 分配",
      instruction: "用画圈、划线或算式解决问题。",
      prompt: `${theme.hero}有 ${age.first} ${theme.collection}，送给${theme.friend} ${age.second} 份，还剩多少？`,
      choices: [`${left}`, `${left + 1}`, `${age.first}`],
      answer: 0,
      responseLabel: "还剩：________",
      parentTip: "让孩子选择画图或心算，不规定唯一方法。",
    },
    {
      id: `number-${ageGroup}-${interest}-3`,
      icon: "🏁",
      title: "终点 · 找规律",
      instruction: age.reading,
      prompt: ageGroup === "4-5 岁" ? "1、2、1、2，接下来是哪一个？" : ageGroup === "6-7 岁" ? "2、4、6、8，下一站是多少？" : "3、6、12、24，下一站是多少？说说规律。",
      choices: ageGroup === "4-5 岁" ? ["1", "2", "3"] : ageGroup === "6-7 岁" ? ["9", "10", "12"] : ["27", "36", "48"],
      answer: ageGroup === "8-9 岁" ? 2 : ageGroup === "6-7 岁" ? 1 : 0,
      responseLabel: "规律是：________________",
      parentTip: "答案之后再问一句：你怎么知道的？",
    },
  ];
}

function logicActivities(ageGroup: AgeGroup, interest: Interest): PrintableActivity[] {
  const theme = THEMES[interest];
  const age = AGE_NUMBERS[ageGroup];
  const older = ageGroup === "8-9 岁";

  return [
    {
      id: `logic-${ageGroup}-${interest}-1`,
      icon: "✂️",
      title: "把行动排好顺序",
      instruction: "剪下或写下序号，排成合理顺序。",
      prompt: theme.steps.join(" → "),
      choices: theme.steps,
      answer: 0,
      responseLabel: "顺序：____ → ____ → ____",
      parentTip: "故意换错两个步骤，请孩子找出问题。",
    },
    {
      id: `logic-${ageGroup}-${interest}-2`,
      icon: theme.icon,
      title: "按条件找到它",
      instruction: older ? "同时检查三个条件。" : "逐条检查两个条件。",
      prompt: `要找一个属于${theme.place}、不是${theme.outsider}${older ? `、并且带着 ${age.compare} ${theme.collection}` : ""}的角色。`,
      choices: [theme.hero, theme.outsider, "都不是"],
      answer: 0,
      responseLabel: "我选：________　因为：________________",
      parentTip: "请孩子每读一个条件，就排除一个不合适的答案。",
    },
    {
      id: `logic-${ageGroup}-${interest}-3`,
      icon: "💡",
      title: "找到最可能的原因",
      instruction: older ? "选择后，再补充一个也可能成立的原因。" : "选择最可能的原因，并说一句理由。",
      prompt: theme.cause,
      choices: theme.causeChoices,
      answer: 0,
      responseLabel: "因为：____________________________",
      parentTip: "区分“最可能”和“唯一可能”，鼓励提出其他解释。",
    },
  ];
}

export function createCuratedKit(ageGroup: AgeGroup, format: KitFormat, interest: Interest): LearningKit {
  const formatData = getFormat(format);
  const activities = format === "observation-hunt"
    ? observationActivities(ageGroup, interest)
    : format === "number-route"
      ? numberActivities(ageGroup, interest)
      : logicActivities(ageGroup, interest);

  return {
    id: `${format}-${ageGroup}-${interest}`,
    title: `${interest} · ${formatData.title}`,
    subtitle: `为 ${ageGroup}孩子准备的 ${formatData.skill} 家庭探索`,
    ageGroup,
    format,
    formatTitle: formatData.title,
    skill: formatData.skill,
    interest,
    durationMinutes: ageGroup === "8-9 岁" ? 12 : 8,
    activities,
    cards: activities.map((activity) => ({
      id: activity.id,
      title: activity.title,
      prompt: activity.prompt,
      choices: activity.choices,
      answer: activity.answer,
      parentTip: activity.parentTip,
      icon: activity.icon,
    })),
    source: "curated",
  };
}

export function isLearningKit(value: unknown): value is LearningKit {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<LearningKit>;
  return Boolean(
    typeof candidate.title === "string" &&
      AGE_GROUPS.includes(candidate.ageGroup as AgeGroup) &&
      FORMAT_IDS.includes(candidate.format as KitFormat) &&
      INTERESTS.includes(candidate.interest as Interest) &&
      Array.isArray(candidate.activities) &&
      candidate.activities.length === 3 &&
      Array.isArray(candidate.cards) &&
      candidate.cards.length === 3,
  );
}
