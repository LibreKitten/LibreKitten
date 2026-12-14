const path = require('path');
const {SwcMinifyWebpackPlugin} = require('swc-minify-webpack-plugin');

const base = {
    mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
    devtool: 'cheap-module-source-map',
    module: {
        rules: [
            {
                include: [
                    path.resolve('src')
                ],
                test: /\.js$/,
                loader: 'swc-loader',
                options: {
                    jsc: {
                        target: 'es2020'
                    }
                }
            },
            {
                test: /\.(png|svg|wav)$/,
                loader: 'arraybuffer-loader'
            }
        ]
    },
    optimization: {
        minimizer: [
            new SwcMinifyWebpackPlugin({
                compress: true,
                mangle: true
            })
        ]
    },
    plugins: []
};

module.exports = [
    // Web-compatible
    Object.assign({}, base, {
        target: 'web',
        entry: {
            'scratch-storage': './src/index.js',
            'scratch-storage.min': './src/index.js'
        },
        output: {
            library: 'ScratchStorage',
            libraryTarget: 'umd',
            path: path.resolve('dist', 'web'),
            filename: '[name].js'
        }
    }),

    // Node-compatible
    Object.assign({}, base, {
        target: 'node',
        entry: {
            'scratch-storage': './src/index.js'
        },
        output: {
            library: 'ScratchStorage',
            libraryTarget: 'commonjs2',
            path: path.resolve('dist', 'node'),
            filename: '[name].js'
        },
        externals: {
            'base64-js': true,
            'localforage': true,
            'text-encoding': true
        }
    })
];
