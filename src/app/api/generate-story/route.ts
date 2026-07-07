import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: Request) {
  try {
    // 动态初始化 OpenAI 客户端，避免 Next.js 在 Vercel 构建时因找不到环境变量而报错
    const openai = new OpenAI({
      apiKey: process.env.SILICONFLOW_API_KEY || "dummy-key-for-build",
      baseURL: process.env.SILICONFLOW_API_URL,
    });

    const { prompt } = await req.json();

    const systemPrompt = `你是一个充满想象力的儿童绘本作家。请根据用户提供的画面描述，写一段适合 5-8 岁儿童阅读的睡前故事短语（约 3-4 句话）。
请返回双语格式，先输出生动的中文，空一行，再输出对应的浅显易懂的英文。
语气要温馨、充满魔法感，能够激发孩子的好奇心。`;

    console.log("正在请求 SiliconFlow Qwen2.5-7B 模型...");
    
    const response = await openai.chat.completions.create({
      model: "Qwen/Qwen2.5-7B-Instruct",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `画面描述：${prompt || "一座魔法森林里闪闪发光的童话小屋"}` },
      ],
      temperature: 0.7,
      max_tokens: 300,
    });

    const story = response.choices[0]?.message?.content || "很久很久以前...";
    console.log("故事生成成功！");

    return NextResponse.json({ story });

  } catch (err) {
    console.error("生成故事失败:", err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
