// Puts the page and the code into one file, ../Ayan_Live_View.html
import { readFileSync, writeFileSync } from 'fs';
const js = readFileSync('b.js', 'utf8').replaceAll('</script', '<\\/script');
writeFileSync('../Ayan_Live_View.html', readFileSync('page.html', 'utf8').split('/*JS*/').join(js));
