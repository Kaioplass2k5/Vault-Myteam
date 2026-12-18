module.exports = ({config}) => ({
  ...config,
  ...(process.env.LINGOCRAFT_EXPO_GO_BRANCH_ID && {
    runtimeVersion: {policy: 'sdkVersion'},
    extra: {
      ...config.extra,
      expoGoBranchUrl: 'exp://u.expo.dev/' + config.extra.eas.projectId + '/branch/' + process.env.LINGOCRAFT_EXPO_GO_BRANCH_ID,
    },
  }),
  plugins: [...(config.plugins || []), ['react-native-google-mobile-ads', {
    androidAppId: process.env.ADMOB_ANDROID_APP_ID || 'ca-app-pub-3940256099942544~3347511713',
    iosAppId: process.env.ADMOB_IOS_APP_ID || 'ca-app-pub-3940256099942544~1458002511',
  }]],
});
