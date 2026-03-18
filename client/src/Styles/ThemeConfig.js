export const themeConfig = {
  token: {
    colorPrimary: '#f43f5e',
    colorInfo: '#8b5cf6',
    fontFamily: "'Outfit', sans-serif",
    borderRadius: 12,
    wireframe: false,
    colorBgContainer: '#0a0d1a',
    colorBgElevated: '#0a0d1a',
    colorBgLayout: '#04060f',
    colorText: '#e2e8f0',
    colorTextSecondary: '#9ca3af',
    colorBorder: 'rgba(255,255,255,0.08)',
    colorBorderSecondary: 'rgba(255,255,255,0.04)',
  },
  components: {
    Button: {
      borderRadius: 12,
      controlHeight: 40,
      boxShadow: '0 4px 14px rgba(244, 63, 94, 0.25)',
      colorPrimary: '#f43f5e',
      colorPrimaryHover: '#fb7185',
    },
    Card: {
      borderRadiusLG: 18,
      colorBgContainer: '#0a0d1a',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
    },
    Input: {
      controlHeight: 45,
      borderRadius: 12,
      colorBgContainer: 'rgba(255,255,255,0.03)',
    },
    Select: {
      controlHeight: 45,
      borderRadius: 12,
      colorBgContainer: 'rgba(255,255,255,0.03)',
    },
    Table: {
      colorBgContainer: '#0a0d1a',
      headerBg: '#060a17',
      headerColor: '#e2e8f0',
      borderColor: 'rgba(255,255,255,0.06)',
      rowHoverBg: 'rgba(244,63,94,0.06)',
    },
    Modal: {
      contentBg: '#0a0d1a',
      headerBg: '#0a0d1a',
      titleColor: '#f9fafb',
    },
  },
};
