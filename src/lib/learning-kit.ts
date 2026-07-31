export const AGE_GROUPS = ["4-5 岁", "6-7 岁", "8-9 岁"] as const;
export const SKILLS = ["观察力", "数感", "逻辑力"] as const;
export const INTERESTS = ["恐龙", "太空", "动物", "汽车", "童话"] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number];
export type Skill = (typeof SKILLS)[number];
export type Interest = (typeof INTERESTS)[number];

export type LearningCard = {
  id: string;
  title: string;
  prompt: string;
  choices: [string, string, string];
  answer: number;
  parentTip: string;
  icon: string;
};

export type LearningKit = {
  title: string;
  subtitle: string;
  ageGroup: AgeGroup;
  skill: Skill;
  interest: Interest;
  durationMinutes: number;
  cards: LearningCard[];
  source: "ai" | "curated";
};

const ICONS: Record<Interest, string[]> = {
  恐龙: ["🦕", "🦖", "🥚", "🌋"],
  太空: ["🚀", "🪐", "🌙", "⭐"],
  动物: ["🐼", "🦊", "🐳", "🦉"],
  汽车: ["🚗", "🚕", "🚙", "🏁"],
  童话: ["🏰", "🧚", "🐉", "👑"],
};

const SAMPLE_PROMPTS: Record<Skill, Array<Omit<LearningCard, "id" | "icon">>> = {
  观察力: [
    { title: "找出不同", prompt: "哪一个和另外两个不属于同一类？", choices: ["会飞", "有翅膀", "住在水里"], answer: 2, parentTip: "请孩子说出判断依据，比答对更重要。" },
    { title: "看清顺序", prompt: "从小到大排列，应该先选哪一个？", choices: ["最大的", "最小的", "中间的"], answer: 1, parentTip: "可以让孩子用手比画大小。" },
    { title: "发现规律", prompt: "红、蓝、红、蓝，接下来是什么？", choices: ["红", "蓝", "绿"], answer: 0, parentTip: "答完后邀请孩子自己创造一个规律。" },
    { title: "记住位置", prompt: "宝物先在左边，再移到右边。现在在哪里？", choices: ["左边", "右边", "中间"], answer: 1, parentTip: "用家里的小物件再玩一次位置游戏。" },
  ],
  数感: [
    { title: "数一数", prompt: "2 个朋友又来了 1 个，一共有几个？", choices: ["2", "3", "4"], answer: 1, parentTip: "让孩子摆出 2 个物品，再增加 1 个。" },
    { title: "谁更多", prompt: "一边有 3 个，另一边有 5 个，哪边更多？", choices: ["3 个", "5 个", "一样多"], answer: 1, parentTip: "把两组物品一一配对，看哪组有剩余。" },
    { title: "补到五", prompt: "已经有 2 个，还需要几个才能到 5 个？", choices: ["2", "3", "4"], answer: 1, parentTip: "伸出 5 根手指，弯下 2 根帮助理解。" },
    { title: "下一站", prompt: "从 1 开始每次加 2：1、3、5，下一站是？", choices: ["6", "7", "8"], answer: 1, parentTip: "年龄较小时，可以在纸上画点数。" },
  ],
  逻辑力: [
    { title: "按条件选", prompt: "要找一个会飞、不是鸟的朋友，应该选谁？", choices: ["蝴蝶", "企鹅", "小猫"], answer: 0, parentTip: "引导孩子逐条检查两个条件。" },
    { title: "找到原因", prompt: "地面湿了，最可能发生了什么？", choices: ["刚下过雨", "太阳出来了", "风停了"], answer: 0, parentTip: "鼓励孩子说出其他也可能成立的原因。" },
    { title: "安排路线", prompt: "先穿鞋，再出门。现在还没穿鞋，下一步做什么？", choices: ["回家", "穿鞋", "跑步"], answer: 1, parentTip: "用孩子熟悉的起床流程再排一次顺序。" },
    { title: "排除一个", prompt: "只有一个盒子没有宝物。打开有宝物的两个后，宝物不在哪？", choices: ["剩下的盒子", "打开的盒子", "两个地方都有"], answer: 0, parentTip: "用三个杯子和小积木现场演示。" },
  ],
};

export function createCuratedKit(ageGroup: AgeGroup, skill: Skill, interest: Interest): LearningKit {
  return {
    title: `${interest}探索任务`,
    subtitle: `为 ${ageGroup}孩子准备的 ${skill} 小挑战`,
    ageGroup,
    skill,
    interest,
    durationMinutes: 8,
    source: "curated",
    cards: SAMPLE_PROMPTS[skill].map((card, index) => ({
      ...card,
      id: `${skill}-${interest}-${index + 1}`,
      icon: ICONS[interest][index],
    })),
  };
}

export function isLearningKit(value: unknown): value is Omit<LearningKit, "source"> {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<LearningKit>;
  return Boolean(
    typeof candidate.title === "string" &&
      typeof candidate.subtitle === "string" &&
      Array.isArray(candidate.cards) &&
      candidate.cards.length === 4 &&
      candidate.cards.every((card) =>
        card &&
        typeof card.id === "string" &&
        typeof card.title === "string" &&
        typeof card.prompt === "string" &&
        Array.isArray(card.choices) &&
        card.choices.length === 3 &&
        card.choices.every((choice) => typeof choice === "string") &&
        Number.isInteger(card.answer) &&
        card.answer >= 0 &&
        card.answer <= 2 &&
        typeof card.parentTip === "string" &&
        typeof card.icon === "string",
      ),
  );
}
