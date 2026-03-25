export type ResearchMode = "quick" | "deep";

export interface ResearchRequest {
  query: string;
  mode: ResearchMode;
  context: string | null;
}
