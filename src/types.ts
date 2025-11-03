export interface ApiKey {
  id: string;
  name: string;
  provider: string;
  api_key: string;
  created_at: string;
}

export type Provider = 'OpenAI' | 'Anthropic' | 'Google' | 'Mistral' | 'Other';
