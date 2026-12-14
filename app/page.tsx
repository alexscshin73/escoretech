import LatestInsights from "./components/insights/LatestInsights";
import styles from "./Home.module.css";
import Hero from "./components/Hero";
import About from "./components/About";
import Philosophy from "./components/Philosophy";
import BrandStory from "./components/BrandStory";

export default function Home() {
  return <div className={`home-sections ${styles.sections}`}><Hero /><About /><Philosophy /><BrandStory /><LatestInsights /></div>;
}

export const dynamic = "force-dynamic";
