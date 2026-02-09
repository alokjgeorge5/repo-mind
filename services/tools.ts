import { FunctionDeclaration, Type } from "@google/genai";

// --- Tool Implementations ---

export const searchNPM = async (query: string) => {
  try {
    const res = await fetch(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=5`);
    const data = await res.json();
    return data.objects.map((pkg: any) => ({
      name: pkg.package.name,
      version: pkg.package.version,
      description: pkg.package.description,
      author: pkg.package.author?.name || 'Unknown',
      license: pkg.package.license,
      link: pkg.package.links.npm
    }));
  } catch (error) {
    console.error("NPM Search Error", error);
    return { error: "Failed to search NPM" };
  }
};

export const searchGitHub = async (query: string, language?: string) => {
  try {
    let q = query;
    if (language) q += ` language:${language}`;
    const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=5`);
    const data = await res.json();
    return data.items.map((repo: any) => ({
      name: repo.full_name,
      description: repo.description,
      stars: repo.stargazers_count,
      language: repo.language,
      url: repo.html_url
    }));
  } catch (error) {
    console.error("GitHub Search Error", error);
    return { error: "Failed to search GitHub" };
  }
};

// --- Tool Definitions for Gemini ---

export const npmSearchToolDeclaration: FunctionDeclaration = {
  name: 'search_npm',
  parameters: {
    type: Type.OBJECT,
    description: 'Search the NPM registry for JavaScript/TypeScript packages to find libraries.',
    properties: {
      query: {
        type: Type.STRING,
        description: 'Keywords to search for (e.g. "react drag and drop", "pdf generator").',
      },
    },
    required: ['query'],
  },
};

export const githubSearchToolDeclaration: FunctionDeclaration = {
  name: 'search_github',
  parameters: {
    type: Type.OBJECT,
    description: 'Search GitHub for open source repositories, examples, or tools.',
    properties: {
      query: {
        type: Type.STRING,
        description: 'Search keywords.',
      },
      language: {
        type: Type.STRING,
        description: 'Programming language filter (e.g. "javascript", "python").',
      }
    },
    required: ['query'],
  },
};
