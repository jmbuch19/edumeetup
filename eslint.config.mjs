import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "build/**",
      "netlify/**",
      ".netlify/**",
      "edumeetup-mobile/**",
      "next-env.d.ts",
    ],
  },
  {
    // Existing debt, downgraded so the lint step can gate CI today.
    // Still reported as warnings; tighten back to "error" as each is paid down.
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "react/no-unescaped-entities": "warn",
      // React Compiler rules added in eslint-plugin-react-hooks v6+; existing
      // components predate them and work, so surface without blocking.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
    },
  },
  {
    // Plain Node scripts and config files use CommonJS.
    files: ["**/*.js", "**/*.cjs", "scripts/**", "tailwind.config.ts"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/ban-ts-comment": "off",
    },
  },
];

export default eslintConfig;
