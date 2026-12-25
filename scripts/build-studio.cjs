const fs=require('node:fs'),path=require('node:path'),babel=require('@babel/core'),postcss=require('postcss'),tailwind=require('tailwindcss');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const src=fs.readFileSync('studio-app.jsx','utf8');
const output=babel.transformSync(src,{filename:'studio-app.jsx',babelrc:false,configFile:false,presets:[[require('@babel/preset-react'),{runtime:'classic'}]],compact:true,minified:true,comments:false,sourceMaps:false});
fs.writeFileSync('studio-app.js',output.code+'\n');
postcss([tailwind({content:['./index.html','./studio-app.jsx']})]).process('@tailwind base;\n@tailwind components;\n@tailwind utilities;', {from:undefined}).then(r=>fs.writeFileSync('studio-tailwind.css',r.css)).catch(e=>{console.error(e);process.exitCode=1});
