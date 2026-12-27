// Client-safe constants shared by the creator form and the server validation.
export const AVATAR_COLORS = ["#8b5cf6", "#22d3ee", "#3b82f6", "#a78bfa", "#f472b6", "#34d399", "#fbbf24", "#fb7185"] as const;
export const PROVIDERS = ["ANTHROPIC", "OPENAI", "HUGGINGFACE", "DEMO"] as const;
export type ProviderId = (typeof PROVIDERS)[number];

export const PROVIDER_LABEL: Record<ProviderId, string> = {
  ANTHROPIC: "Anthropic", OPENAI: "OpenAI", HUGGINGFACE: "Hugging Face", DEMO: "Demo (simulated replies)",
};

// Suggestions only. The model field accepts any valid model name.
export const MODEL_SUGGESTIONS: Record<ProviderId, string[]> = {
  ANTHROPIC: ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"],
  OPENAI: ["gpt-4o", "gpt-4o-mini"],
  HUGGINGFACE: ["meta-llama/Llama-3.1-8B-Instruct", "mistralai/Mistral-7B-Instruct-v0.3"],
  DEMO: ["demo"],
};

export const LIMITS = { maxBotsPerUser: 25, maxDocsPerBot: 10, maxDocBytes: 200_000, maxKnowledgeBytes: 1_000_000 } as const;
export const KNOWLEDGE_EXTENSIONS = [".txt", ".md", ".csv", ".json"] as const;

export type FormValues = Record<string, string>;
export interface FormState { error?: string; ok?: string; values?: FormValues }
