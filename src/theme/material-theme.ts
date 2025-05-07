
import { createTheme, type ThemeOptions } from '@mui/material/styles';

// Helper function to convert HSL string to a more standard CSS HSL string if needed,
// or just ensure it's in a format MUI understands.
// For theme palette, direct HSL strings like 'hsl(210, 90%, 55%)' are generally fine.
const parseHsl = (hslString: string): string => {
  // Example input: "210 90% 55%" -> "hsl(210, 90%, 55%)"
  const parts = hslString.split(" ");
  if (parts.length === 3) {
    return `hsl(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return hslString; // Assume it's already in a valid format
};

export const themeOptions: ThemeOptions = {
  palette: {
    primary: {
      main: parseHsl('210 90% 55%'),      // var(--primary)
      contrastText: parseHsl('0 0% 100%'), // var(--primary-foreground)
    },
    secondary: { // Using 'accent' from globals.css as MUI secondary
      main: parseHsl('25 95% 55%'),       // var(--accent)
      contrastText: parseHsl('0 0% 100%'),  // var(--accent-foreground)
    },
    error: {
      main: parseHsl('0 75% 55%'),        // var(--destructive)
      contrastText: parseHsl('0 0% 100%'), // var(--destructive-foreground)
    },
    background: {
      default: parseHsl('220 20% 96%'),   // var(--background)
      paper: parseHsl('0 0% 100%'),      // var(--card)
    },
    text: {
      primary: parseHsl('220 15% 25%'),   // var(--foreground)
      secondary: parseHsl('220 10% 55%'), // var(--muted-foreground)
    },
    // You can add more specific colors from your globals.css if needed
    // e.g. for info, warning, success, or custom shades.
    action: {
      hoverOpacity: 0.08, // Default MUI value
    },
  },
  typography: {
    fontFamily: 'var(--font-geist-sans), Inter, Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: {
      fontSize: '3rem', // Example, adjust as needed
      fontWeight: 700,
    },
    h5: { // Used for Card Titles in MUI
      fontSize: '1.5rem', // Equivalent to text-2xl
      fontWeight: 600,
    },
    // Define other variants to match your design
  },
  shape: {
    borderRadius: 8, // Corresponds to 0.5rem (var(--radius))
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Common override for a less "shouty" UI
          borderRadius: 'var(--radius)', // Using CSS variable
        },
        containedPrimary: {
          color: parseHsl('0 0% 100%'), // var(--primary-foreground)
        },
        containedSecondary: {
           color: parseHsl('0 0% 100%'), // var(--accent-foreground)
        }
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 'var(--radius)',
          // MUI uses its own elevation system, but you can add custom box-shadow
          // boxShadow: '0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)', // Default elevation 1
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: (themeParam) => `
        body {
          background-color: ${themeParam.palette.background.default};
          color: ${themeParam.palette.text.primary};
          // The gradient from RootLayout might need to be re-applied here if CssBaseline overrides it.
          // For simplicity, we'll rely on MUI's background.default.
          // If you need the gradient:
          // background-image: linear-gradient(to bottom right, ${parseHsl('220 20% 96%')}, ${parseHsl('220 20% 94% / 0.1')});
          // background-repeat: no-repeat;
          // background-attachment: fixed;
        }
      `,
    },
  },
};

export const theme = createTheme(themeOptions);
