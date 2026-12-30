"use client";

import ClaudeMdGenerator from "./ClaudeMdGenerator";
import SkillGenerator from "./SkillGenerator";
import McpConfigGenerator from "./McpConfigGenerator";
import RiceCalculator from "./RiceCalculator";
import UserStoryGenerator from "./UserStoryGenerator";
import SprintCapacityCalculator from "./SprintCapacityCalculator";

/** One slug, one working tool. Unknown slugs render nothing. */
export default function ToolMount({ slug }: { slug: string }) {
  switch (slug) {
    case "claude-md-generator":
      return <ClaudeMdGenerator />;
    case "claude-skill-generator":
      return <SkillGenerator />;
    case "claude-mcp-config-generator":
      return <McpConfigGenerator />;
    case "rice-score-calculator":
      return <RiceCalculator />;
    case "user-story-generator":
      return <UserStoryGenerator />;
    case "sprint-capacity-calculator":
      return <SprintCapacityCalculator />;
    default:
      return null;
  }
}
