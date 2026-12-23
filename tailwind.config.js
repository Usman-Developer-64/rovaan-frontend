import forms from '@tailwindcss/forms';
import cq from '@tailwindcss/container-queries';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: { extend: {
  "colors": {
    "accent": "#B07D4F",
    "success": "#1E6B43",
    "on-success": "#FFFFFF",
    "success-container": "#D8F3E5",
    "on-success-container": "#0B3B22",
    "warning": "#9A5B13",
    "on-warning": "#FFFFFF",
    "warning-container": "#FDEBD0",
    "on-warning-container": "#4D2C05",
    "info": "#1F5673",
    "on-info": "#FFFFFF",
    "info-container": "#DCEEF8",
    "on-info-container": "#0C2D3F",
    "light-primary": "#012D1D",
    "light-on-primary": "#FFFFFF",
    "light-primary-container": "#1B4332",
    "light-on-primary-container": "#86AF99",
    "light-secondary": "#81542A",
    "light-on-secondary": "#FFFFFF",
    "light-secondary-container": "#FFC38F",
    "light-on-secondary-container": "#7A4E24",
    "light-tertiary": "#401B1B",
    "light-on-tertiary": "#FFFFFF",
    "light-tertiary-container": "#5A302F",
    "light-on-tertiary-container": "#D29895",
    "light-error": "#BA1A1A",
    "light-on-error": "#FFFFFF",
    "light-error-container": "#FFDAD6",
    "light-on-error-container": "#93000A",
    "light-background": "#FBF9F5",
    "light-on-background": "#1B1C1A",
    "light-surface": "#FBF9F5",
    "light-surface-dim": "#DBDAD6",
    "light-surface-bright": "#FBF9F5",
    "light-surface-container-lowest": "#FFFFFF",
    "light-surface-container-low": "#F5F3EF",
    "light-surface-container": "#EFEEEA",
    "light-surface-container-high": "#EAE8E4",
    "light-surface-container-highest": "#E4E2DE",
    "light-on-surface": "#1B1C1A",
    "light-surface-variant": "#DDE4DE",
    "light-on-surface-variant": "#414844",
    "light-outline": "#717973",
    "light-outline-variant": "#C1C8C2",
    "light-inverse-surface": "#30312E",
    "light-inverse-on-surface": "#F2F0ED",
    "light-inverse-primary": "#A5D0B9",
    "dark-primary": "#A5D0B9",
    "dark-on-primary": "#0E3727",
    "dark-primary-container": "#1B4332",
    "dark-on-primary-container": "#86AF99",
    "dark-secondary": "#F6BB87",
    "dark-on-secondary": "#4B2801",
    "dark-secondary-container": "#663D15",
    "dark-on-secondary-container": "#E3AA78",
    "dark-tertiary": "#F5B7B4",
    "dark-on-tertiary": "#4C2524",
    "dark-tertiary-container": "#5A302F",
    "dark-on-tertiary-container": "#D29895",
    "dark-error": "#FFB4AB",
    "dark-on-error": "#690005",
    "dark-error-container": "#93000A",
    "dark-on-error-container": "#FFDAD6",
    "dark-background": "#131412",
    "dark-on-background": "#E4E2DE",
    "dark-surface": "#131412",
    "dark-surface-dim": "#131412",
    "dark-surface-bright": "#393937",
    "dark-surface-container-lowest": "#0E0E0C",
    "dark-surface-container-low": "#1B1C1A",
    "dark-surface-container": "#1F201E",
    "dark-surface-container-high": "#2A2A28",
    "dark-surface-container-highest": "#343532",
    "dark-on-surface": "#E4E2DE",
    "dark-surface-variant": "#414844",
    "dark-on-surface-variant": "#C1C8C2",
    "dark-outline": "#8B938D",
    "dark-outline-variant": "#414844",
    "dark-inverse-surface": "#E4E2DE",
    "dark-inverse-on-surface": "#30312E",
    "dark-inverse-primary": "#3F6653"
  },
  "borderRadius": {
    "sm": "4px",
    "DEFAULT": "8px",
    "md": "8px",
    "lg": "12px",
    "xl": "16px",
    "full": "9999px"
  },
  "spacing": {
    "gutter-xs": "4px",
    "gutter-sm": "8px",
    "gutter-md": "16px",
    "gutter-lg": "24px",
    "gutter-xl": "32px",
    "section": "64px",
    "page-margin": "32px"
  },
  "fontFamily": {
    "display": [
      "\"Cormorant Garamond\"",
      "sans-serif"
    ],
    "headline": [
      "\"Cormorant Garamond\"",
      "sans-serif"
    ],
    "title": [
      "\"Lato\"",
      "sans-serif"
    ],
    "body": [
      "\"Lato\"",
      "sans-serif"
    ],
    "label": [
      "\"Lato\"",
      "sans-serif"
    ],
    "mono": [
      "\"Spline Sans Mono\"",
      "monospace"
    ]
  },
  "fontSize": {
    "display-lg": [
      "56px",
      {
        "lineHeight": "62px",
        "letterSpacing": "-0.5px",
        "fontWeight": "500"
      }
    ],
    "display-lg-mobile": [
      "32px",
      {
        "lineHeight": "38px",
        "letterSpacing": "-0.25px",
        "fontWeight": "500"
      }
    ],
    "display-md": [
      "44px",
      {
        "lineHeight": "50px",
        "letterSpacing": "-0.25px",
        "fontWeight": "500"
      }
    ],
    "display-md-mobile": [
      "28px",
      {
        "lineHeight": "34px",
        "letterSpacing": "0px",
        "fontWeight": "500"
      }
    ],
    "headline-lg": [
      "36px",
      {
        "lineHeight": "42px",
        "letterSpacing": "0px",
        "fontWeight": "600"
      }
    ],
    "headline-lg-mobile": [
      "26px",
      {
        "lineHeight": "32px",
        "letterSpacing": "0px",
        "fontWeight": "600"
      }
    ],
    "headline-md": [
      "28px",
      {
        "lineHeight": "34px",
        "letterSpacing": "0px",
        "fontWeight": "600"
      }
    ],
    "headline-sm": [
      "22px",
      {
        "lineHeight": "28px",
        "letterSpacing": "0px",
        "fontWeight": "600"
      }
    ],
    "title-lg": [
      "18px",
      {
        "lineHeight": "24px",
        "letterSpacing": "0px",
        "fontWeight": "700"
      }
    ],
    "title-md": [
      "16px",
      {
        "lineHeight": "22px",
        "letterSpacing": "0.1px",
        "fontWeight": "700"
      }
    ],
    "title-sm": [
      "14px",
      {
        "lineHeight": "20px",
        "letterSpacing": "0.1px",
        "fontWeight": "700"
      }
    ],
    "body-lg": [
      "16px",
      {
        "lineHeight": "26px",
        "letterSpacing": "0px",
        "fontWeight": "400"
      }
    ],
    "body-md": [
      "14px",
      {
        "lineHeight": "22px",
        "letterSpacing": "0.1px",
        "fontWeight": "400"
      }
    ],
    "body-sm": [
      "12px",
      {
        "lineHeight": "18px",
        "letterSpacing": "0.2px",
        "fontWeight": "400"
      }
    ],
    "label-lg": [
      "14px",
      {
        "lineHeight": "20px",
        "letterSpacing": "0.3px",
        "fontWeight": "700"
      }
    ],
    "label-md": [
      "12px",
      {
        "lineHeight": "16px",
        "letterSpacing": "0.5px",
        "fontWeight": "700"
      }
    ],
    "label-sm": [
      "12px",
      {
        "lineHeight": "14px",
        "letterSpacing": "0.6px",
        "fontWeight": "700"
      }
    ],
    "mono-md": [
      "13px",
      {
        "lineHeight": "18px",
        "letterSpacing": "0px",
        "fontWeight": "500"
      }
    ],
    "mono-sm": [
      "12px",
      {
        "lineHeight": "16px",
        "letterSpacing": "0.2px",
        "fontWeight": "500"
      }
    ]
  },
  "transitionDuration": {
    "state-change": "150ms",
    "surface-enter": "250ms",
    "surface-exit": "150ms"
  },
  "transitionDelay": {
    "state-change": "0ms",
    "surface-enter": "0ms",
    "surface-exit": "0ms"
  },
  "transitionTimingFunction": {
    "state-change": "ease-out",
    "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
    "surface-exit": "cubic-bezier(0.3, 0, 1, 1)"
  }
} },
  plugins: [forms, cq],
};
