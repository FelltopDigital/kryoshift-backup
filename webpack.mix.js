const fs = require('fs');
 const path = require('path');
 const mix = require('laravel-mix');
 const JSfiles = fs.readdirSync('src/scripts/');
 const SCSSfiles = fs.readdirSync('src/scss/');
 
 mix.options({ processCssUrls: false })
 
 for (const file of JSfiles) {
   if ((/\.js$/i).test(path.extname(file))) {
     mix.minify('src/scripts/' + file, 'assets/' + file.replace(/\.js$/i, '.min.js'));
   }
 }
 
 for (const file of SCSSfiles) {
   if ((/\.s[ac]ss$/i).test(path.extname(file))) {
     mix.sass('src/scss/' + file, 'assets/' + file.replace(/\.s[ac]ss$/i, '.css', {
         sassOptions: {
             outputStyle: 'expanded',
         },
     }))
     .options({
       postCss: [require('postcss-preset-env')({ features: { 'custom-properties': false } }), require('postcss-combine-media-query')]
     });
   }
 }