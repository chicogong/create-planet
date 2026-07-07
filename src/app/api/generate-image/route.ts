import * as tencentcloud from "tencentcloud-sdk-nodejs";
import { NextResponse } from "next/server";
import COS from "cos-nodejs-sdk-v5";
import { v4 as uuidv4 } from "uuid";

const AiartClient = tencentcloud.aiart.v20221229.Client;

// 1. 初始化 COS 客户端
const cos = new COS({
    SecretId: process.env.TENCENT_SECRET_ID!,
    SecretKey: process.env.TENCENT_SECRET_KEY!,
});

import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

// Initialize Redis and Ratelimit only if credentials exist
const hasRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

const redis = hasRedis ? new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
}) : null;

// Create a new ratelimiter, that allows 2 requests per 1 minute
const ratelimit = redis ? new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(2, "1 m"),
  analytics: true,
}) : null;

export async function POST(req: Request) {
  try {
    // 拦截：基于 IP 的 Redis 分布式限流检查 (如果配置了 Redis)
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    
    if (ratelimit) {
        const { success } = await ratelimit.limit(ip);
        if (!success) {
            console.warn(`IP [${ip}] 触发了防刷限流！`);
            return NextResponse.json(
                { error: "魔法能量还在恢复中...请休息1分钟后再来画画吧！" }, 
                { status: 429 }
            );
        }
    } else {
        // 开源/本地模式下：如果没有配置 Redis，则跳过限流
        console.log("未配置 Upstash Redis，跳过限流检查 (仅建议在本地或私有化部署时使用)");
    }

    const { prompt, inputImage } = await req.json();

    // 2. 初始化 AI 生成客户端
    const clientConfig = {
      credential: {
        secretId: process.env.TENCENT_SECRET_ID!,
        secretKey: process.env.TENCENT_SECRET_KEY!,
      },
      region: "ap-guangzhou",
      profile: {
        httpProfile: {
          endpoint: "aiart.tencentcloudapi.com",
        },
      },
    };

    const client = new AiartClient(clientConfig);
    const params = {
      Prompt: prompt || "一座魔法森林里闪闪发光的童话小屋，迪士尼3D动画风格",
      InputImage: inputImage
    };

    console.log("正在调用腾讯云 SketchToImage API...");
    const res = await client.SketchToImage(params);
    
    if (!res.ResultImage) {
        throw new Error("腾讯云未返回生成的图片数据");
    }

    // 3. 将返回的 Base64 转为二进制 Buffer
    const imageBuffer = Buffer.from(res.ResultImage, 'base64');
    const filename = `illustrations/magic_${uuidv4()}.jpg`;

    console.log("正在将大图上传至 COS 存储桶...");
    
    // 4. 上传至之前建好的 COS Bucket
    await new Promise((resolve, reject) => {
        cos.putObject({
            Bucket: 'createplanet-1302045554',
            Region: 'ap-guangzhou',
            Key: filename,
            Body: imageBuffer,
            ContentType: 'image/jpeg'
        }, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });

    // 5. 拼接公有访问链接并返回给前端
    const imageUrl = `https://createplanet-1302045554.cos.ap-guangzhou.myqcloud.com/${filename}`;
    
    console.log("上传完成，图片链接:", imageUrl);
    return NextResponse.json({ imageUrl });

  } catch (err) {
    console.error("生成或上传出错:", err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
