module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './',
            '@app': './src/app',
            '@screens': './src/screens',
            '@components': './src/components',
            '@context': './src/context',
            '@services': './src/services',
            '@domain': './src/domain',
            '@features': './src/features',
            '@utils': './src/utils'
          }
        }
      ]
    ]
  };
};


