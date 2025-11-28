import React from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import MainRoutes from './routes';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1877f2',
    },
    secondary: {
      main: '#42b72a',
    },
    background: {
      default: '#f0f2f5',
    },
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MainRoutes />
    </ThemeProvider>
  );
}

export default App;