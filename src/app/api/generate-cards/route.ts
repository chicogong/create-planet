import { NextResponse } from "next/server";
import {
  AGE_GROUPS,
  FORMAT_IDS,
  INTERESTS,
  type AgeGroup,
  type Interest,
  type KitFormat,
  createCuratedKit,
  getFormatFromSkill,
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

  const body = input as { ageGroup?: unknown; format?: unknown; skill?: unknown; interest?: unknown };
  const requestedFormat = isAllowed(FORMAT_IDS, body.format)
    ? body.format
    : getFormatFromSkill(body.skill);
  if (
    !isAllowed(AGE_GROUPS, body.ageGroup) ||
    !requestedFormat ||
    !isAllowed(INTERESTS, body.interest)
  ) {
    return NextResponse.json({ error: "请选择有效的年龄、玩法和兴趣主题。" }, { status: 400 });
  }

  const ageGroup = body.ageGroup as AgeGroup;
  const format = requestedFormat as KitFormat;
  const interest = body.interest as Interest;
  return NextResponse.json(createCuratedKit(ageGroup, format, interest));
}
