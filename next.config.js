
module.exports =  {
  reactStrictMode: true,
  images: {
    domains: ['ipfs.io']
  },
  


  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Exclude server-only packages
      config.module.rules.push({
        test: /hardhat|chokidar|readdirp/,
        use: 'null-loader',
      });

      // Prevent bundling of Node.js built-in modules in client
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
        module: false,
        child_process: false,
        net: false,
        tls: false,
        repl: false,
        async_hooks: false,
        assert: require.resolve('assert/'),
        url: require.resolve('url/'),
        stream: require.resolve('stream-browserify'),
        buffer: require.resolve('buffer/'),
      };
    }

    return config;
  },
};
