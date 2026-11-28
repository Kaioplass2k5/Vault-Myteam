module.exports = ({config}) => ({
  ...config,
  plugins: [...(config.plugins || []), ['react-native-google-mobile-ads', {
    androidAppId: process.env.ADMOB_ANDROID_APP_ID || 'ca-app-pub-3940256099942544~3347511713',
    iosAppId: process.env.ADMOB_IOS_APP_ID || 'ca-app-pub-3940256099942544~1458002511',
  }]],
});
