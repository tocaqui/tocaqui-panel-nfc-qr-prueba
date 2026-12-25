const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(require('node:path').join(__dirname,'../studio-app.jsx'),'utf8');
test('normal private entry uses account password, not the legacy pairing field',()=>{
 assert.match(html,/id="workshop-login-email"/);
 assert.match(html,/id="workshop-login-password"/);
 assert.match(html,/action:'accountLogin'/);
 assert.match(html,/\{cloudReady && <TopHeader \/>\}/);
 assert.match(html,/pairCodeLogin &&/);
});
