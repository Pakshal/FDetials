'use client';

import { ChakraProvider, extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    brand: {
      50: '#e6f7f6',
      100: '#c8f1ee',
      500: '#0f9ea8',
      600: '#0d7d86',
      700: '#0a626a'
    },
    navy: {
      700: '#1d3557',
      800: '#12263d'
    }
  },
  fonts: {
    heading: 'var(--font-sans)',
    body: 'var(--font-sans)'
  },
  styles: {
    global: {
      body: {
        bg: 'gray.50'
      }
    }
  }
});

export function Providers({ children }: { children: React.ReactNode }) {
  return <ChakraProvider theme={theme}>{children}</ChakraProvider>;
}
