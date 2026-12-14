const fs=require('node:fs');
const path=require('node:path');
process.chdir(__dirname);
const read=s=>fs.readFileSync('src/'+s,'utf8');
const art=['cover','orbit','title','fleet'].reduce((obj,key)=>{
 obj[key]='data:image/png;base64,'+fs.readFileSync('assets/'+key+'.png').toString('base64');return obj;
},{});
const scripts=['phaser.min.js','sim.js','sound.js','draw.js','game.js'];
const html=read('index.html').replace('/* THEME */',()=>read('theme.css'))
 .replace('<!-- ASSETS -->',()=>Object.keys(art).map(k=>'<img id="'+k+'" src="'+art[k]+'" draggable="false" alt="'+(k==='title'?'星际突袭':'')+'">').join('\n'))
 .replace('<!-- CODE -->',()=>'<script>/* Phaser 3.90.0\n'+read('phaser.LICENSE')+'*/<\/script>\n'+scripts.map(s=>'<script>\n'+read(s).replace(/<\/script/gi,'<\\/script')+'\n<\/script>').join('\n'));
fs.writeFileSync(path.resolve('../星际突袭.html'),html);
