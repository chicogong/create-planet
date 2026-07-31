import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  AGE_GROUPS,
  INTERESTS,
  SKILLS,
  type AgeGroup,
  type Interest,
  type Skill,
  createSampleKit,
  isLearningKit,
} from "@/lib/learning-kit";

const MAX_INPUT_LENGTH = 24;

function isAllowed<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return typeof value === "string" && value.length <= MAX_INPUT_LENGTH && values.includes(value);
}

export async function POST(request: Request) {
  let input: unknown;

  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "请求内容不是有效的 JSON。" }, { status: 400 });
  }

  const body = input as { ageGroup?: unknown; skill?: unknown; interest?: unknown };
  if (
    !isAllowed(AGE_GROUPS, body.ageGroup) ||
    !isAllowed(SKILLS, body.skill) ||
    !isAllowed(INTERESTS, body.interest)
  ) {
    return NextResponse.json({ error: "请选择有效的年龄、能力和兴趣主题。" }, { status: 400 });
  }

  const ageGroup = body.ageGroup as AgeGroup;
  const skill = body.skill as Skill;
  const interest = body.interest as Interest;
  const apiKey = process.env.SILICONFLOW_API_KEY;

  if (!apiKey) {
    return NextResponse.json(createSampleKit(ageGroup, skill, interest));
  }

  try {
    const openai = new OpenAI({
      apiKey,
      baseURL: process.env.SILICONFLOW_API_URL || "https://api.siliconflow.cn/v1",
      maxRetries: 0,
      timeout: 15_000,
    });
    const response = await openai.chat.completions.create({
      model: "Qwen/Qwen2.5-7B-Instruct",
      temperature: 0.6,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `你是儿童游戏化学习设计师。生成一套 4 题、约 8 分钟完成的亲子学习任务。\n严格返回 JSON：{"title":"不超过12字","subtitle":"不超过28字","durationMinutes":8,"cards":[{"id":"card-1","title":"不超过6字","prompt":"清楚、具体的问题","choices":["选项1","选项2","选项3"],"answer":0,"parentTip":"一句不制造焦虑的陪伴建议","icon":"单个emoji"}]}。\nanswer 必须是 0、1、2 之一。内容适龄、安全，不使用考试、提分、领先等焦虑表达，不要求儿童提供个人信息。只输出 JSON。`,
        },
        {
          role: "user",
          content: `年龄：${ageGroup}；练习能力：${skill}；孩子兴趣：${interest}。让题目与兴趣自然结合。`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content;
    const parsed = raw ? JSON.parse(raw) : null;
    if (!isLearningKit(parsed)) {
      throw new Error("模型返回的数据结构不完整");
    }

    return NextResponse.json({
      ...parsed,
      ageGroup,
      skill,
      interest,
      source: "ai",
    });
  } catch (error) {
    console.warn("Falling back to a curated learning kit", error);
    return NextResponse.json(createSampleKit(ageGroup, skill, interest));
  }
}
