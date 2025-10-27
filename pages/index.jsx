import dynamic from "next/dynamic";
const HomeContent = dynamic(() => import("../components/SlideViewer"), {
  ssr: false,
});
export default function Home() {
  return <HomeContent />;
}

