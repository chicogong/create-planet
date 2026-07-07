import CreatorWorkspace from "@/components/CreatorWorkspace";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Planet | 魔法创造星球",
  description: "A local-first magical canvas for kids.",
};

export default function Home() {
  return <CreatorWorkspace />;
}
