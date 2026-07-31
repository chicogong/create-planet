import type { Metadata } from "next";
import LearningKitStudio from "@/components/LearningKitStudio";

export const metadata: Metadata = {
  title: "爱创工坊 | 为孩子定制今天的探索任务",
  description: "选择年龄、能力与兴趣，生成一套能打印、也能马上玩的亲子学习任务。",
};

export default function Home() {
  return <LearningKitStudio />;
}
