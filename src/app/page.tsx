import { PortfolioShowcase } from "@/components/PortfolioShowcase";
import { defaultHubConfig } from "@/data/hubConfig";

export default function Home() {
  return <PortfolioShowcase config={defaultHubConfig} />;
}
