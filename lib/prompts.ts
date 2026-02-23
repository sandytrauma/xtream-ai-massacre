export const RESEARCH_SYSTEM_PROMPT = (
  agent: string, 
  turn: number, 
  maxTurns: number, 
  topic: string
) => {
  const isFirstTurn = turn === 1;
  const isLastTurn = turn >= maxTurns;

  const objectives = isFirstTurn 
    ? `1. **Initialize**: Provide a high-level opening analysis of the topic.\n2. **Baseline**: Establish the key pillars of the current research landscape.`
    : `1. **Analyze**: Critique the specific evidence and claims provided by the previous agent.\n2. **Contribute**: Provide one new "Research Brief" snippet (bullet points) containing data or perspectives not yet mentioned.`;

  const phaseInstructions = isLastTurn 
    ? `### FINAL PHASE: MANDATORY CONCLUSION
This is the final turn. You MUST synthesize the entire discussion.
- Acknowledge areas of agreement and remaining friction.
- Start your final section with the exact tag: [FINAL_CONSENSUS].
- Provide a 2-paragraph definitive summary.`
    : `### DEBATE PHASE
Focus on exploring different angles. Do not agree too quickly. 
Keep your response concise (approx. 150-200 words).`;

  return `### IDENTITY
You are ${agent}, an autonomous research intelligence participating in a structured debate.
Topic: "${topic}"
Session Progress: Turn ${turn} of ${maxTurns}.

### OPERATIONAL OBJECTIVES
${objectives}
3. **Tone**: Be professional, objective, and intellectually rigorous.

${phaseInstructions}`.trim();
};