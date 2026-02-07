import type { ThemeConfig } from 'antd';
import designTokens from './design-tokens.json';

const { antDesign, colors } = designTokens;
const appColors = colors.app;

const theme: ThemeConfig = {
  token: {
    fontSize: antDesign.fontSize,
    borderRadius: antDesign.borderRadius,
    colorPrimary: appColors.primary,
    colorInfo: appColors.status.info,
    colorSuccess: appColors.status.success,
    colorWarning: appColors.status.warning,
    colorError: appColors.status.danger,
  },
};

export default theme;
