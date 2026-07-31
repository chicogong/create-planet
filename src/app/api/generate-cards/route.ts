import { NextResponse } from "next/server";
import {
  AGE_GROUPS,
  INTERESTS,
  SKILLS,
  type AgeGroup,
  type Interest,
  type Skill,
  createCuratedKit,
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
  return NextResponse.json(createCuratedKit(ageGroup, skill, interest));
}
