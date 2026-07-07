import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(req: Request) {
  try {
    const { topic, type = '通用科普知识卡片' } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const openai = new OpenAI({
      apiKey: process.env.SILICONFLOW_API_KEY || 'dummy_key',
      baseURL: process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1',
    });

    const systemPrompt = `你是一个专业的儿童教育专家，负责为家长和老师制作高质量的“学习闪卡（Flashcards）”。
用户会提供一个主题（如：数学凑十法，英语词根 dict，情绪认知等）。
你需要生成 4 张知识卡片的内容。
请严格输出一个 JSON 对象，格式如下：
{
  "cards": [
    {
      "title": "卡片正面大标题（核心概念，不超过8个字）",
      "pinyin": "拼音、音标或英文单词（选填，适用于语文或英语词汇）",
      "content": "卡片背面知识点（精简易懂，口语化，适合儿童，约20-30字）",
      "example": "生动的例子或互动问题（如：你能举个例子吗？）"
    }
    // ...共 4 个对象
  ]
}
不要输出任何 Markdown 标记或多余的解释，只输出合法的 JSON 文本。不要包含 \`\`\`json 标签。`;

    const response = await openai.chat.completions.create({
      model: 'Qwen/Qwen2.5-7B-Instruct',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `请为主题【${topic}】生成 4 张卡片。卡片类型偏向：${type}。` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const resultText = response.choices[0]?.message?.content || '{"cards":[]}';
    let data;
    try {
      data = JSON.parse(resultText);
    } catch {
      // Fallback regex if it outputs markdown code blocks
      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      data = jsonMatch ? JSON.parse(jsonMatch[0]) : { cards: [] };
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error generating cards:', error);
    const message = error instanceof Error ? error.message : 'Failed to generate cards';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
