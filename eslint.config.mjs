import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';

// eslint-config-next already registers the jsx-a11y plugin, so only its recommended rules are added here.
const config = [
  { ignores: ['out/', '.next/', 'node_modules/', 'next-env.d.ts'] },
  ...coreWebVitals,
  ...typescript,
  {
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      '@next/next/no-html-link-for-pages': 'off',
      'jsx-a11y/label-has-associated-control': [
        'error',
        { labelComponents: ['Label'], controlComponents: ['Input', 'Textarea', 'Select'] },
      ],
    },
  },
];

export default config;
