import { Home } from "@/components/home";
import { BlogPreview } from "@/components/blog-preview";
export default function Page() {
  return <Home news={<BlogPreview />} />;
}
