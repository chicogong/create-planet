import type { Metadata } from "next";
import LearningKitStudio from "@/components/LearningKitStudio";

export const metadata: Metadata = {
  title: "Create Planet | 今晚可用的家庭探索包",
  description: "选择年龄、玩法与兴趣，得到一页能打印、也能在手机上玩的亲子探索包。",
};

export default function Home() {
  return <LearningKitStudio />;
}
