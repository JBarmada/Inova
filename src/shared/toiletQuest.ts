import type { Commitment, Quest } from "./schema";

const useToilet = /\b(?:poop(?:ing)?|poo|pee(?:ing)?|defecat(?:e|ion|ing)|urinat(?:e|ion|ing)|bowel movement|number (?:two|2)|take (?:a|my) (?:shit|dump|crap|wee|piss)|(?:go|need to|want to) (?:shit|piss)|(?:use|visit|go to|head to|go into|step into|make it to) (?:the |a |my )?(?:toilet|bathroom|restroom|loo|washroom)|(?:toilet|bathroom|restroom|potty|pee|poop) break|go potty|relieve (?:myself|yourself))\b/i;
const shorthand = /^(?:toilet|bathroom|restroom|potty)(?: quest)?[.!]?$/i;
const unrelated = /\b(?:clean(?:ing)?|scrub(?:bing)?|repair(?:ing)?|fix(?:ing)?|install(?:ing)?|unclog(?:ging)?|buy(?:ing)?|replace|design|research|read about|write about|draw|paint|watch|study|play|avoid|skip|don't|do not|never|pick up|scoop|dispose of|collect|dog poop)\b/i;
const genericStep = /^(?:take (?:a |your )?(?:quick |short )?break|do it|finish (?:the task|up)|get it done)[.!]?$/i;

export function isToiletQuest(quest: Pick<Quest, "title" | "commitmentId">, commitments: readonly Commitment[]) {
  const title = quest.title.replace(/[’‘]/g, "'").trim();
  if (unrelated.test(title)) return false;
  if (useToilet.test(title) || shorthand.test(title)) return true;
  const source = commitments.find(({ id }) => id === quest.commitmentId)?.title.replace(/[’‘]/g, "'") ?? "";
  return genericStep.test(title) && (useToilet.test(source) || shorthand.test(source)) && !unrelated.test(source);
}
