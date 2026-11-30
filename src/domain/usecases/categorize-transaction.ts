import type { Rule } from '../entities/rule';

export interface CategorizationInput {
  title: string;
  rules: Rule[];
  merchantDictionary?: Record<string, string>;
}

export interface CategorizationResult {
  categoryId: string;
  categorizedBy: 'rule' | 'ai' | 'user';
}

export function categorizeTransaction(input: CategorizationInput): CategorizationResult {
  const title = input.title.trim().toLowerCase();

  const rule = input.rules.find(
    (candidate) => candidate.enabled && title.includes(candidate.merchantMatch.toLowerCase()),
  );
  if (rule) {
    return { categoryId: rule.categoryId, categorizedBy: 'rule' };
  }

  const dictionary = input.merchantDictionary ?? {};
  const merchant = Object.keys(dictionary).find((key) => title.includes(key.toLowerCase()));
  if (merchant) {
    return { categoryId: dictionary[merchant], categorizedBy: 'rule' };
  }

  return { categoryId: 'uncategorized', categorizedBy: 'ai' };
}
