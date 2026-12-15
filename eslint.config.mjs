import next from 'eslint-config-next/core-web-vitals';

const config = [
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'] },
  ...next,
  {
    rules: {
      // Screens fetch on mount (and read URL fragments) inside effects by design; there is no
      // data-fetching library yet. Keep the signal visible as a warning rather than an error.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
];

export default config;
